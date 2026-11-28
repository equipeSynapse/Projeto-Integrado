import { SITUACOES } from "./formatos";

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
