import { pool } from "../database/db.js";
import { urlImagem, urlAnexo, removerImagem, removerAnexo } from "../lib/storage.js";

export const criarDenuncia = async (req, res) => {
    try {
        const { publicacao_id, motivo, descricao } = req.body;
        const email_usuario = req.usuario.email;

        if (!publicacao_id || !motivo) {
            return res.status(400).json({
                dados: { publicacao_id, motivo },
                mensagem: "O ID da publicação e o motivo da denúncia devem ser enviados."
            })
        }

        const { rows } = await pool.query(`INSERT INTO denuncias (usuario_email, publicacao_id, titulo_publicacao, motivo, descricao) 
                                     VALUES ($1, $2::uuid, (SELECT titulo FROM publicacoes WHERE id = $2), $3, $4) RETURNING *;`,
            [email_usuario, publicacao_id, motivo, descricao])

        return res.status(200).json({
            mensagem: "Denúncia criada com sucesso!",
            denuncia: rows[0]
        })


    } catch (error) {
        if (error.code === '23505') {
            res.status(409).json({ mensagem: "O usuário só pode enviar uma única denúncia por publicação." })
        }

        if (error.code === '22P02') {
            return res.status(400).json({
                mensagem: "O ID da publicação enviado é inválido. Certifique-se de enviar um UUID correto."
            });
        }

        if (error.code === '23503' || error.code === '23502') {
            return res.status(404).json({ mensagem: "A publicação informada não existe." });
        }

        console.log("Erro ao criar denúncia:", error);
        res.status(500).json({ error: "Erro ao criar denúncia." })
    }
}

export const listarMinhasDenuncias = async (req, res) => {
    try {
        const email_usuario = req.usuario.email;

        const { rows } = await pool.query("SELECT * FROM denuncias WHERE usuario_email = $1 ORDER BY criada_em DESC", [email_usuario]);

        return res.status(200).json({
            denuncias: rows
        })
    } catch (error) {
        console.log("Erro ao buscar histórico de denúncias do usuário:", error);
        return res.status(500).json({error: "Erro ao buscar denúncias"});
    }
}

export const listarTodasDenuncias = async (req, res) => {
    try {
        const { rows } = await pool.query("SELECT * FROM denuncias ORDER BY criada_em DESC");

        return res.status(200).json({
            denuncias: rows
        })
    } catch (error) {
        console.log("Erro ao buscar histórico geral de denúncias:", error);
        return res.status(500).json({error: "Erro ao listar denúncias"});
    }
}

export const atualizarStatusDenuncia = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!id || !id.trim() || !status || !status.trim()) {
            return res.status(400).json({
                mensagem: "O id da denúncia e o novo status devem ser informados."
            })
        }

        const enumStatus = ['PENDENTE', 'APROVADA', 'REJEITADA']
        if (!enumStatus.includes(status.toUpperCase())) {
            return res.status(400).json({
                mensagem: "Status inválido! Utilize 'PENDENTE', 'APROVADA' ou 'REJEITADA'."
            })
        }

        const { rows, rowCount } = await pool.query("UPDATE denuncias SET status = $1 WHERE id = $2::uuid RETURNING *;", [status.toUpperCase(), id])

        if (rowCount === 0) return res.status(404).json({
            mensagem: "Denúncia não encontrada."
        })

        const denuncia = rows[0]

        if (status.toUpperCase() === 'APROVADA') {
            await pool.query("DELETE FROM publicacoes WHERE id = $1;", [denuncia.publicacao_id])
        }

        const notificacao = await pool.query("INSERT INTO notificacoes (tipo, denuncia_id) VALUES ('STATUS_DENUNCIA', $1) RETURNING id;", [denuncia.id])

        const notificacaoId = notificacao.rows[0].id;

        await pool.query("INSERT INTO notificacoes_usuarios (notificacao_id, usuario_email) VALUES ($1, $2)", [notificacaoId, denuncia.usuario_email])

        return res.status(200).json({
            mensagem: "Status de denúncia atualizado!",
            denuncia: rows[0]
        })

    } catch (error) {
        console.log("Erro ao atualizar status de denúncia:", error);
        return res.status(500).json({error: "Erro ao atualizar status de denúncia."})
    }
}

