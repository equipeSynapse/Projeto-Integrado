import api from "./api";

export async function reenviarConfirmacao(email) {
    try {
        const response = await api.post("/api/auth/reenviar-confirmacao", {email});
        return response.data;
    } catch (error) {
        console.error("Erro ao reenviar confirmação:", error.response.data);
        throw error;
    }
}