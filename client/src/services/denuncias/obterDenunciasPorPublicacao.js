import api from "../api";

// Denúncias agrupadas por publicação, para a tela de análise do moderador (CA)
export async function getDenunciasPorPublicacao() {
    try {
        const token = localStorage.getItem("token");

        const response = await api.get("/api/denuncias/publicacoes", {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data.publicacoes;
    } catch (error) {
        console.error("Erro ao buscar denúncias por publicação:", error);
        throw error;
    }
}