export const excluirDenuncia = async (req, res) => {
    try {
    const email_usuario = req.usuario.email;
    const id = req.params.id;

    const buscaDenuncia = await pool.query(
        'SELECT usuario_email FROM denuncias WHERE id = $1',
        [id]
    );

    if (buscaDenuncia.rowCount === 0) {
        return res.status(404).json({ mensagem: "Denúncia não encontrada." });
    }

    if (buscaDenuncia.rows[0].usuario_email !== email_usuario) {
        return res.status(403).json({ mensagem: "Não é possível deletar a denúncia de outro usuário." });
    }

    await pool.query(
        'DELETE FROM denuncias WHERE id = $1 AND usuario_email = $2 RETURNING *',
        [id, email_usuario]
    );

    return res.status(200).json({ mensagem: "Denúncia excluída com sucesso!" });

    } catch (error) {
        console.error("Erro ao excluir denúncia:", error);
        return res.status(500).json({ error: "Erro interno ao excluir a denúncia no servidor." });
    }
}

// ---------- Análise de denúncias pelo moderador (CA) ----------

// Chave que agrupa as denúncias de uma mesma publicação, mesmo depois que ela é apagada
// (publicacao_id vira null, mas publicacao_ref guarda o id original)
const CHAVE_PUBLICACAO = "COALESCE(d.publicacao_id, d.publicacao_ref, d.id)";

/**
 * Para que serve: monta a lista da tela "Análise de denúncias" do CA. Junta as denúncias da mesma
 *   publicação num cartão só e separa cada rodada de análise (as pendentes ficam num cartão e cada
 *   decisão já tomada fica em outro, como histórico).
 * Recebe: nada além do usuário logado (a rota só deixa o moderador chegar aqui).
 * Devolve: { publicacoes: [...] }, uma entrada por cartão, com:
 *   - chave: identifica o cartão (publicação + rodada); publicacao_id: usado para registrar a decisão
 *   - titulo, autor, publicacao_criada_em: vêm da publicação ou, se ela já foi apagada, da cópia
 *     salva na denúncia
 *   - status (PENDENTE, APROVADA ou REJEITADA), qtd_denuncias, ultima_denuncia
 *   - resposta e analisada_em: motivo e data da decisão (nulos enquanto pendente)
 *   - publicacao: conteúdo completo para mostrar ao lado (null se foi acolhida e apagada)
 *   - denuncias: cada denúncia com motivo, descrição e data
 * Ligações: rota GET /api/denuncias/publicacoes (denunciasRoutes.js); usada pelo front em
 *   services/denuncias/obterDenunciasPorPublicacao.js e pela página pages/denuncias/denuncias.jsx.
 */
