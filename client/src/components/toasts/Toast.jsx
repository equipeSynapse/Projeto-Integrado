import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { CircleCheck, X } from "lucide-react"

/**
 * Para que serve: aviso no canto da tela que some sozinho em 5 segundos. O leitor de tela anuncia o texto.
 * Recebe: titulo e mensagem; onClose() - chamada quando some ou é fechado; comIcone e fechavel -
 *   opcionais, mostram o ícone de check e o X (usados só no "Análise concluída!", para os
 *   outros toasts continuarem iguais).
 * Devolve: o aviso com a barra de tempo.
 * Ligações: usado na home, no PubliCard e em pages/denuncias/denuncias.jsx.
 */
export default function Toast({titulo, mensagem, onClose, comIcone = false, fechavel = false}){
    const onCloseRef = useRef(onClose)
    useLayoutEffect(() => { onCloseRef.current = onClose })

    // O texto entra um instante depois da região "status" existir na página: leitores de tela
    // só anunciam mudanças dentro de uma região viva que já estava lá.
    const [visivel, setVisivel] = useState(false)

    useEffect(() => {
        const mostrar = setTimeout(() => setVisivel(true), 100)
        const fechar = setTimeout(() => onCloseRef.current(), 5000)
        return () => { clearTimeout(mostrar); clearTimeout(fechar) }
    }, [])

    return (
        <>
        <div className={`bg-white z-20 fixed top-20 right-20 flex flex-col ${comIcone ? 'w-[464px]' : 'w-[400px] h-[106px]'} font-poppins rounded-[8px] overflow-hidden animate-[slideIn_0.3s_ease-out]`}>
            <div className={`relative flex gap-[12px] ${comIcone ? 'items-start py-[24px] pl-[16px] pr-[48px]' : 'justify-center h-[100px] py-[28px] px-[24px]'} bg-white`}>
                {comIcone && <CircleCheck aria-hidden="true" className="size-[20px] shrink-0 stroke-sucesso mt-[2px]" />}
                <div role="status" aria-live="polite" aria-atomic="true" className="flex flex-col gap-[6px] justify-center">
                    <span className="text-[16px] font-semibold text-[#3c4043]"> {visivel && `${titulo} `}</span>
                    <span className={comIcone ? "text-[14px] text-[#3c4043]" : ""}> {visivel && mensagem} </span>
                </div>
                {fechavel && (
                    <button type="button" onClick={() => onCloseRef.current()} aria-label="Fechar aviso" className="absolute top-[20px] right-[20px] p-[4px] rounded-full hover:bg-[rgba(60,64,67,0.06)]">
                        <X aria-hidden="true" className="size-[16px] stroke-[#3c4043]" />
                    </button>
                )}
            </div>

            <div className="bg-[#C9E5D1]" aria-hidden="true">
               <div className="bg-sucesso h-[6px] animate-[toastTimeOut_5.2s]"/>
            </div>
        </div>

            <style>{`
                @keyframes slideIn {
                    from {
                        transform: translateX(100%);
                    } to {
                        transform: translateX(0);
                    }
                }

                @keyframes toastTimeOut {
                    from {
                        width: 100%
                    } to {
                        width: 0
                    }
                }
            `}</style>
        </>
    )
}