import { useId, useRef, useState } from "react";
import Button from "../../Button";
import Radio from "../../publicacoes/PublicacaoForm/Radio";
import InfoIcon from "../../../assets/icons/info.svg";
import { decidirDenuncias } from "../../../services/denuncias/decidirDenuncias";

const DECISOES = [
    { valor: "APROVADA", rotulo: "Acolher denúncia(s)" },
    { valor: "REJEITADA", rotulo: "Rejeitar denúncia(s)" },
];

/**
 * Para que serve: o bloco "Parecer de análise" de uma publicação pendente. O CA escolhe acolher ou
 *   rejeitar (só então o campo do motivo é liberado), escreve o motivo, que é obrigatório, e confirma.
 * Recebe: publicacaoId - publicacao_id do cartão; onDecidido(decisao) - chamada depois que a
 *   decisão foi gravada (a página recarrega a lista e mostra o toast).
 * Devolve: a seção com os rádios, o campo do motivo, os avisos de erro e o botão "Confirmar decisão".
 * Ligações: envia a decisão por services/denuncias/decidirDenuncias.js (rota PATCH
 *   /api/denuncias/publicacoes/:id/decisao); usa Button e Radio, que já existiam no projeto.
 */
export default function ParecerAnalise({ publicacaoId, onDecidido }) {
    const [decisao, setDecisao] = useState(null);
    const [motivo, setMotivo] = useState("");
    const [enviando, setEnviando] = useState(false);
    const [erroMotivo, setErroMotivo] = useState("");
    const [erroDecisao, setErroDecisao] = useState("");
    const [erroServidor, setErroServidor] = useState("");
    const motivoRef = useRef(null);
    const id = useId();

    // Confere se há decisão e motivo (senão mostra o erro e leva o foco ao campo), envia para a API
    // e avisa a página. Se a API recusar, mostra a mensagem dela.
    async function confirmar() {
        if (enviando) return;
        setErroServidor("");

        if (!decisao) {
            setErroDecisao("Escolha se a denúncia será acolhida ou rejeitada.");
            return;
        }
        if (!motivo.trim()) {
            setErroMotivo("Explique o motivo da decisão.");
            motivoRef.current?.focus();
            return;
        }

        setEnviando(true);
        try {
            await decidirDenuncias(publicacaoId, decisao, motivo.trim());
            await onDecidido?.(decisao);
        } catch (error) {
            setErroServidor(error.response?.data?.mensagem || "Não foi possível registrar a decisão. Tente novamente.");
        } finally {
            setEnviando(false);
        }
    }

    return (
        <section aria-labelledby={`${id}-titulo`} className="bg-[#EEE5F4] rounded-[8px] p-[24px] flex flex-col gap-[24px] font-poppins">
            <h3 id={`${id}-titulo`} className="text-[18px] leading-[24px] font-medium text-[#3c4043]"> Parecer de análise </h3>

            <div className="flex flex-col gap-[8px]">
                <div role="radiogroup" aria-labelledby={`${id}-titulo`} aria-required="true" className="flex gap-[32px]">
                    {DECISOES.map((d) => (
                        <Radio
                            key={d.valor}
                            label={d.rotulo}
                            checked={decisao === d.valor}
                            onClick={() => { setDecisao(d.valor); setErroDecisao("") }}
                        />
                    ))}
                </div>
                {erroDecisao && <Erro> {erroDecisao} </Erro>}
            </div>

            <div className="flex flex-col gap-[12px]">
                <label htmlFor={`${id}-motivo`} className="text-[14px] leading-none font-medium text-black">
                    Motivo da decisão <span aria-hidden="true" className="text-erro">*</span>
                </label>
                <textarea
                    ref={motivoRef}
                    id={`${id}-motivo`}
                    value={motivo}
                    onChange={(e) => { setMotivo(e.target.value); setErroMotivo("") }}
                    disabled={!decisao}
                    required
                    aria-invalid={erroMotivo ? true : undefined}
                    aria-describedby={`${id}-aviso${erroMotivo ? ` ${id}-erro` : ""}`}
                    placeholder={decisao ? "Explique o motivo..." : "Escolha acolher ou rejeitar para escrever o motivo"}
                    className={`h-[90px] resize-none rounded-[8px] border px-[16px] py-[12px] text-[14px] text-[#1f1f1f] placeholder:text-[#6b6b6b] outline-none focus:border-[#8d8d8d]
                        ${erroMotivo ? "border-erro" : "border-[#e5e5e5]"} ${decisao ? "bg-white" : "bg-[#F5F5F5] cursor-not-allowed"}`}
                />
                {erroMotivo && <Erro id={`${id}-erro`}> {erroMotivo} </Erro>}
                <p id={`${id}-aviso`} className="text-[12px] leading-[18px] text-[#3c4043]">
                    *Quando a denúncia for acolhida, o autor da publicação receberá o motivo da decisão. Quando a denúncia for rejeitada, os usuários que realizaram a denúncia que receberão o motivo.
                </p>
            </div>

            {erroServidor && <Erro> {erroServidor} </Erro>}

            <Button variant="cta" type="button" onClick={confirmar} loading={enviando} loadingText="Confirmando..." className="!w-full h-[45px]">
                Confirmar decisão
            </Button>
        </section>
    );
}

// Mensagem de erro em vermelho com ícone. Recebe o texto (children) e um id opcional, que o campo
// usa em aria-describedby. Tem role="alert", então o leitor de tela anuncia assim que aparece.
function Erro({ id, children }) {
    return (
        <div id={id} role="alert" aria-atomic="true" className="flex gap-[8px] items-center">
            <img src={InfoIcon} alt="" aria-hidden="true" className="size-[14px]" />
            <p className="text-[12px] leading-none text-erro">{children}</p>
        </div>
    );
}