export const listarDenunciasPorPublicacao = async (req, res) => {
    try {
        const { rows } = await pool.query(
            `SELECT d.id, d.motivo, d.descricao, d.status, d.criada_em, d.resposta, d.analisada_em,
                    d.titulo_publicacao, d.autor_publicacao, d.publicacao_criada_em,
                    ${CHAVE_PUBLICACAO} AS chave,
                    p.id AS p_id, p.titulo AS p_titulo, p.descricao AS p_descricao, p.categoria::text[] AS p_categoria,
                    p.imagem AS p_imagem, p.anexo AS p_anexo, p.link AS p_link, p.email AS p_email, p.telefone AS p_telefone,
                    p.expiracao AS p_expiracao, p.qtd_visualizacoes AS p_qtd_visualizacoes, p.criado_em AS p_criado_em,
                    u.nome_usuario AS p_autor
             FROM denuncias d
             LEFT JOIN publicacoes p ON p.id = d.publicacao_id
             LEFT JOIN usuarios u ON u.email = p.autor_email
             ORDER BY d.criada_em DESC`
        );

        const grupos = new Map();

        for (const d of rows) {
            // Cada análise é um registro próprio: as denúncias pendentes formam um cartão e cada decisão
            // já tomada (mesma data de análise) forma outro. Assim, uma publicação rejeitada que recebe
            // denúncia nova aparece de novo como "Pendente de análise", sem mexer no registro antigo.
            const rodada = d.status === "PENDENTE" || !d.analisada_em ? "pendente" : new Date(d.analisada_em).toISOString();
            const chaveRegistro = `${d.chave}|${rodada}`;

            if (!grupos.has(chaveRegistro)) {
                grupos.set(chaveRegistro, {
                    chave: chaveRegistro,
                    publicacao_id: d.chave,
                    titulo: d.p_titulo ?? d.titulo_publicacao,
                    autor: d.p_autor ?? d.autor_publicacao,
                    publicacao_criada_em: d.p_criado_em ?? d.publicacao_criada_em,
                    removida: !d.p_id,
                    publicacao: d.p_id ? {
                        id: d.p_id,
                        titulo: d.p_titulo,
                        descricao: d.p_descricao,
                        categoria: d.p_categoria ?? [],
                        imagem: urlImagem(d.p_imagem),
                        anexo: urlAnexo(d.p_anexo),
                        link: d.p_link,
                        email: d.p_email,
                        telefone: d.p_telefone,
                        expiracao: d.p_expiracao,
                        qtd_visualizacoes: d.p_qtd_visualizacoes,
                        criado_em: d.p_criado_em,
                        autor: d.p_autor
                    } : null,
                    denuncias: []
                });
            }

            grupos.get(chaveRegistro).denuncias.push({
                id: d.id,
                motivo: d.motivo,
                descricao: d.descricao,
                status: d.status,
                criada_em: d.criada_em,
                resposta: d.resposta,
                analisada_em: d.analisada_em
            });
        }

        const publicacoes = [...grupos.values()].map((g) => {
            // As denúncias já vêm da mais recente para a mais antiga
            const pendente = g.denuncias.some((d) => d.status === "PENDENTE");
            const ultimaAnalisada = g.denuncias
                .filter((d) => d.analisada_em)
                .sort((a, b) => new Date(b.analisada_em) - new Date(a.analisada_em))[0];
            const status = pendente ? "PENDENTE" : (ultimaAnalisada?.status ?? g.denuncias[0].status);

            return {
                ...g,
                status,
                resposta: pendente ? null : ultimaAnalisada?.resposta ?? null,
                analisada_em: pendente ? null : ultimaAnalisada?.analisada_em ?? null,
                qtd_denuncias: g.denuncias.length,
                ultima_denuncia: g.denuncias[0].criada_em,
                // Com a denúncia acolhida, o conteúdo da publicação não é mais mostrado
                publicacao: status === "APROVADA" ? null : g.publicacao
            };
        });

        return res.status(200).json({ publicacoes });
    } catch (error) {
        console.log("Erro ao listar denúncias por publicação:", error);
        return res.status(500).json({ error: "Erro ao listar denúncias." });
    }
}

/**
 * Para que serve: registra o parecer do CA sobre todas as denúncias pendentes de uma publicação.
 *   - Acolher (APROVADA): apaga a publicação, a imagem e o PDF, e avisa o autor.
 *   - Rejeitar (REJEITADA): a publicação continua no mural e cada pessoa que denunciou é avisada.
 *   Antes de apagar, copia autor, data e id da publicação para as denúncias, para o histórico
 *   continuar completo depois.
 * Recebe: req.params.publicacaoId (o publicacao_id do cartão) e no corpo { status, resposta },
 *   em que resposta é o motivo da decisão (obrigatório).
 * Devolve: 200 { mensagem, qtd_denuncias }; 400 se a decisão ou o motivo forem inválidos;
 *   404 se não houver denúncia pendente para essa publicação; 500 em erro (nada é gravado,
 *   porque tudo roda numa transação).
 * Ligações: rota PATCH /api/denuncias/publicacoes/:publicacaoId/decisao; chamada pelo front em
 *   services/denuncias/decidirDenuncias.js (componente ParecerAnalise). Cria as notificações
 *   STATUS_DENUNCIA e PUBLICACAO_REMOVIDA lidas por obterNotificacoes (notificacoesControllers.js).
 */
