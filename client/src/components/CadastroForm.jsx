import { useRef, useState } from "react";
import { CadastroSucessoModal } from "./CadastroSucessoModal";
import closeIcon from "../assets/icons/close.svg";
import { cadastrarUsuario } from "../services/cadastro";
import { verificarNomeUsuario } from "../services/verificarNomeUsuario";
import { InputField } from "./InputField";
import { Check, CircleCheck, X } from "lucide-react";
import closeModal from "../utils/closeModal";
import Button from "./Button";

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@([a-zA-Z0-9.-]+\.)?ufc\.br$/i;

export function getPasswordRequirements(senha) {
  return [
    { label: "Mínimo de 08 caracteres", met: senha.length >= 8 },
    { label: "Letras maiúsculas (A-Z)", met: /[A-Z]/.test(senha) },
    { label: "Letras minúsculas (a-z)", met: /[a-z]/.test(senha) },
    { label: "Caracteres especiais (#, @, $, %, *)", met: /[#@$%*]/.test(senha) },
    { label: "Números (0-9)", met: /[0-9]/.test(senha) },
  ];
}

export default function CriarConta({onClickX, onClickEntrar, onClickLoginBtn}) {
  const modalRef = useRef(null);
  closeModal(modalRef, onClickX);

  const [sucessoEmail, setSucessoEmail] = useState(null);

  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    nome_completo: "",
    nome_usuario: "",
    email: "",
    senha: "",
    confirmarSenha: "",
  });
  const [errors, setErrors] = useState({});
  const isStep2 = step === 2;
  const passwordRequirements = getPasswordRequirements(formData.senha);
  const isPasswordValid = passwordRequirements.every((requirement) => requirement.met);
  const passwordsMismatch =
    formData.confirmarSenha.length > 0 && formData.confirmarSenha !== formData.senha;
  const canSubmit = isPasswordValid && formData.confirmarSenha.length > 0 && !passwordsMismatch;
  const [isUserTaken, setIsUserTaken] = useState();
  const isStep1Valid =
    formData.nome_completo.trim() !== "" &&
    formData.nome_usuario.trim() !== "" &&
    EMAIL_REGEX.test(formData.email.trim());

  function handleChange(field) {
    return (event) => {
      setFormData((prev) => ({ ...prev, [field]: event.target.value }));
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    };
  }

  function handleContinue(event) {
    event.preventDefault();

    const nextErrors = {};
    if (!formData.nome_completo.trim()) nextErrors.nome_completo = "Insira seu nome de usuário.";
    if (!formData.nome_usuario.trim()) nextErrors.nome_usuario = "Insira seu nome completo.";
    else if (isUserTaken) nextErrors.nome_usuario = "Esse nome de usuário já está em uso. Escolha outro para continuar."

    if (!formData.email.trim()) {
      nextErrors.email = "Campo obrigatório.";
    } else if (!EMAIL_REGEX.test(formData.email.trim())) {
      nextErrors.email = "E-mail inválido. Utilize seu e-mail da UFC.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) setStep(2);
  }

  function handleBack() {
    setStep(1);
  }

  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (isLoading) return;

    setIsLoading(true);

    try {
      await cadastrarUsuario({ ...formData })
      console.log("Usuário cadastrado com sucesso")
      setSucessoEmail(formData.email.trim())
    } catch (error) {
      console.error("Erro ao criar usuário:", error)
      alert("Erro ao criar usuário: " + error.response.data.mensagem);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div ref={modalRef} role="dialog" tabIndex={-1} aria-modal="true" className="relative bg-white border-0 lg:border border-[#e5e5e5] border-solid h-full lg:h-178 items-center rounded-none lg:rounded-[16px] w-full max-w-full lg:w-141 overflow-y-auto">
      <div className="flex flex-col p-[32px]">
      <button onClick={onClickX} type="button" className="absolute cursor-pointer right-[32px] size-[24px] top-[31px]" aria-label="Fechar">
        <img alt="" src={closeIcon} className="absolute block inset-0 max-w-none size-full" />
      </button>

      <div
        className="content-stretch flex flex-col gap-[14px] items-center not-italic text-center mt-[32px]"
      >
        <p className="font-bricolage font-semibold leading-none min-w-full relative shrink-0 text-[32px] text-black w-[min-content]">
          Crie sua conta
        </p>
        <div className="flex flex-col font-poppins font-normal justify-center leading-[0] relative shrink-0 text-[#3c4043] text-[16px] w-[462px]">
          <p className="leading-[1.5]">
            Cadastre-se para publicar e acompanhar informações no Mural Colaborativo SMD.
          </p>
        </div>
      </div>

      <div className="-translate-x-1/2 absolute content-stretch flex h-[30px] items-center justify-center left-1/2 top-[181px]">
        <div className="bg-[#5B2B82] content-stretch flex flex-col items-center justify-center relative rounded-[15px] shrink-0 size-[30px]">
          <p className="font-poppins font-normal leading-[normal] relative shrink-0 text-[14px] text-white whitespace-nowrap">
            1
          </p>
        </div>
        <div className="bg-[#3c4043] h-[3px] relative shrink-0 w-[70px]" />
        <div
          className={`content-stretch flex flex-col items-center justify-center relative rounded-[15px] shrink-0 size-[30px] ${isStep2 ? "bg-[#5B2B82]" : "bg-[#e5e5e5]"
            }`}
        >
          <p
            className={`font-poppins font-normal leading-[normal] relative shrink-0 text-[14px] whitespace-nowrap ${isStep2 ? "text-white" : "text-[#3c4043]"
              }`}
          >
            2
          </p>
        </div>
      </div>

      {isStep2 ? (
        <form onSubmit={handleSubmit}>
          <div className="absolute bottom-[33px] flex flex-col justify-between left-[31px] right-[31px] top-[235px]">
            <div className="content-stretch flex flex-col gap-[24px] items-start relative shrink-0 w-full">
              <InputField
                label={<span> Senha <span className="text-atencao">*</span></span>}
                inputId="senha"
                inputType="password"
                inputValue={formData.senha}
                inputOnChange={handleChange("senha")}
                inputPlaceholder="Digite sua senha"
                errorVar={errors.senha}
              />

              <div className="content-stretch flex flex-col gap-[12px] items-start justify-center relative shrink-0 w-[364px]">
                {passwordRequirements.map(({ label, met }) => (
                  <div key={label} className="content-stretch flex gap-[12px] items-center relative shrink-0 w-full">
                    <div className="relative shrink-0 size-[14px]">
                      {met? 
                        <Check className={`size-[14px] ${met ? 'stroke-sucesso':'stroke-erro'}`}/>:
                        <X className={`size-[14px] ${met ? 'stroke-sucesso':'stroke-erro'}`}/>
                      }
                    </div>
                    <div className="flex flex-col font-poppins font-medium justify-center leading-[0] relative shrink-0 text-[14px] whitespace-nowrap">
                      <p className={`leading-[1.5] ${met ? 'text-sucesso':'text-erro'}`}>{label}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="w-full">
                <InputField
                  label={<span> Confirmar senha <span className="text-atencao">*</span></span>}
                  inputId="confirmarSenha"
                  inputType="password"
                  inputValue={formData.confirmarSenha}
                  inputOnChange={handleChange("confirmarSenha")}
                  inputPlaceholder="Confirme sua senha"
                  errorVar={passwordsMismatch ? "As senhas não coincidem." : ""}
                />
              </div>
            </div>

            <div className="content-stretch flex flex-row justify-between items-center relative shrink-0 w-full">
              <Button onClick={handleBack}>
                  Voltar   
              </Button>

              <Button
                type="submit"
                variant="cta"
                loading={isLoading}
                loadingText="Criando..."
                disabled={!canSubmit}
                className={`!flex-row rounded-[50px] content-stretch flex flex-col w-[128px] h-[48px] items-center justify-center 
                            overflow-clip px-[24px] py-[12px] relative rounded-[8px] shrink-0 
                            ${canSubmit ? "bg-principal cursor-pointer" : "!bg-disabled cursor-not-allowed"
                  }`}
              >
                <p className="font-poppins font-medium leading-none relative shrink-0 text-[14px] text-center text-white whitespace-nowrap">
                  Criar conta
                </p>
              </Button>


            </div>
          </div>
        </form>
      ) : (
        <form onSubmit={handleContinue}>
          <div className="absolute content-stretch flex flex-col gap-[24px] items-start left-[31px] right-[31px] top-[235px]">

            <InputField
              label={<span> Nome completo <span className="text-atencao">*</span></span>}
              inputId="nomeCompleto"
              inputType="text"
              inputValue={formData.nome_completo}
              inputOnChange={handleChange("nome_completo")}
              inputPlaceholder="Nome completo"
              errorVar={errors.nome_completo}
            />


            <div className="w-full flex flex-row relative">
              <InputField
                onBlur={async (e) => {
                  if (!e.target.value.trim()) {
                    setIsUserTaken()
                    return;
                  }

                  try {
                    const usuarioExiste = await verificarNomeUsuario({ "nome_usuario": e.target.value });
                    setIsUserTaken(usuarioExiste);

                    setErrors((prev) => ({ ...prev, nome_usuario: (usuarioExiste ? "Esse nome de usuário já está em uso. Escolha outro para continuar." : undefined) }))
                  } catch (error) {
                    console.error("Erro ao verificar se nome de usuário já existe:", error);
                  }
                }
                }
                label={<span> Usuário <span className="text-atencao">*</span></span>}
                inputId="nomeUsuario"
                inputType="text"
                inputValue={formData.nome_usuario}
                inputOnChange={handleChange("nome_usuario")}
                inputPlaceholder="Usuário"
                errorVar={errors.nome_usuario}
              >
                {isUserTaken == false && (<CircleCheck className="size-[16px] absolute right-[16px] stroke-[#0DA83B]"/>)}
              </InputField>
              
            </div>

            <InputField
              label={<span> E-mail institucional <span className="text-atencao">*</span></span>}
              inputId="email"
              inputType="text"
              inputValue={formData.email}
              inputOnChange={handleChange("email")}
              inputPlaceholder="exemplo@ufc.br"
              errorVar={errors.email}
            />
          </div>

          <button
            type="submit"
            className="absolute content-stretch cursor-pointer flex flex-col h-[48px] items-center justify-center left-[31px] right-[31px] rounded-[8px] top-[594px]"
            style={
              isStep1Valid
                ? { backgroundColor: "#5B2B82", borderRadius: "50px" }
                : {
                  backgroundColor: "#C8B8D4",
                  borderRadius: "50px"
                }
            }
          >
            <p className="font-poppins font-medium leading-none relative shrink-0 text-[14px] text-center text-white whitespace-nowrap">
              Continuar
            </p>
          </button>

          <p className="absolute font-poppins font-normal leading-[0] left-[54px] right-[54px] text-[14px] text-black text-center top-[656px]">
            <span className="leading-[1.5]">Já tem uma conta? </span>
            <button onClick={onClickEntrar} className="font-poppins font-medium leading-[1.5] cursor-pointer text-[#5B2B82]">
              Entrar
            </button>
          </p>
        </form>
      )}
      </div>

      
      {sucessoEmail && (
        <div className="absolute inset-0">
          <CadastroSucessoModal email={sucessoEmail} onClose={() => {setSucessoEmail(null); onClickX()}} onClickLoginBtn={onClickLoginBtn} />
         </div>
      )}
    </div>
  );
}