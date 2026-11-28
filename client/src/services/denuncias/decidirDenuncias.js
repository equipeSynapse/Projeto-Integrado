import api from "../api";

// status: "APROVADA" (acolher) ou "REJEITADA" (rejeitar); resposta: motivo da decisão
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
