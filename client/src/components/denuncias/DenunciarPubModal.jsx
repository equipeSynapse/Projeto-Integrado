import { useRef, useState } from "react";
import { Megaphone, Check, CircleAlert } from "lucide-react";
import closeIcon from "../../assets/icons/close.svg";
import Button from "../Button";
import { criarDenuncia } from "../../services/denuncias/criarDenuncia";
import closeModal from "../../utils/closeModal";

const MOTIVOS = [
    "Conteúdo inadequado ou ofensivo",
    "Spam ou publicação repetida",
    "Informação falsa ou enganosa",
    "Assédio ou desrespeito",
    "Outro motivo",
];

<<<<<<< HEAD
=======
/**
 * Renderiza o modal de denúncia de uma publicação, permitindo escolher um motivo,
 * adicionar uma descrição opcional e acompanhar o envio ou a confirmação final.
 */
>>>>>>> development
export default function DenunciarPubModal({ pubId, onClickX }) {
    const [motivo, setMotivo] = useState("");
    const [descricao, setDescricao] = useState("");
    const [tentouEnviar, setTentouEnviar] = useState(false);
    const [enviando, setEnviando] = useState(false);
    const [enviada, setEnviada] = useState(false);
    const [erroApi, setErroApi] = useState("");

    const erroMotivo = tentouEnviar && !motivo;

    const modalRef = useRef(null);
    closeModal(modalRef, onClickX)

<<<<<<< HEAD
=======
    /**
     * Valida se um motivo foi selecionado, envia a denúncia para a API e trata
     * o estado de carregamento, sucesso ou conflito (denúncia duplicada).
     */
>>>>>>> development
    async function handleEnviar() {
        setTentouEnviar(true);
        if (!motivo || enviando) return;

        setEnviando(true);
        setErroApi("");
        try {
            await criarDenuncia({ publicacao_id: pubId, motivo, descricao });
            setEnviada(true);
        } catch (error) {
            setErroApi(
                error.response?.status === 409
                    ? "Você já denunciou esta publicação."
                    : "Não foi possível enviar a denúncia. Tente novamente."
            );
        } finally {
            setEnviando(false);
        }
    }

<<<<<<< HEAD
=======
    /**
     * Monta o topo padrão do modal com botão de fechar, ícone circular
     * colorido e título centralizado tanto para o formulário quanto para o envio concluído.
     */
>>>>>>> development
    const cabecalho = (icone, titulo, bgColor) => (
        <>
            <div className="flex justify-end">
                <button onClick={onClickX} aria-label="Fechar"> <img src={closeIcon} alt="" /> </button>
            </div>
            <div className="flex flex-col items-center gap-[32px] mt-[12px]">
                <div className="flex items-center justify-center size-[80px] rounded-full" style={{backgroundColor: `var(--color-${bgColor})`}}>
                    {icone}
                </div>
                <h2 className="font-semibold text-[28px] leading-[1.5] text-center text-[#3c4043]">{titulo}</h2>
            </div>
        </>
    );

    if (enviada) return (
        <div ref={modalRef} tabIndex={-1} role="dialog" aria-modal="true" className="w-[564px] h-[800px] max-h-[95vh] flex flex-col bg-white rounded-[16px] p-[32px] font-poppins">
            {cabecalho(<Check className="size-[48px] stroke-white" strokeWidth={2} aria-hidden="true" />, "Agradecemos o feedback!", "sucesso")}
            <p className="text-[16px] leading-[1.5] text-center text-[#3c4043] mt-[14px]">
                Sua denúncia ajuda a manter o Mural SMD <br />seguro para todos e todas!
            </p>
            <div className="bg-[#F0E7F6] rounded-[8px] p-[24px] flex flex-col gap-[14px] mt-[32px] text-[16px] text-[#3c4043]">
                <span className="font-medium leading-none">O que vem a seguir?</span>
                <p className="leading-[1.5]">
                    O moderador irá analisar a publicação e as justificativas da denúncia. Caso seja identificada uma violação, a publicação será removida do mural.
                </p>
            </div>
            <Button variant="cta" onClick={onClickX} className="!w-full !h-[45px] mt-auto"> Entendi </Button>
        </div>
    );

    return (
        <div ref={modalRef} tabIndex={-1} role="dialog" aria-modal="true" className="w-[564px] max-h-[95vh] overflow-y-auto bg-white rounded-[16px] p-[32px] font-poppins">
            {cabecalho(<Megaphone className="size-[48px] stroke-white" />, <>Você quer denunciar <br />esta publicação?</>, "principal")}

            <fieldset className="mt-[32px] flex flex-col gap-[12px]">
                <legend className="font-medium text-[14px] text-black mb-[12px]">
                    Selecione o motivo que melhor descreve o problema *
                </legend>
                {MOTIVOS.map((m) => (
                    <label key={m} className="flex items-center gap-[8px] text-[14px] text-black cursor-pointer w-fit">
                        <input type="radio" name="motivo" value={m} checked={motivo === m}
                            onChange={() => setMotivo(m)} className="sr-only peer" />
                        <span className={`size-[22px] rounded-full border flex items-center justify-center peer-focus-visible:ring-2 peer-focus-visible:ring-[#3c4043]/40 ${erroMotivo ? 'border-[#ea4335]' : motivo === m ? 'border-[#3c4043]' : 'border-[#c4c4c4]'}`}>
                            {motivo === m && <span className="size-[12px] rounded-full bg-[#3c4043]" />}
                        </span>
                        {m}
                    </label>
                ))}
                {erroMotivo && (
                    <div className="flex gap-[8px] items-center" role="alert">
                        <CircleAlert className="size-[14px] stroke-[#ea4335]" />
                        <p className="text-[12px] leading-none text-[#ea4335]">Selecione algum motivo</p>
                    </div>
                )}
            </fieldset>

            <hr className="border-[#e5e5e5] my-[24px]" />

            <p className="font-medium text-[16px] text-[#3c4043]">
                Informações adicionais <span className="text-[#6B6B6B]">(opcionais)</span>
            </p>
            <label className="flex flex-col gap-[12px] mt-[24px]">
                <span className="font-medium text-[14px] leading-none text-black">Descreva o motivo</span>
                <textarea value={descricao} onChange={(e) => setDescricao(e.target.value)}
                    placeholder="Explique o motivo..." maxLength={500}
                    className="h-[90px] resize-none border border-[#e5e5e5] rounded-[8px] p-[16px] text-[14px] text-[#303030] placeholder:text-[#909090] outline-none focus:border-[#3c4043]" />
            </label>

            {erroApi && <p role="alert" className="text-[12px] text-[#ea4335] mt-[16px]">{erroApi}</p>}

            <div className="flex justify-between items-center mt-[32px]">
                <Button onClick={onClickX}> Cancelar </Button>
                <Button variant="cta" onClick={handleEnviar} disabled={enviando} aria-disabled={!motivo || undefined}
                    className={!(motivo || enviando) ? "!bg-disabled" : ""}>
                    {enviando ? "Enviando..." : "Enviar denúncia"}
                </Button>
            </div>
        </div>
    );
}