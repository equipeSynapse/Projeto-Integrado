import { Check, ChevronDown, ChevronUp, Lock, X } from "lucide-react";
import { useState } from "react";

/**
 * Para que serve: as caixas de categoria dos formulários de criar e editar publicação (até 2).
 * Recebe: valor - categorias marcadas; onAlternar(categoria) - marca ou desmarca; opcoes - todas
 *   as categorias; erro - destaca em vermelho; bloqueadas - { categoria: motivo } das que o usuário
 *   não pode marcar (RN019). Elas continuam visíveis, com cadeado e o motivo, e alcançáveis pelo
 *   teclado para o leitor de tela ler o motivo; só não podem ser marcadas.
 * Devolve: o grupo de caixas.
 * Ligações: usado em PubCreationForm e PubEditForm; as bloqueadas vêm de utils/perfis.js.
 */
export default function SeletorCategoria({ valor, onAlternar, opcoes, erro, bloqueadas = {} }) {
    const [categoriasAbertas, setCategoriasAbertas] = useState(false);

    return (
        <div role="group" aria-label="Seleção de Categorias" className="grid grid-cols-2 md:grid-cols-3 grid-rows-3 md:grid-rows-2 gap-[12px] w-full">
            {
                opcoes.map((c, i) => {
                    const selecionado = valor.includes(c);
                    const desabilitado = valor.length === 2 && !valor.includes(c)
                    // Bloqueada só impede marcar: se já estiver marcada (publicação antiga), dá para desmarcar
                    const motivoBloqueio = !selecionado ? bloqueadas[c] : undefined

                    return (
                    <button
                        key={c}
                        role="checkbox"
                        aria-checked={selecionado}
                        aria-disabled={desabilitado || !!motivoBloqueio}
                        className="text-[12px] text-left p-[10px] border rounded-[8px] flex gap-[12px] items-center"
                        disabled={desabilitado}
                        style={{
                            backgroundColor: selecionado ? "#F0E7F6" : (valor.length === 2 || motivoBloqueio) ? "#F5F5F5" : "white",
                            cursor: motivoBloqueio ? "not-allowed" : undefined,
                            borderColor: selecionado ? "var(--color-principal)" : erro ? "var(--color-erro)" : "#e5e5e5"
                        }}
                        onClick={() => { if (!motivoBloqueio) onAlternar(c) }}
                    >
                        <div
                            aria-hidden="true"
                            className={`border size-[16px] bg-white rounded-[2px] flex justify-center items-center`}
                            style={{
                                borderColor: selecionado ? "var(--color-principal)" : erro ? "var(--color-erro)" : "#e5e5e5",
                                backgroundColor: selecionado ? "var(--color-principal)" : "white"
                            }}
                        >
                            {selecionado && <Check className="stroke-white" />}
                        </div>
                        <span className="flex flex-col gap-[2px]">
                            <span className={motivoBloqueio ? "text-[#6b6b6b]" : undefined}>{c}</span>
                            {motivoBloqueio && (
                                <span className="flex items-center gap-[4px] text-[11px] text-[#6b6b6b]">
                                    <Lock aria-hidden="true" className="size-[11px]" /> {motivoBloqueio}
                                </span>
                            )}
                        </span>
                    </button>)
                }
                )}
        </div>


    )
}