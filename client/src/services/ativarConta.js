import api from "./api";

export async function ativarConta(token) {
    try {
        const response = await api.get(`/api/auth/ativar-conta?token=${encodeURIComponent(token)}`);
        return response.data;
    } catch (error) {
        console.error("Erro ao ativar conta:", error.response?.data);
        throw error;
    }
}

