import { useState, useEffect, useRef } from "react";
import { getPublicacoes } from "../../services/publicacoes";
import Button from "../../components/Button";
import CadastroForm from '../../components/CadastroForm';
import LoginForm from "../../components/LoginForm";
import { Plus, Settings } from "lucide-react";
import EsqueciSenhaForm from "../../components/EsqueciSenhaForm";
import isUserLoggedIn from "../../utils/auth";
import CategoriaCard from "../../components/CategoriaCard";
import Toast from "../../components/toasts/Toast";
import Destaques from "../../components/publicacoes/Destaques";
import PublicacaoForm from "../../components/publicacoes/PublicacaoForm/PubCreationForm";
import Feed from "../../components/publicacoes/Feed";
import useHeader from "../../components/Header";
import digitalMarket from "../../assets/illustrations/Digital Marketing.svg"
import BusinessDeal from "../../assets/illustrations/Business Deal.svg"
import WomanFinding from "../../assets/illustrations/Woman finding something.svg"
import BusinessIdea from "../../assets/illustrations/Business Idea.svg"
import grafismoBemVindos from "../../assets/illustrations/bem-vindos.png"
import Dialogue from "../../assets/illustrations/Dialogue.svg"
import digitalDivulgation from "../../assets/illustrations/Digital Divulgation.svg"
import banner from "../../assets/illustrations/Capa.svg"
import { EditProfileForm } from "../../components/EditProfileForm";
import ApagarContaForm from "../../components/ApagarContaForm";
import pattern from "../../assets/illustrations/background.png"
import { mapLetterColor } from "../../utils/corMoldura";
import { endOfDay, isAfter, isBefore, startOfDay } from "date-fns";

<<<<<<< HEAD
=======
/**
 * Renderiza a página inicial do mural com cabeçalho, filtro por busca, período
 * e categorias, feed de publicações, destaques e modais de autenticação,
 * perfil e criação de postagens.
 */
