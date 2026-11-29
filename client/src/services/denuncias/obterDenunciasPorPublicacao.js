import api from "../api";

/**
 * Para que serve: busca na API a lista da tela de análise de denúncias (só funciona para o CA).
 * Recebe: nada; usa o token salvo no navegador.
 * Devolve: a lista de cartões (veja listarDenunciasPorPublicacao no denunciasControllers.js do servidor).
 * Ligações: usado em pages/denuncias/denuncias.jsx.
 */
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
