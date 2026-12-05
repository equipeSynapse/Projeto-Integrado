import { forwardRef } from "react";
import EtiquetaSituacao from "./EtiquetaSituacao";
import { formatarDataHora, qtdDenuncias } from "./formatos";

/**
 * Para que serve: um cartão da lista "Publicações denunciadas" (título, autor, situação, data da
 *   última denúncia e quantidade). Tem três visuais: normal, hover (borda roxa) e selecionado
 *   (fundo lilás).
 * Recebe: grupo - um item da lista vinda da API (listarDenunciasPorPublicacao);
 *   selecionado - se é o cartão aberto no detalhe; onSelecionar() - chamada ao clicar;
 *   ref - repassada ao botão, para a página devolver o foco a ele ao voltar do detalhe.
 * Devolve: um <button> com o conteúdo do cartão.
 * Ligações: usado em pages/denuncias/denuncias.jsx; usa EtiquetaSituacao e formatos.js.
 */
const CartaoPublicacaoDenunciada = forwardRef(function CartaoPublicacaoDenunciada({ grupo, selecionado, onSelecionar }, ref) {
    const textoSecundario = selecionado ? "text-[#3c4043]" : "text-[#6b6b6b]";

    return (
        <button
            ref={ref}
            type="button"
            onClick={onSelecionar}
            aria-current={selecionado ? "true" : undefined}
            className={`w-full text-left px-[24px] py-[16px] rounded-[8px] border flex flex-col gap-[10px] font-poppins transition-colors
                ${selecionado ? "bg-[#EEE5F4] border-principal" : "bg-white border-[#e5e5e5] hover:border-principal"}`}
        >
            <span className="flex justify-between items-start gap-[8px] w-full">
                <span className="flex flex-col gap-[14px]">
                    <span className="text-[16px] leading-[24px] font-medium text-[#3c4043]"> {grupo.titulo} </span>
                    <span className={`text-[14px] leading-[21px] ${textoSecundario}`}> Publicado por {grupo.autor} </span>
                </span>
                <EtiquetaSituacao status={grupo.status} />
            </span>

            <span aria-hidden="true" className={`block w-full border-t ${selecionado ? "border-[#8d8d8d]" : "border-[#e5e5e5]"}`} />

            <span className={`text-[14px] leading-[21px] ${textoSecundario}`}>
                Última denúncia: {formatarDataHora(grupo.ultima_denuncia)} · {qtdDenuncias(grupo.qtd_denuncias)}
            </span>
        </button>
    );
});

export default CartaoPublicacaoDenunciada;
