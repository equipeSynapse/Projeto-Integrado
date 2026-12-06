import { jwtDecode } from "jwt-decode";

/**
 * Verifica se há um token JWT válido no `localStorage`, limpa e recarrega
 * a sessão se estiver expirado ou inválido, e retorna o payload decodificado
 * (ou `false` quando não há token).
 */

export default function isUserLoggedIn() {
    const token = localStorage.getItem('token');
    if (!token) return false;

    try {
        const payload = jwtDecode(token)

        const expToken = payload.exp * 1000;

        if (Date.now() > expToken) {
            localStorage.removeItem('token');
            window.location.reload();
            return null;
        }

        return payload;
    } catch (error) {
        localStorage.removeItem('token');
        return null;
    }
}