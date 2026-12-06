import { useState, useEffect, useRef } from "react";
import { PubliCard } from "../../components/publicacoes/PubliCard";
import { getPublicacoes } from "../../services/publicacoes";
import Button from "../../components/Button";
import LoginForm from "../../components/LoginForm";
import CadastroForm from "../../components/CadastroForm";
import isUserLoggedIn from "../../utils/auth";
import { useNavigate, useParams } from "react-router-dom";
import { ChevronRight, Plus, Settings } from "lucide-react";
import Destaques from "../../components/publicacoes/Destaques";
import useHeader from "../../components/Header";
import PublicacaoForm from "../../components/publicacoes/PublicacaoForm/PubCreationForm";
import Toast from "../../components/toasts/Toast";
import ApagarContaForm from "../../components/ApagarContaForm";
import { EditProfileForm } from "../../components/EditProfileForm";
import banner from "../../assets/illustrations/Capa.svg"
import pattern from "../../assets/illustrations/background.png"
import { mapLetterColor } from "../../utils/corMoldura";
import grafismoBemVindos from "../../assets/illustrations/bem-vindos.png"
import error404 from "../../assets/illustrations/404 error.svg";

<<<<<<< HEAD
=======
/**
 * Renderiza a página de visualização detalhada de uma publicação específica pelo
 * `id` da URL, incluindo cabeçalho, perfil/destaques laterais e modais de apoio.
 */

>>>>>>> development
export default function PublicacaoPage() {

    const { id } = useParams();
    const [publicacoes, setPublicacoes] = useState([]);
    const navigate = useNavigate();

    const [isLoginOpen, setIsLoginOpen] = useState(false);
    const loginModalRef = useRef(null)

    const [isCadastroOpen, setIsCadastroOpen] = useState(false);
    const cadastroModalRef = useRef(null)

    const [isPublicacaoOpen, setIsPublicacaoOpen] = useState(false);

    const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
    const [isApagarContaOpen, setIsApagarContaOpen] = useState(false);

    const usuario = isUserLoggedIn().usuario;

    const { Header } = useHeader({ onClickEntre: () => setIsLoginOpen(true), onClickCadastro: () => setIsCadastroOpen(true) })

    const [pubErro, setPubErro] = useState(null);

    useEffect(() => {
        if (isLoginOpen && loginModalRef.current) {
            loginModalRef.current.focus();
        }
    }, [isLoginOpen]);

<<<<<<< HEAD
=======
    /** Busca as publicações disponíveis e atualiza a lista usada na página e nos destaques. */
>>>>>>> development
    useEffect(() => {
        const fetchPublicacoes = async () => {
            try {
                const data = await getPublicacoes();
                setPublicacoes(data);
            } catch (error) {
                console.error("Erro ao buscar publicações:", error);
            }
        };
        fetchPublicacoes();
    }, []);

    const publicacao = publicacoes.filter((p) => p.id === id);

    return (
        <div className="min-h-screen bg-[#F7F4EF] relative">
            <div className="fixed inset-0 z-0" style={{ backgroundImage: `url(${pattern})` }} />
            {Header}

            <main id="conteudo" tabIndex={-1} className="relative flex justify-center gap-[48px] px-[60px] pt-[130px] pb-[48px] mx-auto items-start outline-none">
                <h1 className="sr-only">{publicacao[0] ? `Publicação: ${publicacao[0].titulo}` : "Publicação"}</h1>

                <aside aria-label="Seu perfil" className="hidden 2xl:block sticky top-[130px]">
                    {isUserLoggedIn() ? <div className="bg-white border border-[#e5e5e5] w-[290px] rounded-[12px] overflow-hidden">
                        <div className="bg-[#bababa] h-[130px] w-full bg-cover bg-center" style={{ backgroundImage: `url(${banner})` }} />
                        <div className="px-[32px]">
                            <div
                                style={{ backgroundColor: mapLetterColor[usuario[0].toLowerCase()].bg, color: mapLetterColor[usuario[0].toLowerCase()].text }}
                                className="relative flex justify-center items-center top-[-42px] bg-destaque size-[80px] [mask-image:url(assets/Molde.svg)] mask-contain mask-no-repeat"
                            >
                                <span className="text-[32px] font-medium text-[#073061]"> {isUserLoggedIn().usuario[0].toUpperCase()}</span>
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

                <section aria-label="Publicação" className="flex flex-col gap-[24px] w-[778px] max-w-[960px]">

                    <Button onClick={() => navigate('/')} className="bg-white">
                        <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
                        <span> Voltar à página inicial </span>
                    </Button>

                    {/* Em telas menores que 1536px a coluna lateral some: este botão garante que dá para publicar em qualquer tamanho e zoom */}
                    <div className="2xl:hidden flex flex-col md:flex-row md:items-center justify-between gap-[12px] bg-white border border-[#e5e5e5] rounded-[12px] p-[20px] font-poppins text-[#3c4043]">
                        <p><span className="font-semibold">O mural também é seu.</span> Compartilhe avisos, eventos e oportunidades com a comunidade.</p>
                        <Button variant="cta" className="shrink-0" onClick={() => { isUserLoggedIn() ? setIsPublicacaoOpen(true) : setIsLoginOpen(true) }}>
                            <Plus className="size-[20px]" />
                            <span onClick={() => console.log(publicacao)}> Criar Publicação </span>
                        </Button>
                    </div>

                    {publicacao.length ? publicacao.map((p) => (
                        <PubliCard
                            key={p.id}
                            variant="completo"
                            id={p.id}
                            criadoEm={p.criado_em}
                            categoria={p.categoria}
                            imagem={p.imagem ?? null}
                            titulo={p.titulo ?? "Sem Título"}
                            descricao={p.descricao ?? "Sem descrição"}
                            link={p.link}
                            autor={p.nome_usuario}
                            email={p.email}
                            telefone={p.telefone}
                            anexo={p.anexo}
                            qtdVisualizacoes={p.qtd_visualizacoes}
                            expiracao={p.expiracao}
                        />
                    )) :
                        <section className="flex justify-center flex-col items-center gap-4">
                            <img src={error404} />
                            <p className="text-[24px] font-medium font-poppins text-[#909090] w-[300px] text-center">
                                Publicação indisponível
                            </p>
                        </section>
                    }

                </section>

                <aside aria-label="Criar publicação" className="hidden 2xl:flex sticky top-[-190px] font-poppins flex-col gap-[24px] text-[#3c4043]">
                    <div className="bg-white flex flex-col gap-[12px] border w-[290px] h-[270px] p-[36px] rounded-[12px] border-[#e5e5e5]">
                        <span className="font-semibold"> O mural também é seu </span>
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
                    <LoginForm ref={loginModalRef} onClickX={() => setIsLoginOpen(false)} onSucess={() => setTimeout(() => setIsLoginOpen(false), 3000)} />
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
                        onSucess={() => { setIsPublicacaoOpen(false); window.location.reload() }}
                        onErro={(mensagem) => setPubErro(mensagem)}
                    />
                </div>
            )}

            {pubErro &&
                <Toast titulo="Erro ao criar publicação" mensagem={pubErro} onClose={() => setPubErro(null)} />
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