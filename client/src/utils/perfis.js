/**
 * Para que serve: identifica os perfis especiais do Mural no front (o servidor tem o mesmo em
 *   server/src/utils/perfis.js, que é quem garante a regra de verdade).
 * Ligações: usado nos formulários de criar e editar publicação (RN019).
 */

// Conta da Secretaria do SMD (a mesma usada no bloco de Destaques)
export const EMAIL_SECRETARIA = "smd@virtual.ufc.br";

// RN019: só a Secretaria pode publicar nesta categoria
export const CATEGORIA_EXCLUSIVA_SECRETARIA = "Avisos Administrativos";

/**
 * Para que serve: diz quais categorias o usuário logado não pode escolher, e por quê.
 * Recebe: email - e-mail do usuário logado.
 * Devolve: objeto { categoria: motivo }, vazio quando não há bloqueio (é o formato que o
 *   SeletorCategoria recebe em "bloqueadas").
 */
export function categoriasBloqueadas(email) {
    return email === EMAIL_SECRETARIA ? {} : { [CATEGORIA_EXCLUSIVA_SECRETARIA]: "Exclusivo da Secretaria" };
}
