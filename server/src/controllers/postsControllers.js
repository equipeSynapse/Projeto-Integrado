import { pool } from "../database/db.js";
import { enviarAnexo, enviarImagem, removerAnexo, removerImagem, urlAnexo } from "../lib/storage.js";
import { urlImagem } from "../lib/storage.js";
import { checarProfanidade } from "../utils/checkProfanity.js";
import { violaRegraAvisosAdministrativos } from "../utils/perfis.js";

/**
 * Busca todas as publicações ativas (dentro do prazo de expiração em
 * `America/Fortaleza`), ordenadas da mais recente para a mais antiga, e
 * resolve as URLs públicas de imagem e anexo.
 */
export const buscarPublicacoes = async (req, res) => {
    try {
        const resultado = await pool.query('SELECT p.*, p.categoria::text[] AS categoria, u.nome_usuario FROM publicacoes p INNER JOIN usuarios u ON p.autor_email = u.email WHERE p.expiracao >= (NOW() AT TIME ZONE \'America/Fortaleza\')::date ORDER BY criado_em DESC')

        const publicacoes = resultado.rows.map((p) => ({
            ...p,
            imagem: urlImagem(p.imagem),
            anexo: urlAnexo(p.anexo)
        }))

        return res.status(200).json(publicacoes)

    } catch (error) {
        console.log("Erro ao buscar publicações do servidor", error);
        return res.status(500).json({
            error: "Erro ao buscar publicações do servidor."
        })
    }
}

/**
 * Valida dados e regras de negócio, faz upload de imagem/modelo ou anexo,
 * salva a publicação e gera notificações para usuários que seguem as
 * categorias selecionadas. Limpa arquivos enviados em caso de falha.
 */
export const criarPublicacao = async (req, res) => {
    let imagemData = null
    let anexoData = null

    try {
        const { titulo, descricao, email, telefone, link, expiracao } = req.body;

        const arquivoImagem = req.files?.imagem?.[0]
        const arquivoAnexo = req.files?.anexo?.[0]

        const modelo = req.body.modelo

        const MODELOS_PERMITIDOS = [
            'sistema',
            'design',
            'audiovisual',
            'jogo'
        ]

        // O middleware lê o token do login, descobre quem está executando essa ação e salva em req.usuario
        const autor_email = req.usuario.email;

        const categoria = [].concat(req.body.categoria ?? [])

        /* Validação dos campos obrigatórios -> Se faltar o título, OU a descrição, OU a categoria, 
        OU a validade, o servidor barra e devolve o ERRO 400 */
        if (!titulo?.trim() || !descricao?.trim() || categoria?.length === 0 || !expiracao) {
            return res.status(400).json({
                dados: { titulo, descricao, categoria, expiracao },
                mensagem: "Os campos obrigatórios (título, descrição, categoria e expiração) devem ser preenchidos."
            });
        }

        // RN019: "Avisos Administrativos" é exclusiva da Secretaria (a tela também bloqueia, mas
        // quem chamar a API direto é barrado aqui)
        const erroRN019 = violaRegraAvisosAdministrativos(autor_email, categoria);

        if (erroRN019) {
            return res.status(403).json({ mensagem: erroRN019 });
        }

        if (checarProfanidade(titulo) || checarProfanidade(descricao) || checarProfanidade(email) || checarProfanidade(telefone) || checarProfanidade(link)) {
            return res.status(400).json({
                mensagem: "O texto enviado possui termos impróprios. Por favor, revise."
            })
        }

        if (modelo) {
            if (!MODELOS_PERMITIDOS.includes(modelo)) {
                return res.status(400).json({
                    mensagem: "Modelo de imagem inválido."
                })
            }

            if (!arquivoImagem) {
                return res.status(400).json({
                    mensagem: "O arquivo do modelo não foi enviado."
                })
            }

            imagemData = {
                modelo
            }

        } else if (arquivoImagem) {
            imagemData = await enviarImagem(arquivoImagem)
        }
        if (arquivoAnexo) anexoData = await enviarAnexo(arquivoAnexo)

        const query = `
            INSERT INTO publicacoes (autor_email, titulo, descricao, categoria, imagem, email, telefone, link, anexo, expiracao)
            VALUES ($1, $2, $3, $4::public.categoria[], $5::json, $6, $7, $8, $9::json, $10) 
            RETURNING *;
        `;

        const values = [
            autor_email,
            titulo.trim(),
            descricao.trim(),
            categoria,
            imagemData ? JSON.stringify(imagemData) : null,
            email?.trim() || null,
            telefone?.trim() || null,
            link?.trim() || null,
            anexoData ? JSON.stringify(anexoData) : null,
            expiracao,
        ];

        //Criação na tabela publicacoes
        const resultado = await pool.query(query, values);

        //Criação da notificação
        const notificacao = await pool.query("INSERT INTO notificacoes (tipo, publicacao_id) VALUES ('PUBLICACAO_NOVA', $1) RETURNING id", [resultado.rows[0].id]);

        const notificacaoId = notificacao.rows[0].id;

        await pool.query("INSERT INTO notificacoes_usuarios (notificacao_id, usuario_email) SELECT DISTINCT $1::uuid, uc.email_usuario FROM usuarios_categorias uc WHERE uc.categoria = ANY($2::categoria[])", [notificacaoId, categoria])

        return res.status(201).json({
            mensagem: "Publicação criada com sucesso!",
            publicacao: resultado.rows[0]
        });

    } catch (error) {
        await removerImagem(imagemData?.path)
        await removerAnexo(anexoData?.path)
        console.log("Erro ao criar publicação:", error);
        return res.status(500).json({
            error: "Erro interno ao criar a publicação no servidor."
        });
    }
}