export const decidirDenunciasDaPublicacao = async (req, res) => {
    const { publicacaoId } = req.params;
    const status = req.body?.status?.toUpperCase?.();
    const resposta = req.body?.resposta?.trim?.();

    if (!["APROVADA", "REJEITADA"].includes(status)) {
        return res.status(400).json({ mensagem: "Decisão inválida! Utilize 'APROVADA' (acolher) ou 'REJEITADA' (rejeitar)." });
    }

    if (!resposta) {
        return res.status(400).json({ mensagem: "O motivo da decisão deve ser informado." });
    }

    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // Decide todas as denúncias pendentes da publicação de uma vez e guarda uma cópia dos
        // dados da publicação, que continuam aparecendo depois que ela é apagada de vez
        const { rows: denuncias } = await client.query(
            `UPDATE denuncias d
             SET status = $2, resposta = $3, analisada_em = now(),
                 publicacao_ref = COALESCE(d.publicacao_ref, d.publicacao_id),
                 autor_publicacao = COALESCE(u.nome_usuario, d.autor_publicacao),
                 publicacao_criada_em = COALESCE(p.criado_em, d.publicacao_criada_em)
             FROM denuncias d2
             LEFT JOIN publicacoes p ON p.id = d2.publicacao_id
             LEFT JOIN usuarios u ON u.email = p.autor_email
             WHERE d2.id = d.id
               AND ${CHAVE_PUBLICACAO}::text = $1
               AND d.status = 'PENDENTE'
             RETURNING d.id, d.usuario_email, d.publicacao_id, p.autor_email`,
            [publicacaoId, status, resposta]
        );

        if (denuncias.length === 0) {
            await client.query("ROLLBACK");
            return res.status(404).json({ mensagem: "Nenhuma denúncia pendente encontrada para essa publicação." });
        }

        let arquivosParaApagar = null;

        if (status === "APROVADA") {
            // A publicação é apagada na hora. O histórico da análise continua completo: título, autor
            // e data da publicação ficaram copiados nas denúncias logo acima.
            const { rows: apagadas } = await client.query(
                "DELETE FROM publicacoes WHERE id = $1 RETURNING imagem, anexo",
                [denuncias[0].publicacao_id]
            );
            arquivosParaApagar = apagadas[0] ?? null;

            // O autor da publicação recebe o motivo da decisão
            const autorEmail = denuncias.find((d) => d.autor_email)?.autor_email;
            if (autorEmail) {
                const { rows } = await client.query(
                    "INSERT INTO notificacoes (tipo, denuncia_id) VALUES ('PUBLICACAO_REMOVIDA', $1) RETURNING id",
                    [denuncias[0].id]
                );
                await client.query(
                    "INSERT INTO notificacoes_usuarios (notificacao_id, usuario_email) VALUES ($1, $2)",
                    [rows[0].id, autorEmail]
                );
            }
        } else {
            // Cada usuário que denunciou recebe o motivo da decisão, ligado à própria denúncia
            for (const d of denuncias) {
                const { rows } = await client.query(
                    "INSERT INTO notificacoes (tipo, denuncia_id) VALUES ('STATUS_DENUNCIA', $1) RETURNING id",
                    [d.id]
                );
                await client.query(
                    "INSERT INTO notificacoes_usuarios (notificacao_id, usuario_email) VALUES ($1, $2)",
                    [rows[0].id, d.usuario_email]
                );
            }
        }

        await client.query("COMMIT");

        // Imagem e PDF saem do Storage depois que a decisão foi gravada no banco
        if (arquivosParaApagar) {
            try {
                await removerImagem(arquivosParaApagar.imagem?.path);
                await removerAnexo(arquivosParaApagar.anexo?.path);
            } catch (error) {
                console.log("Erro ao apagar arquivos da publicação removida:", error);
            }
        }

        return res.status(200).json({
            mensagem: "Análise concluída!",
            qtd_denuncias: denuncias.length
        });
    } catch (error) {
        await client.query("ROLLBACK").catch(() => {});
        console.log("Erro ao decidir denúncias da publicação:", error);
        return res.status(500).json({ error: "Erro ao registrar a decisão." });
    } finally {
        client.release();
    }
}
