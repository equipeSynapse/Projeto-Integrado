import closeIcon from "../../assets/icons/close.svg";
import { Trash } from "lucide-react";
import Button from "../Button";
import { excluirPublicacao } from "../../services/excluirPublicacao";
import { useRef } from "react";
import closeModal from "../../utils/closeModal";
import { SHEET_HANDLE } from "../../utils/overlayClasses";


export default function ExcluirPubModal( {onClickX, pubId, onSucesso} ) {
    const modalRef = useRef(null);

    closeModal(modalRef, onClickX)

    async function handleExcluir() {
        try {
            await excluirPublicacao(pubId); // Chama a API com o ID
            if (onSucesso) onSucesso(); // Fecha o modal e atualiza a tela
        } catch (error) {
            alert("Erro ao excluir a publicação.");
            console.log(error);
        }
    }

    return (
        <div ref={modalRef} role="dialog" tabIndex={-1} aria-modal="true" className="w-full max-w-full lg:w-[564px] bg-white rounded-t-2xl lg:rounded-[16px] px-[32px] pb-[32px] pt-3 lg:p-[32px] font-poppins max-h-[90vh] overflow-y-auto">
            <div className={SHEET_HANDLE} aria-hidden="true" />
            <div className="flex justify-end"> 
                <button onClick={onClickX} aria-label='Fechar modal de exclusão de publicação'> 
                    <img src={closeIcon} /> 
                </button> 
            </div>

            <div className="flex flex-col gap-[24px] justify-center items-center mb-[48px]">
                <div className=" flex justify-center items-center bg-erro size-[80px] rounded-[50px]">
                    <Trash className="size-[40px] stroke-white" />
                </div>
                <div className="flex flex-col gap-[24px] items-center">
                    <span className="font-semibold font-bricolage text-[32px]"> Você quer excluir? </span>
                    <span className="text-[16px] text-center"> 
                        Tem certeza de que quer remover esta publicação permanentemente?
                    </span>
                </div>
            </div>

            <div className="flex justify-between">
                <Button onClick={onClickX} className="!text-atencao"> Cancelar </Button>
                <Button variant="cta" onClick={handleExcluir} className="!bg-atencao !hover:bg-[#D3372A]"> Excluir </Button>
            </div>
        </div>
    )
}