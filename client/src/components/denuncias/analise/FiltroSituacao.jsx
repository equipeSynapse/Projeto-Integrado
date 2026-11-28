import { Check, ChevronDown, ChevronUp, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { SITUACOES } from "./formatos";

const OPCOES = ["PENDENTE", "APROVADA", "REJEITADA"];

/**
 * Para que serve: o filtro "Filtrar por situação" da lista. Tem o mesmo visual do seletor de
 *   categorias da criação de publicação, mas escolhe uma opção só. Sem nada escolhido mostra
 *   "Todas as opções"; o X limpa o filtro. Pelo teclado: seta para baixo abre e anda pelas
 *   opções, Enter escolhe e Esc fecha.
 * Recebe: valor - situação escolhida ("PENDENTE", "APROVADA", "REJEITADA" ou null);
 *   onChange(novoValor) - chamada ao escolher ou limpar (null = todas).
 * Devolve: o rótulo, o campo e a lista de opções (quando aberta).
 * Ligações: usado em pages/denuncias/denuncias.jsx; textos das opções vêm de formatos.js.
 */
export default function FiltroSituacao({ valor, onChange }) {
    const [aberto, setAberto] = useState(false);
    const idRotulo = useId();
    const idLista = useId();
    const caixaRef = useRef(null);
    const gatilhoRef = useRef(null);
    const opcoesRef = useRef([]);

    // Fecha ao clicar fora
    useEffect(() => {
        if (!aberto) return;
        const fecharFora = (e) => { if (!caixaRef.current?.contains(e.target)) setAberto(false) };
        document.addEventListener("mousedown", fecharFora);
        return () => document.removeEventListener("mousedown", fecharFora);
    }, [aberto]);

    function abrir(focarIndice = null) {
        setAberto(true);
        if (focarIndice !== null) requestAnimationFrame(() => opcoesRef.current[focarIndice]?.focus());
    }

    function fechar(devolverFoco = true) {
        setAberto(false);
        if (devolverFoco) gatilhoRef.current?.focus();
    }

    function escolher(opcao) {
        onChange(valor === opcao ? null : opcao);
        fechar();
    }

    function teclaNaOpcao(e, i) {
        if (e.key === "ArrowDown") { e.preventDefault(); opcoesRef.current[(i + 1) % OPCOES.length]?.focus() }
        if (e.key === "ArrowUp") { e.preventDefault(); opcoesRef.current[(i - 1 + OPCOES.length) % OPCOES.length]?.focus() }
        if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); fechar() }
        if (e.key === "Tab") setAberto(false);
    }

    return (
        <div ref={caixaRef} className="relative flex flex-col gap-[12px] w-full font-poppins">
            <span id={idRotulo} className="text-[14px] leading-none text-black"> Filtrar por situação </span>

            <div className={`bg-white border rounded-[8px] flex items-center gap-[8px] px-[16px] min-h-[40px] ${aberto ? "border-[#8d8d8d]" : "border-[#e5e5e5]"}`}>
                <button
                    ref={gatilhoRef}
                    type="button"
                    aria-haspopup="listbox"
                    aria-expanded={aberto}
                    aria-controls={idLista}
                    aria-labelledby={`${idRotulo} ${idRotulo}-valor`}
                    onClick={() => aberto ? fechar(false) : abrir()}
                    onKeyDown={(e) => {
                        if (e.key === "ArrowDown") { e.preventDefault(); abrir(Math.max(OPCOES.indexOf(valor), 0)) }
                        if (e.key === "Escape" && aberto) { e.preventDefault(); e.stopPropagation(); fechar() }
                    }}
                    className="flex-1 flex items-center justify-between gap-[8px] py-[10px] text-left text-[14px] text-[#1f1f1f] outline-none"
                >
                    <span id={`${idRotulo}-valor`}> {valor ? SITUACOES[valor].rotulo : "Todas as opções"} </span>
                </button>

                {valor && (
                    <button type="button" onClick={() => { onChange(null); gatilhoRef.current?.focus() }} aria-label="Limpar filtro de situação"
                        className="p-[4px] -m-[4px] rounded-full hover:bg-[rgba(60,64,67,0.06)]">
                        <X aria-hidden="true" className="size-[16px] stroke-[#3c4043]" />
                    </button>
                )}

                <button type="button" tabIndex={-1} aria-hidden="true" onClick={() => aberto ? fechar(false) : abrir()} className="p-[4px] -m-[4px]">
                    {aberto ? <ChevronUp className="size-[16px] stroke-[#3c4043]" /> : <ChevronDown className="size-[16px] stroke-[#3c4043]" />}
                </button>
            </div>

            {aberto && (
                <ul id={idLista} role="listbox" aria-labelledby={idRotulo}
                    className="absolute z-10 top-[calc(100%+4px)] left-0 w-full bg-white border border-[#e5e5e5] rounded-[4px] py-[8px] flex flex-col gap-[4px] drop-shadow-[0px_4px_2px_rgba(0,0,0,0.16)]">
                    {OPCOES.map((opcao, i) => {
                        const selecionada = valor === opcao;
                        return (
                            <li key={opcao} role="none">
                                <button
                                    ref={(el) => (opcoesRef.current[i] = el)}
                                    type="button"
                                    role="option"
                                    aria-selected={selecionada}
                                    onClick={() => escolher(opcao)}
                                    onKeyDown={(e) => teclaNaOpcao(e, i)}
                                    className="group w-full flex items-center px-[8px] text-left outline-none"
                                >
                                    <span aria-hidden="true"
                                        className={`size-[16px] rounded-[2px] flex items-center justify-center shrink-0 border ${selecionada ? "bg-principal border-principal" : "bg-white border-[#8d8d8d]"}`}>
                                        {selecionada && <Check className="size-[12px] stroke-white stroke-3" />}
                                    </span>
                                    <span className="flex-1 p-[12px] rounded-[4px] text-[14px] leading-none text-[#1f1f1f] group-hover:bg-[rgba(60,64,67,0.06)] group-focus-visible:bg-[rgba(60,64,67,0.06)] group-focus-visible:outline-2 group-focus-visible:outline-principal">
                                        {SITUACOES[opcao].rotulo}
                                    </span>
                                </button>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}