>>>>>>> development
export default function HomePage() {
    const { busca, dataInicio, dataFim, Header } = useHeader({
        showSearch: true,
        onClickEntre: () => setIsLoginOpen(true),
        onClickCadastro: () => setIsCadastroOpen(true)
    })

    const usuario = isUserLoggedIn().usuario;

    const [publicacoes, setPublicacoes] = useState([]);

    const [isLoginOpen, setIsLoginOpen] = useState(false);
    const loginModalRef = useRef(null)

    const [isCadastroOpen, setIsCadastroOpen] = useState(false);
    const cadastroModalRef = useRef(null)

    const [isPublicacaoOpen, setIsPublicacaoOpen] = useState(false);
    const [pubErro, setPubErro] = useState(null);

    const [isEsqueciSenhaOpen, setIsEsqueciSenhaOpen] = useState(false)

    const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
    const [isApagarContaOpen, setIsApagarContaOpen] = useState(false);

    const [toastLogin, setToastLogin] = useState(null);
    const [toastSucessoCriacao, setToastSucessoCriacao] = useState(false);

    const categorias = ['Avisos Administrativos', 'Bolsas', 'Estágios', 'Eventos', 'Comunidade', 'Divulgação']
    const categoriasImgs = [
        { var: digitalMarket, style: "relative top-[8px] right-[36px]" },
        { var: BusinessDeal, style: "relative top-[19px] left-[20px]" },
        { var: WomanFinding, style: "relative top-[16px] left-[8px]" },
        { var: BusinessIdea, style: "relative top-[12px] left-[32px]" },
        { var: Dialogue, style: "relative top-[16px] left-[8px]" },
        { var: digitalDivulgation, style: "relative top-[8px] left-[4px]" },
    ]
    const [categoriasSelecionadas, setCategoriasSelecionadas] = useState([])

    useEffect(() => {
        if (isLoginOpen && loginModalRef.current) {
            loginModalRef.current.focus();
        }
    }, [isLoginOpen]);

<<<<<<< HEAD
=======
    /** Busca as publicações do serviço e atualiza o estado do feed e destaques. */
>>>>>>> development
    const fetchPublicacoes = async () => {
        try {
            const data = await getPublicacoes();
            setPublicacoes(data);
        } catch (error) {
            console.error("Erro ao buscar publicações:", error);
        }
    };

    useEffect(() => {
        fetchPublicacoes();
    }, []);

    const termo = busca.toLowerCase().replace(/^@/, "");

    const filtradas = publicacoes.filter(
        (p) =>
            (p.titulo.toLowerCase().includes(busca.toLowerCase()) ||
                (p.nome_usuario ?? "").toLowerCase().includes(termo)) &&
            (categoriasSelecionadas.length == 0 || p.categoria?.some((c) => categoriasSelecionadas.includes(c))) &&
            (!dataInicio || !isBefore(p.criado_em, startOfDay(dataInicio))) &&
            (!dataFim || !isAfter(p.criado_em, endOfDay(dataFim)))
    );

    return (
        <div className="min-h-screen bg-[#F7F4EF] relative">
            <div className="fixed inset-0 z-0" style={{ backgroundImage: `url(${pattern})` }} />
            {Header}

            <main id="conteudo" tabIndex={-1} className="relative flex justify-center gap-[48px] px-[24px] pt-[130px] pb-[48px] mx-auto items-start outline-none">
                <h1 className="sr-only">Mural SMD: avisos, eventos e oportunidades da comunidade</h1>

                <aside className="hidden 2xl:block" style={{ position: isUserLoggedIn() && "sticky", top: isUserLoggedIn() && "130px" }}>
                    {isUserLoggedIn() ? <div className="bg-white border border-[#e5e5e5] w-[290px] rounded-[12px] overflow-hidden">
                        <div className="bg-[#bababa] h-[130px] w-full bg-cover bg-center" style={{ backgroundImage: `url(${banner})` }} />
                        <div className="px-[32px]">
                            <div
                                style={{ backgroundColor: mapLetterColor[usuario[0].toLowerCase()].bg, color: mapLetterColor[usuario[0].toLowerCase()].text }}
                                className="relative flex justify-center items-center top-[-42px] bg-destaque size-[80px] [mask-image:url(assets/Molde.svg)] mask-contain mask-no-repeat"
                            >
                                <span className="text-[32px] font-medium"> {isUserLoggedIn().usuario[0].toUpperCase()}</span>
                            </div>

                            <div className="font-poppins relative top-[-24px] flex flex-col gap-[12px]">
                                <div className="flex justify-between items-center">
                                    <span className="text-[14px] text-[#3C4043] font-medium"> {isUserLoggedIn().usuario} </span>
                                    <button onClick={() => setIsEditProfileOpen(true)} aria-label="Gerenciar perfil" aria-haspopup="dialog">
                                        <Settings className="size-[16px] stroke-principal" />
                                    </button>
                                </div>
                                <p className="text-[14px] text-[#3C4043]"> {isUserLoggedIn().bio} </p>
                            </div>
                        </div>
                    </div> :
                        <img src={grafismoBemVindos} />
                    }
                </aside>

                <div className="flex flex-col gap-[24px] max-w-[960px]">
                    {/* Em telas menores que 1536px a coluna lateral some: este botão garante que dá para publicar em qualquer tamanho e zoom */}
                    <div className="2xl:hidden flex flex-col md:flex-row md:items-center justify-between gap-[12px] bg-white border border-[#e5e5e5] rounded-[12px] p-[20px] md:w-[778px] font-poppins text-[#3c4043]">
                        <p><span className="font-semibold">O mural também é seu.</span> Compartilhe avisos, eventos e oportunidades com a comunidade.</p>
                        <Button variant="cta" className="shrink-0" onClick={() => { isUserLoggedIn() ? setIsPublicacaoOpen(true) : setIsLoginOpen(true) }}>
                            <Plus className="size-[20px]" />
                            <span> Criar Publicação </span>
                        </Button>
                    </div>

                    <section aria-label="Categorias de publicações" className="md:w-[778px] flex flex-col gap-[24px]">
<<<<<<< HEAD
                        <h2 className="text-[24px] font-semibold font-bricolage"> Explorar categorias de publicações </h2>
=======
                        <h2 className="text-[24px] font-semibold font-bricolage"> Filtre publicações por categorias </h2>
>>>>>>> development
                        <div className="grid grid-cols-2 md:grid-cols-3 grid-rows-3 md:grid-rows-2 gap-[12px]">
                            {categorias.map((c, i) =>
                                <CategoriaCard
                                    key={c}
                                    texto={c}
                                    imagem={<img src={categoriasImgs[i]?.var} alt="" aria-hidden="true" className={categoriasImgs[i]?.style} />}
                                    onClick={() => {
                                        if (categoriasSelecionadas.includes(c)) setCategoriasSelecionadas((prev) => prev.filter((item) => item != c))
                                        else setCategoriasSelecionadas((prev) => [...prev, c])
                                    }}
                                />
                            )}
                        </div>
                    </section>

                    <section aria-label="Feed de publicações" className="max-w-[778px] flex flex-col gap-[24px]">
<<<<<<< HEAD
                        <h2 className="text-[24px] font-semibold font-bricolage"> Novidades para você </h2>
=======
                        <h2 className="text-[24px] font-semibold font-bricolage"> 
                            {categoriasSelecionadas.length > 0 ? 
                            `Exibindo: ${categoriasSelecionadas.map((c) => c).join(" + ")}`:
                            "Novidades para você"} 
                        </h2>
>>>>>>> development
                        <Feed list={filtradas} />
                    </section>
                </div>

                <aside aria-label="Criação de publicações e destaques" className="hidden 2xl:flex sticky top-[-190px] font-poppins flex-col gap-[24px] text-[#3c4043]">
                    <div className="bg-white flex flex-col gap-[12px] border w-[290px] h-[270px] p-[36px] rounded-[12px] border-[#e5e5e5]">
                        <span className="font-semibold font-bricolage text-[18px]"> O mural também é seu </span>
                        <p> Compartilhe avisos, eventos, oportunidades ou conteúdos que podem interessar à comunidade. </p>
                        <Button variant="cta" className="w-full mt-[8px]" onClick={() => { isUserLoggedIn() ? setIsPublicacaoOpen(true) : setIsLoginOpen(true) }}>
                            <Plus className="size-[20px]" />
                            <span> Criar Publicação </span>
                        </Button>
                    </div>

                    <Destaques dataPosts={publicacoes} />
                </aside>

            </main>

            {isLoginOpen && (
                <div className="fixed inset-0 z-20 flex justify-center items-center bg-black/50">
                    <LoginForm
                        ref={loginModalRef}
                        onClickX={() => setIsLoginOpen(false)}
                        onClickEsqueciSenha={() => { setIsLoginOpen(false); setIsEsqueciSenhaOpen(true) }}
                        onSucess={() => {
                            setIsLoginOpen(false);
                            setToastLogin(true);
                        }}
                        onClickRegister={() => { setIsLoginOpen(false); setIsCadastroOpen(true) }}
                    />
                </div>
            )}

            {isEsqueciSenhaOpen && (
                <div className="fixed inset-0 z-20 flex justify-center items-center bg-black/50">
                    <EsqueciSenhaForm
                        onClickX={() => { setIsEsqueciSenhaOpen(false); setIsLoginOpen(true) }}
                        onClickVoltar={() => { setIsEsqueciSenhaOpen(false); setIsLoginOpen(true) }}
                    />
                </div>
            )}

            {isCadastroOpen && (
                <div className="fixed inset-0 z-20 flex justify-center items-center bg-black/50">
                    <CadastroForm
                        ref={cadastroModalRef}
                        onClickX={() => setIsCadastroOpen(false)} onSucess={() => setTimeout(() => setIsCadastroOpen(false), 3000)}
                        onClickEntrar={() => { setIsCadastroOpen(false); setIsLoginOpen(true) }}
                        onClickLoginBtn={() => { setIsCadastroOpen(false); setIsLoginOpen(true) }}
                    />
                </div>
            )}

            {isPublicacaoOpen && (
                <div className="fixed inset-0 z-20 flex justify-center items-center bg-black/50 p-[16px]">
                    <PublicacaoForm
                        onClickX={() => setIsPublicacaoOpen(false)}
                        onSucess={() => {
                            setIsPublicacaoOpen(false);
                            fetchPublicacoes();
                            setToastSucessoCriacao(true);
                        }}
                        onErro={(mensagem) => setPubErro(mensagem)}
                    />
                </div>
            )}

            {pubErro &&
                <Toast titulo="Erro ao criar publicação" mensagem={pubErro} onClose={() => setPubErro(null)} />
            }

            {toastSucessoCriacao && (
                <Toast
                    titulo="Publicação Realizada"
                    comIcone
                    mensagem="Sua publicação foi anexada com sucesso no mural"
                    onClose={() => { setToastSucessoCriacao(false) }}
                />
            )}

            {toastLogin &&
                <Toast comIcone titulo="Boas-vindas ao Mural SMD!" mensagem="Seu login foi realizado com sucesso." onClose={() => setToastLogin(false)} />
            }

            {
                isEditProfileOpen && <div className="fixed inset-0 z-20 bg-black/50 flex justify-center items-center">
                    <EditProfileForm
                        onClickX={() => setIsEditProfileOpen(false)}
                        onClickApagarConta={() => { setIsEditProfileOpen(false), setIsApagarContaOpen(true) }}
                    />
                </div>
            }

            {
                isApagarContaOpen && <div className="fixed inset-0 z-20 bg-black/50 flex justify-center items-center">
                    <ApagarContaForm onClickX={() => { setIsApagarContaOpen(false), setIsEditProfileOpen(true) }} />
                </div>
            }
        </div>
    );
}