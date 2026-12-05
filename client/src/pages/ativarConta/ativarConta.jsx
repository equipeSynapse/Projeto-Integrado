import { useState, useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Check, MailWarning } from "lucide-react";
import { ativarConta } from "../../services/ativarConta";
import { reenviarConfirmacao } from "../../services/reenviarConfirmacao";
import mascararEmail from "../../utils/mascararEmail";
import Button from "../../components/Button";

export default function AtivarContaPage() {
    const [searchParams] = useSearchParams();
    const token = searchParams.get("token");
    const navigate = useNavigate();

    const [ativando, setAtivando] = useState(true);
    const [sucesso, setSucesso] = useState(false);
    const [linkExpirado, setLinkExpirado] = useState(false);
    const [linkInvalido, setLinkInvalido] = useState(false);

    const [emailEnviado, setEmailEnviado] = useState(false);
    const [enviandoEmail, setEnviandoEmail] = useState(false);
    const [userEmail, setUserEmail] = useState("");
    const [serverError, setServerError] = useState("");

    const tokenProcessadoRef = useRef(null);

    useEffect(() => {
        if (!token) {
            setAtivando(false);
            return;
        }

        if (tokenProcessadoRef.current === token) {
            return;
        }
        tokenProcessadoRef.current = token;

        async function processarAtivacao() {
            try {
                const resposta = await ativarConta(token);
                if (resposta?.email) {
                    setUserEmail(resposta.email);
                }

                setSucesso(true);
            } catch (error) {
                const status = error?.response?.status;
                if (error?.response?.data?.email) {
                    setUserEmail(error.response.data.email);
                }

                if (status === 401) {
                    setLinkExpirado(true);
                } else if (status === 400 || status === 404) {
                    setLinkInvalido(true);
                } else {
                    setServerError("Erro de conexão ao ativar a conta. Tente novamente.");
                }
            } finally {
                setAtivando(false);
            }
        }

        processarAtivacao();
    }, [token]);

    const handleSolicitarNovoLink = async () => {
        if (enviandoEmail || !userEmail) return;

        setServerError("");
        setEnviandoEmail(true);

        try {
            await reenviarConfirmacao(userEmail);
            setEmailEnviado(true);
        } catch (error) {
            const mensagem =
                error?.response?.data?.mensagem ||
                "Erro ao reenviar link de ativação. Tente novamente.";
            setServerError(mensagem);
        } finally {
            setEnviandoEmail(false);
        }
    };

    const renderContent = () => {
        if (ativando) {
            return (
                <div className="flex flex-col flex-1 items-center justify-center text-center">
                    <p className="font-poppins font-medium text-[16px] text-[#3c4043]">
                        Ativando sua conta...
                    </p>
                </div>
            );
        }

        if (!token || linkInvalido) {
            return (
                <div className="flex flex-col flex-1 justify-between h-full text-center">
                    <div className="flex flex-col items-center">
                        <div className="bg-erro rounded-full size-[80px] mt-[36px] flex items-center justify-center shrink-0">
                            <MailWarning
                                className="size-[48px] stroke-white"
                                strokeWidth={1.5}
                                aria-hidden="true"
                            />
                        </div>
                        <p className="font-poppins font-semibold leading-none text-[28px] mt-[48px] text-black">
                            Link inválido
                        </p>
                        <p className="font-poppins font-normal leading-[1.5] text-[#3c4043] text-[16px] mt-[24px] max-w-[462px]">
                            Este link de ativação está incompleto, inválido ou já foi utilizado.
                        </p>
                    </div>

                    <Button
                        onClick={() => navigate("/")}
                        variant="cta"
                        className="w-full rounded-full"
                    >
                        Ir para o início
                    </Button>
                </div>
            );
        }

        if (linkExpirado) {
            if (emailEnviado) {
                return (
                    <div className="flex flex-col flex-1 items-center justify-between text-center">
                        <div className="flex flex-col items-center mt-[48px]">
                            <div className="bg-sucesso rounded-full size-[80px] flex items-center justify-center shrink-0">
                                <Check
                                    className="size-[40px] stroke-white"
                                    strokeWidth={1.5}
                                    aria-hidden="true"
                                />
                            </div>
                            <p className="font-poppins font-semibold leading-none text-[28px] text-[#3C4043] mt-[48px]">
                                E-mail enviado!
                            </p>
                            <p className="font-poppins font-normal leading-[1.5] text-[#3c4043] text-[16px] mt-[24px] max-w-[440px]">
                                Enviamos um novo link de ativação de conta para{" "}
                                <span className="font-semibold text-[#3C4043]">
                                    {mascararEmail(userEmail)}
                                </span>
                                . Verifique sua caixa de entrada (válido por 15 minutos).
                            </p>
                        </div>

                        <Button
                            onClick={() => navigate("/", { state: { abrirLogin: true } })}
                            variant="cta"
                            className="w-full rounded-full"
                        >
                            Voltar para login
                        </Button>
                    </div>
                );
            }

            return (
                <div className="flex flex-col flex-1 justify-between h-full text-center">
                    <div className="flex flex-col items-center">
                        <div className="bg-erro rounded-full size-[80px] mt-[36px] flex items-center justify-center shrink-0">
                            <MailWarning
                                className="size-[48px] stroke-white"
                                strokeWidth={1.5}
                                aria-hidden="true"
                            />
                        </div>
                        <p className="font-poppins font-semibold leading-none text-[28px] text-[#3C4043] mt-[48px]">
                            Este link expirou
                        </p>
                        <p className="font-poppins font-normal leading-[1.5] text-[#3c4043] text-[16px] mt-[24px] max-w-[440px]">
                            O link de <span className="font-semibold">ativação de conta</span>{" "}
                            expira em 15 minutos. Solicite um novo link para ativar seu cadastro.
                        </p>
                    </div>

                    <div className="w-full flex flex-col items-center">
                        <Button
                            variant="cta"
                            onClick={handleSolicitarNovoLink}
                            disabled={enviandoEmail || !userEmail}
                            className="flex h-[48px] items-center justify-center w-full rounded-full text-white font-poppins font-medium text-[15px] transition-colors disabled:bg-[#9d9fa1] cursor-pointer"
                        >
                            {enviandoEmail ? "Enviando..." : "Solicitar novo link"}
                        </Button>
                        {!userEmail && (
                            <p className="font-poppins text-[13px] text-[#3c4043] mt-[8px]">
                                Não foi possível identificar o e-mail deste link. Faça login ou cadastre-se novamente.
                            </p>
                        )}
                        {serverError && (
                            <p className="font-poppins text-[13px] text-red-500 mt-[8px]">
                                {serverError}
                            </p>
                        )}
                    </div>
                </div>
            );
        }

        if (sucesso) {
            return (
                <div className="flex flex-col flex-1 items-center text-center justify-between">
                    <div className="flex flex-col items-center mt-[12px]">
                        <div className="bg-sucesso rounded-full size-[80px] flex items-center justify-center shrink-0">
                            <Check
                                className="size-[40px] stroke-white"
                                strokeWidth={1.5}
                                aria-hidden="true"
                            />
                        </div>
                        <p className="font-poppins font-semibold leading-none text-[28px] text-[#3C4043] mt-[48px]">
                            Conta ativada!
                        </p>
                        <p className="font-poppins font-normal leading-[1.5] text-[#3c4043] text-[16px] mt-[24px] max-w-[440px]">
                            Seu e-mail foi confirmado e sua conta já está ativa.
                        </p>
                        <div className="bg-[#f9f9f9] rounded-[8px] w-full mt-[20px] p-[20px] flex flex-col gap-[12px] text-left text-[#3c4043] text-[15px]">
                            <p className="font-poppins font-medium leading-none">Próximo passo</p>
                            <p className="font-poppins font-normal leading-[1.5]">
                                Agora você já pode acessar o Mural Colaborativo com seu e-mail e senha cadastrados.
                            </p>
                        </div>
                    </div>

                    <Button
                        onClick={() => navigate("/", { state: { abrirLogin: true } })}
                        variant="cta"
                        className="w-full rounded-full"
                    >
                        Ir para o login
                    </Button>
                </div>
            );
        }

        return (
            <div className="flex flex-col flex-1 justify-between h-full text-center">
                <div className="flex flex-col items-center mt-[36px]">
                    <p className="font-poppins font-semibold leading-none text-[28px] text-[#3C4043]">
                        Não foi possível ativar a conta
                    </p>
                    <p className="font-poppins font-normal leading-[1.5] text-[#3c4043] text-[16px] mt-[24px] max-w-[440px]">
                        {serverError || "Ocorreu um problema inesperado. Tente novamente."}
                    </p>
                </div>

                <Button
                    onClick={() => window.location.reload()}
                    variant="cta"
                    className="w-full rounded-full"
                >
                    Tentar novamente
                </Button>
            </div>
        );
    };

    return (
        <div className="relative min-h-screen bg-[#F7F4EF] flex justify-center items-center p-[16px]">
            <img
                src="/logo-completa.svg"
                alt="Mural SMD"
                className="absolute left-[32px] top-[32px] w-[120px]"
            />
            <div
                role="main"
                className="bg-white border border-[#e5e5e5] border-solid relative rounded-[16px] w-[564px] min-h-[520px] max-w-full p-[36px] flex flex-col"
            >
                {renderContent()}
            </div>
        </div>
    );
}