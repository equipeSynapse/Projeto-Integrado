import { ChevronDown, ChevronUp } from "lucide-react";
import { useId, useState } from "react";
import { formatarDataHora, numeroNaLista } from "./formatos";

/**
 * Para que serve: organiza as denúncias de uma publicação para mostrar na tela.
 *   Denúncias sem descrição e com o mesmo motivo viram um grupo só; as com descrição ficam sozinhas.
 *   Os números (#001, #002...) seguem a ordem em que as denúncias foram feitas.
 * Recebe: denuncias - lista de { id, motivo, descricao, criada_em }.
 * Devolve: lista de itens { tipo: "unica", denuncia } ou { tipo: "grupo", motivo, denuncias }.
 * Ligações: usada só por DenunciasRelacionadas, logo abaixo.
 */
function agrupar(denuncias) {
    const numeradas = [...denuncias]
        .sort((a, b) => new Date(a.criada_em) - new Date(b.criada_em))
        .map((d, i) => ({ ...d, numero: i + 1 }));

    const itens = [];
    const gruposPorMotivo = new Map();

    for (const d of numeradas) {
        if (d.descricao?.trim()) {
            itens.push({ tipo: "unica", denuncia: d });
            continue;
        }
        if (!gruposPorMotivo.has(d.motivo)) {
            const grupo = { tipo: "grupo", motivo: d.motivo, denuncias: [] };
            gruposPorMotivo.set(d.motivo, grupo);
            itens.push(grupo);
        }
        gruposPorMotivo.get(d.motivo).denuncias.push(d);
    }

    // Grupo com uma denúncia só é mostrado como denúncia comum
    return itens.map((item) => item.tipo === "grupo" && item.denuncias.length === 1 ? { tipo: "unica", denuncia: item.denuncias[0] } : item);
}

// Cartão de uma denúncia sozinha. Recebe a denúncia já numerada (por agrupar) e devolve um <li>
// com número, data, motivo e a descrição escrita pela pessoa.
function CartaoDenuncia({ denuncia }) {
    return (
        <li className="border border-[#e5e5e5] rounded-[8px] p-[16px] flex flex-col gap-[14px] bg-white">
            <div className="flex justify-between text-[14px] leading-[21px] text-[#6b6b6b]">
                <span> Denúncia {numeroNaLista(denuncia.numero)} </span>
                <span> {formatarDataHora(denuncia.criada_em)} </span>
            </div>
            <p className="text-[14px] leading-[21px] text-[#1f1f1f]">
                <span className="font-medium"> Motivo: {denuncia.motivo}{denuncia.descricao ? "." : ""} </span>
                {denuncia.descricao && <><br /> {denuncia.descricao} </>}
            </p>
        </li>
    );
}

// Cartão de um grupo (mesmo motivo, sem descrição): mostra os números, a data mais recente e a
// quantidade. Ao clicar, abre embaixo, um pouco mais à direita, cada denúncia com a própria data.
// Recebe o grupo montado por agrupar e devolve um <li>.
function GrupoDeDenuncias({ grupo }) {
    const [aberto, setAberto] = useState(false);
    const idLista = useId();
    const maisRecente = grupo.denuncias[grupo.denuncias.length - 1];
    const numeros = grupo.denuncias.map((d) => numeroNaLista(d.numero));

    return (
        <li className="flex flex-col gap-[12px]">
            <button
                type="button"
                onClick={() => setAberto(!aberto)}
                aria-expanded={aberto}
                aria-controls={idLista}
                className="w-full text-left border border-[#e5e5e5] rounded-[8px] p-[16px] flex flex-col gap-[14px] bg-white hover:border-principal"
            >
                <span className="flex justify-between text-[14px] leading-[21px] text-[#6b6b6b]">
                    <span> Denúncias {numeros.slice(0, -1).join(", ")} e {numeros[numeros.length - 1]} </span>
                    <span> {formatarDataHora(maisRecente.criada_em)} </span>
                </span>
                <span className="flex justify-between items-center gap-[12px] text-[14px] leading-[21px] text-[#1f1f1f]">
                    <span>
                        <span className="font-medium"> Motivo: {grupo.motivo} </span>
                        <span className="text-[#6b6b6b]"> · {grupo.denuncias.length} denúncias agrupadas </span>
                    </span>
                    {aberto ? <ChevronUp aria-hidden="true" className="size-[18px] shrink-0" /> : <ChevronDown aria-hidden="true" className="size-[18px] shrink-0" />}
                </span>
            </button>

            {aberto && (
                <ul id={idLista} aria-label={`Denúncias com o motivo ${grupo.motivo}`} className="flex flex-col gap-[8px] ml-[32px]">
                    {grupo.denuncias.map((d) => (
                        <li key={d.id} className="border border-[#e5e5e5] rounded-[8px] px-[16px] py-[12px] flex justify-between bg-white text-[12px] leading-[18px] text-[#6b6b6b]">
                            <span> Denúncia {numeroNaLista(d.numero)} </span>
                            <span> {formatarDataHora(d.criada_em)} </span>
                        </li>
                    ))}
                </ul>
            )}
        </li>
    );
}

/**
 * Para que serve: a seção "Denúncia(s) relacionada(s) (03)" do detalhe de uma publicação pendente.
 * Recebe: denuncias - as denúncias da publicação (vêm do item da lista da API).
 * Devolve: a seção com o título e os cartões (sozinhos ou agrupados).
 * Ligações: usada em DetalheDenuncia.jsx; usa formatos.js para datas e números.
 */
export default function DenunciasRelacionadas({ denuncias }) {
    const itens = agrupar(denuncias);

    return (
        <section aria-labelledby="titulo-denuncias-relacionadas" className="flex flex-col gap-[14px]">
            <h3 id="titulo-denuncias-relacionadas" className="text-[18px] leading-[24px] font-medium text-[#3c4043]">
                Denúncia(s) relacionada(s) <span className="text-[#6b6b6b]">({String(denuncias.length).padStart(2, "0")})</span>
            </h3>
            <ul className="flex flex-col gap-[14px]">
                {itens.map((item) => item.tipo === "unica"
                    ? <CartaoDenuncia key={item.denuncia.id} denuncia={item.denuncia} />
                    : <GrupoDeDenuncias key={item.motivo} grupo={item} />
                )}
            </ul>
        </section>
    );
}