/**
 * Incrementa em 1 o contador de visualizações da publicação identificada
 * pelo `id` enviado no corpo da requisição.
 */
export const incrementarVisualizacao = async (req, res) => {
    try {
        const { id } = req.body;

        pool.query('UPDATE publicacoes SET qtd_visualizacoes = qtd_visualizacoes + 1 WHERE id = $1', [id])

        return res.status(200).json({ mensagem: "Quantidade de visualizações de publicação Atualizada." });
    } catch (error) {
        console.log("Erro ao atualizar número de visualizações de postagem", error);
        return res.status(500).json({
            error: "Erro ao atualizar número de visualizações de postagem."
        })
    }
}

/**
 * Exclui uma publicação pelo `id` após verificar se ela existe e pertence
 * ao usuário autenticado.
 */
export const deletarPublicacao = async (req, res) => {
    try {
        const { id } = req.params;

        // Pega o req.usuario.email para garantir que o usuário só apague o próprio post
        const autor_email = req.usuario.email;

        const buscaPub = await pool.query('SELECT * FROM publicacoes WHERE id = $1', [id]);

        if (buscaPub.rowCount === 0) {
            return res.status(404).json({ mensagem: "Publicação não encontrada." });
        }

        console.log(buscaPub.rows, autor_email);

        if (buscaPub.rows[0].autor_email !== autor_email) {
            return res.status(403).json({ mensagem: "Não é possível deletar a publicação de outro usuário." });
        }

        await pool.query('DELETE FROM publicacoes WHERE id = $1 AND autor_email = $2 RETURNING *', [id, autor_email]);

        return res.status(200).json({ mensagem: "Publicação excluída com sucesso!" });

    } catch (error) {
        console.log("Erro ao excluir publicação:", error);
        return res.status(500).json({ error: "Erro interno ao excluir a publicação no servidor." });
    }
}

/**
 * Edita os dados de uma publicação pertencente ao usuário autenticado,
 * validando permissões e regras de categoria, e gerenciando a troca ou
 * remoção de imagem/modelo e anexo no storage.
 */
