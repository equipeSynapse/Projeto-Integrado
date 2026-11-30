/**
 * Para que serve: identifica os perfis especiais do Mural e as regras ligadas a eles.
 *   O sistema não tem uma coluna de "papel" no banco: cada perfil especial é uma conta fixa.
 * Ligações: usado em controllers/postsControllers.js (RN019). No front, o mesmo e-mail está em
 *   client/src/utils/perfis.js e em components/publicacoes/Destaques.jsx.
 */

// Conta da Secretaria do SMD
export const EMAIL_SECRETARIA = "smd@virtual.ufc.br";

// RN019: só a Secretaria pode publicar nesta categoria
export const CATEGORIA_EXCLUSIVA_SECRETARIA = "Avisos Administrativos";

/**
 * Para que serve: aplica a RN019 ao criar ou editar uma publicação.
 * Recebe: email - e-mail de quem está publicando (do token); categorias - lista enviada no formulário.
 * Devolve: a mensagem de erro, se a regra for violada; null, se estiver tudo certo.
 */
export function violaRegraAvisosAdministrativos(email, categorias) {
    if (categorias.includes(CATEGORIA_EXCLUSIVA_SECRETARIA) && email !== EMAIL_SECRETARIA) {
        return `Somente a Secretaria do SMD pode publicar na categoria "${CATEGORIA_EXCLUSIVA_SECRETARIA}".`;
    }
    return null;
}
