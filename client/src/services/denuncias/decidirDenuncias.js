import api from "../api";

/**
 * Para que serve: envia o parecer do CA sobre as denúncias pendentes de uma publicação.
 * Recebe: publicacaoId; status - "APROVADA" (acolher) ou "REJEITADA" (rejeitar); resposta - o
 *   motivo da decisão.
 * Devolve: a resposta da API ({ mensagem, qtd_denuncias }). Em erro, repassa o erro para quem chamou.
 * Ligações: usado em components/denuncias/analise/ParecerAnalise.jsx.
 */
export async function decidirDenuncias(publicacaoId, status, resposta) {
    try {
        const token = localStorage.getItem("token");

        const response = await api.patch(`/api/denuncias/publicacoes/${publicacaoId}/decisao`,
            { status, resposta },
            { headers: { Authorization: `Bearer ${token}` } }
        );
        return response.data;
    } catch (error) {
        console.error("Erro ao registrar a decisão:", error);
        throw error;
    }
}
