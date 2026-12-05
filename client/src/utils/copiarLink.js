/**
 * Copia para a área de transferência a URL pública de uma publicação
 * (`idPubli`), usando o endereço de produção quando `VITE_API_URL` está
 * definido ou o host local em desenvolvimento.
 */
export default async function copiarLink(idPubli){
    try {
        if (import.meta.env.VITE_API_URL) await navigator.clipboard.writeText(`https://projeto-integrado-frontend-a74e.onrender.com/publicacao/${idPubli}`)
        else await navigator.clipboard.writeText(`localhost:5173/publicacao/${idPubli}`)
    } catch (error) {
        console.error("Não foi possível copiar o link...", error)
    }
}