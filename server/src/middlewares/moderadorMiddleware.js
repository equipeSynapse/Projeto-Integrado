/**
 * Middleware de autorização que verifica se o e-mail do usuário autenticado
 * pertence à moderação (`casmd@virtual.ufc.br`), bloqueando com 403 caso contrário.
*/

export const moderadorMiddleware = (req, res, next) => {
    const email_usuario = req.usuario.email;

    if (email_usuario !== "casmd@virtual.ufc.br") {
        return res.status(403).json({mensagem: "Essa ação é autorizada apenas para moderadores!"})
    }

    next();

}