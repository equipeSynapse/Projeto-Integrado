import { useState } from 'react'
import closeIcon from '../assets/icons/close.svg'
import { InputField } from './InputField'
import { excluirConta } from '../services/excluirConta';
import { useNavigate } from 'react-router-dom';
import Button from './Button';
import { SHEET_HANDLE } from '../utils/overlayClasses';

export default function ApagarContaForm({ onClickX }) {
    const navigate = useNavigate();
    const [excluindo, setExcluindo] = useState(false);
    const [erro, setErro] = useState("");

    const [formData, setFormData] = useState({
        nomeUsuario: "",
        senha: "",
        confirmacao: false
    })

    const isInputsEmpty = !(formData.nomeUsuario && formData.senha && formData.confirmacao)

    function handleChange(field) {
        return (event) => {
            setFormData((prev) => ({ ...prev, [field]: event.target.value }));
        };
    }

    async function handleSubmit(e) {
        e.preventDefault();
        if (isInputsEmpty || excluindo) return;

        setExcluindo(true);
        setErro("");

        try {
            await excluirConta(formData.nomeUsuario, formData.senha);
            navigate("/");
            window.location.reload();
        } catch (error) {
            setErro(error.response?.data?.mensagem || "Não foi possível apagar a conta.");
            console.log(erro)
            setExcluindo(false);
        }
    }

    return (
        <div className="relative w-full max-w-full lg:w-[726px] h-auto max-h-[90vh] lg:h-[746px] bg-[#fafafa] rounded-t-2xl lg:rounded-[16px] overflow-y-auto font-poppins">
            <div className={SHEET_HANDLE} aria-hidden="true" />
            <header className='flex items-center p-[32px] justify-between bg-white border-b border-b-[#e5e5e5]'>
                <span className='text-[24px] font-semibold font-bricolage'> Apagar conta </span>
                <button className="size-[20px] md:size-[24px]" onClick={onClickX} aria-label='Fechar modal de exclusão de conta'> <img src={closeIcon} alt="" /> </button>
            </header>

            <div className='p-[32px] flex flex-col gap-[24px]'>
                <div className='flex flex-col gap-[12px] text-[#3c4043]'>
                    <span className='font-semibold text-[20px]'> É uma pena ver você partir </span>
                    <p className='text-[14px]'>
                        Depois que sua conta é desativada, seu perfil é removido permanentemente do
                        Mural SMD. Assim, seus dados e publicações serão removidos do sistema, não podendo ser recuperados.
                    </p>
                </div>

                <form className='flex flex-col gap-[24px]'>
                    <InputField
                        label={<span> Usuário <span className='text-atencao'>*</span> </span>}
                        inputPlaceholder="Usuário"
                        inputId="usuario"
                        inputValue={formData.nomeUsuario}
                        inputOnChange={handleChange("nomeUsuario")}
                    />

                    <InputField
                        label={<span> Senha <span className='text-atencao'>*</span> </span>}
                        inputPlaceholder="Senha"
                        inputId="senha"
                        inputValue={formData.senha}
                        inputOnChange={handleChange("senha")}
                    />

                    <div className='flex items-center gap-[12px]'>
                        <input
                            className='size-[16px] hover:cursor-pointer accent-principal'
                            type="checkbox"
                            id="concordancia-exclusao"
                            onChange={(event) => setFormData((prev) => ({ ...prev, ["confirmacao"]: event.target.checked }))}
                        />
                        <label htmlFor="concordancia-exclusao" className='text-[14px] font-medium hover:cursor-pointer'> Eu entendo que contas apagadas não podem ser recuperadas </label>
                    </div>
                </form>

                {erro && (<p className='text-[14px] text-[#EA4335]'> Dados Inválidos para realizar a exclusão! </p>)}

            </div>

            <div className="absolute bottom-0 h-[110px] w-full bg-white border-t-2 border-[#e5e5e5] 
                            text-[14px] flex items-center justify-between py-[24px] px-[32px]">
                <Button onClick={onClickX} className="h-[42px] md:h-[48px] px-[18px] md:px-[20px] py-[4px] md:py-[8px]"> Cancelar </Button>
                <Button
                    type="submit"
                    variant="cta"
                    onClick={handleSubmit}
                    loading={excluindo}
                    loadingText="Desativando..."
                    className={`transition duration-500 h-[42px] md:h-[48px] !px-[18px] md:!px-[20px] !py-[2px] md:!py-[8px] !rounded-full ${excluindo
                        ? ""
                        : isInputsEmpty
                            ? "!bg-disabled hover:!bg-disabled"
                            : ""
                        }`}
                >
                    Desativar
                </Button>
            </div>
        </div>
    )
}