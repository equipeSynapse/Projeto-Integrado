import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import closeIcon from "../assets/icons/close.svg";
import { InputField } from "./InputField";
import { loginUsuario } from "../services/login";
import Button from "../components/Button";
import closeModal from "../utils/closeModal";

// Garantir que o usuário insira um e-mail válido antes de tentar logar
const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@([a-zA-Z0-9.-]+\.)?ufc\.br$/i;

export default function LoginConta({ onClickX, onClickRegister, onClickEsqueciSenha, onSucess }) {
  const modalRef = useRef(null);
  closeModal(modalRef, onClickX)

  //Criando Fom com email e senha
  const [formData, setFormData] = useState({
    email: "",
    senha: "",
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Validação simples para habilitar/desabilitar o botão
  // O formulário só pode ser submetido se o email não estiver vazio, e a senha não estiver vazia
  const isFormValid = EMAIL_REGEX.test(formData.email.trim()) && formData.senha.length > 0;

  // Função para atualizar o estado quando o usuário digita
  function handleChange(field) {
    return (event) => {
      setFormData((prev) => ({ ...prev, [field]: event.target.value }));
      setErrors((prev) => ({ ...prev, [field]: undefined }));
      setServerError("");
    };
  }

  // Função de submissão Login
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isLoading) return;

    const nextErrors = {};

    // 1. Erro de campo vazio 
    if (!formData.email.trim()) {
      nextErrors.email = "Preencha este campo";
    } else if (!EMAIL_REGEX.test(formData.email.trim())) {
      nextErrors.email = "E-mail inválido. Utilize seu e-mail institucional.";
    }

    if (!formData.senha.trim()) {
      nextErrors.senha = "Preencha este campo";
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length === 0) {
      setIsLoading(true);

      try {
        const response = await loginUsuario({ email: formData.email, senha: formData.senha });
        console.log("Login realizado com sucesso", response);
        localStorage.setItem("token", response.token);
        onSucess()
      } catch (error) {
        // 2. Erro de credenciais incorretas 
        if (error.response && error.response.status === 401) {
          setErrors({
            email: "E-mail ou senha incorreta",
            senha: "E-mail ou senha incorreta"
          });
        } else {
          // Caso seja outro erro
          setErrors({ email: "Erro de conexão. Tente novamente." });
        }
      } finally {
        setIsLoading(false);
      }
    }
  }


  return (

    <div ref={modalRef} role="dialog" tabIndex={-1} aria-modal="true" className="bg-white border-0 lg:border border-[#e5e5e5] border-solid h-full min-h-0 lg:min-h-[550px] lg:h-auto relative rounded-none lg:rounded-[16px] w-full max-w-full lg:w-141 p-[31px] overflow-y-auto">

      <button type="button" onClick={onClickX} className="absolute cursor-pointer right-[31px] top-[31px] size-[24px]" aria-label="Fechar">
        <img alt="Fechar" src={closeIcon} className="block inset-0 max-w-none size-full" />
      </button>

      <div className="flex flex-col gap-[14px] items-center text-center mt-[36px] mb-[40px]">
        <p className="font-bricolage font-semibold leading-none text-[32px] text-black">
          Boas-vindas
        </p>
        <p className="font-poppins font-normal leading-[1.5] text-[#3c4043] text-[16px] max-w-[462px]">
          Use seu email institucional para entrar no Mural Colaborativo SMD.
        </p>
      </div>


      <form onSubmit={handleSubmit} className="flex flex-col flex-1">

        {/*Campos de Texto*/}
        <div className="flex flex-col gap-[24px] w-full">
          <InputField
            label={<span> E-mail institucional <span className="text-atencao">*</span></span>}
            inputId="email"
            inputType="text"
            inputValue={formData.email}
            inputOnChange={handleChange("email")}
            inputPlaceholder="exemplo@ufc.br"
            errorVar={errors.email}
          />

          <div className="relative">
            <InputField
              label={<span> Senha <span className="text-atencao">*</span></span>}
              inputId="senha"
              inputType="password"
              inputValue={formData.senha}
              inputOnChange={handleChange("senha")}
              inputPlaceholder="Digite sua senha"
              errorVar={errors.senha}
            />

            {/*Botão: Esqueceu a senha*/}
            <div className="absolute top-[90px] w-full flex justify-end mt-[-10px]">
              <button type="button" onClick={onClickEsqueciSenha} className="font-poppins font-medium text-[14px] text-[#5B2B82] cursor-pointer hover:underline">
                Esqueceu sua senha?
              </button>
            </div>
          </div>
        </div>


        {/*Botão: Enviar*/}
        <div className="mt-auto pt-[80px] flex flex-col gap-[16px] items-center w-full">
          <Button
            type="submit"
            variant="cta"
            loading={isLoading}
            loadingText="Logando..."
            className={`h-[48px] w-full rounded-[8px] cursor-pointer ${isFormValid && !isLoading ? "!bg-[#5B2B82] hover:!bg-[#482064]" : "!bg-[#C8B8D4] hover:!bg-[#C8B8D4]"}
            }`}
          >
            <p className="font-poppins font-medium text-[14px] text-center text-white">
              Entrar
            </p>
          </Button>

          {/*Botão: Mudar para Cadastro*/}
          <p className="font-poppins font-normal text-[14px] text-black text-center">
            <span className="leading-[1.5]">Ainda não tem uma conta? </span>
            <button onClick={onClickRegister} className="font-poppins font-medium text-[#5B2B82] leading-[1.5] cursor-pointer underline">
              Registre-se
            </button>
          </p>
        </div>

      </form>
    </div>
  );
}