import { SITUACOES } from "./formatos";

/**
 * Para que serve: a etiqueta colorida "Pendente de análise", "Denúncia acolhida" ou "Denúncia rejeitada".
 * Recebe: status - "PENDENTE", "APROVADA" ou "REJEITADA".
 * Devolve: um <span> com o texto e as cores da situação.
 * Ligações: cores e textos vêm de SITUACOES (formatos.js); usada no cartão da lista e no detalhe.
 */
export default function EtiquetaSituacao({ status }) {
    const situacao = SITUACOES[status] ?? SITUACOES.PENDENTE;

    return (
        <span
            className="font-poppins font-medium text-[12px] leading-none h-[24px] px-[12px] flex justify-center items-center rounded-full whitespace-nowrap shrink-0"
            style={{ color: situacao.cor, backgroundColor: situacao.fundo }}
        >
            {situacao.rotulo}
        </span>
    );
}