export const editarPublicacao = async (req, res) => {
    let novaImagemData = null;
    let novoAnexoData = null;

    try {
        const { id } = req.params;
        const {
            titulo,
            descricao,
            email,
            telefone,
            link,
            expiracao,
            remover_imagem,
            remover_anexo,
            modelo
        } = req.body;

        const MODELOS_PERMITIDOS = [
            'sistema',
            'design',
            'audiovisual',
            'jogo'
        ];

        const arquivoImagem = req.files?.imagem?.[0];
        const arquivoAnexo = req.files?.anexo?.[0];

        const autor_email = req.usuario.email;
        const categoria = [].concat(req.body.categoria ?? []);

        if (!titulo?.trim() || !descricao?.trim() || categoria?.length === 0 || !expiracao) {
            return res.status(400).json({
                dados: { titulo, descricao, categoria, expiracao },
                mensagem: "Os campos obrigatórios (título, descrição, categoria e expiração) devem ser preenchidos."
            });
        }

        // RN019: "Avisos Administrativos" é exclusiva da Secretaria (a tela também bloqueia, mas
        // quem chamar a API direto é barrado aqui)
        const erroRN019 = violaRegraAvisosAdministrativos(autor_email, categoria);
        if (erroRN019) {
            return res.status(403).json({ mensagem: erroRN019 });
        }

        const buscaAtual = await pool.query(
            'SELECT * FROM publicacoes WHERE id = $1',
            [id]
        );

        if (buscaAtual.rowCount === 0) {
            return res.status(404).json({
                mensagem: "Publicação não encontrada."
            });
        }

        const publicacaoAtual = buscaAtual.rows[0];

        if (publicacaoAtual.autor_email !== autor_email) {
            return res.status(403).json({
                mensagem: "Não tem permissão para editar esta publicação."
            });
        }

        let imagemFinal = publicacaoAtual.imagem;
        let anexoFinal = publicacaoAtual.anexo;

        // Atualização da imagem ou seleção de modelo
        if (modelo) {
            if (!MODELOS_PERMITIDOS.includes(modelo)) {
                return res.status(400).json({
                    mensagem: "Modelo de imagem inválido."
                });
            }

            if (publicacaoAtual.imagem?.path) {
                await removerImagem(publicacaoAtual.imagem.path);
            }

            imagemFinal = { modelo };

        } else if (arquivoImagem) {
            novaImagemData = await enviarImagem(arquivoImagem);

            if (publicacaoAtual.imagem?.path) {
                await removerImagem(publicacaoAtual.imagem.path);
            }

            imagemFinal = novaImagemData || null;

        } else if (remover_imagem === "true") {
            if (publicacaoAtual.imagem?.path) {
                await removerImagem(publicacaoAtual.imagem.path);
            }

            imagemFinal = null;
        }

        // Atualização do anexo
        if (arquivoAnexo) {
            novoAnexoData = await enviarAnexo(arquivoAnexo);

            if (publicacaoAtual.anexo?.path) {
                await removerAnexo(publicacaoAtual.anexo.path);
            }

            anexoFinal = novoAnexoData;

        } else if (remover_anexo === "true") {
            if (publicacaoAtual.anexo?.path) {
                await removerAnexo(publicacaoAtual.anexo.path);
            }

            anexoFinal = null;
        }

        const query = `
            UPDATE publicacoes
            SET titulo = $1,
                descricao = $2,
                categoria = $3::public.categoria[],
                imagem = $4::json,
                email = $5,
                telefone = $6,
                link = $7,
                anexo = $8::json,
                expiracao = $9
            WHERE id = $10 AND autor_email = $11
            RETURNING *, categoria::text[] AS categoria;
        `;

        const values = [
            titulo.trim(),
            descricao.trim(),
            categoria,
            imagemFinal ? JSON.stringify(imagemFinal) : null,
            email?.trim() || null,
            telefone?.trim() || null,
            link?.trim() || null,
            anexoFinal ? JSON.stringify(anexoFinal) : null,
            expiracao,
            id,
            autor_email
        ];

        const resultado = await pool.query(query, values);
        const publicacaoAtualizada = resultado.rows[0];

        return res.status(200).json({
            mensagem: "Publicação atualizada com sucesso!",
            publicacao: {
                ...publicacaoAtualizada,
                imagem: urlImagem(publicacaoAtualizada.imagem),
                anexo: urlAnexo(publicacaoAtualizada.anexo)
            }
        });

    } catch (error) {
        if (novaImagemData?.path) {
            await removerImagem(novaImagemData.path);
        }

        if (novoAnexoData?.path) {
            await removerAnexo(novoAnexoData.path);
        }

        console.log("Erro ao editar publicação:", error);

        return res.status(500).json({
            error: "Erro interno ao editar a publicação no servidor."
        });
    }
};