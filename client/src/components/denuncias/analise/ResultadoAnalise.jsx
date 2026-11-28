import { ShieldCheck, Trash2 } from "lucide-react";
import { SITUACOES, formatarData } from "./formatos";

/**
 * Para que serve: o que aparece no detalhe depois da decisão: o aviso "Publicação removida"
 *   (acolhida) ou "Publicação mantida" (rejeitada), as informações da denúncia e o motivo.
 * Recebe: grupo - item da lista da API já analisado (status APROVADA ou REJEITADA, com autor,
 *   publicacao_criada_em, qtd_denuncias, analisada_em e resposta).
 * Devolve: os três blocos de informação.
 * Ligações: usado em DetalheDenuncia.jsx. Os dados continuam disponíveis mesmo depois que a
 *   publicação é apagada, porque ficam salvos na própria denúncia.
 */
export default function ResultadoAnalise({ grupo }) {
    const acolhida = grupo.status === "APROVADA";

    return (
        <div className="flex flex-col gap-[24px] font-poppins">
            <div className="border border-[#e5e5e5] rounded-[8px] p-[24px] flex flex-col gap-[12px]">
                <p className="flex items-center gap-[8px] text-[16px] leading-[24px] font-medium text-[#1f1f1f]">
                    {acolhida
                        ? <Trash2 aria-hidden="true" className="size-[18px] stroke-erro" />
                        : <ShieldCheck aria-hidden="true" className="size-[18px] stroke-sucesso" />}
                    {acolhida ? "Publicação removida" : "Publicação mantida"}
                </p>
                <p className="text-[12px] leading-[18px] text-[#3c4043]">
                    {acolhida
                        ? "Esta publicação foi removida após a análise da denúncia. O registro foi mantido para fins de histórico e auditoria."
                        : "Após a análise, a denúncia foi rejeitada e a publicação permanece disponível no Mural SMD. Os denunciantes foram informados sobre o motivo da decisão."}
                </p>
            </div>

            <section aria-labelledby="titulo-informacoes-denuncia" className="flex flex-col gap-[14px]">
                <h3 id="titulo-informacoes-denuncia" className="text-[18px] leading-[24px] font-medium text-[#3c4043]"> Informações da denúncia </h3>
                <ul className="list-disc pl-[18px] text-[12px] leading-[18px] text-[#3c4043]">
                    <li> Publicado por: {grupo.autor ?? "-"} </li>
                    <li> Data da publicação: {formatarData(grupo.publicacao_criada_em)} </li>
                    <li> Quantidade de denúncias: {grupo.qtd_denuncias} </li>
                    <li> Resultado: {SITUACOES[grupo.status]?.resultado} </li>
                    <li> Data da decisão: {formatarData(grupo.analisada_em)} </li>
                </ul>
            </section>

            <section aria-labelledby="titulo-motivo-decisao" className="flex flex-col gap-[14px]">
                <h3 id="titulo-motivo-decisao" className="text-[18px] leading-[24px] font-medium text-[#3c4043]"> Motivo da decisão </h3>
                <p className="text-[12px] leading-[18px] text-[#3c4043] whitespace-pre-wrap">{grupo.resposta}</p>
            </section>
        </div>
    );
}
