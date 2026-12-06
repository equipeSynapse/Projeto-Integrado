import { useEffect, useState } from "react";
import { Plus, Settings } from "lucide-react";
import useHeader from "../../components/Header";
import isUserLoggedIn from "../../utils/auth";
import { EditProfileForm } from "../../components/EditProfileForm";
import ApagarContaForm from "../../components/ApagarContaForm";
import { getPublicacoes } from "../../services/publicacoes";
import Feed from "../../components/publicacoes/Feed";
import Button from "../../components/Button";
import PublicacaoForm from "../../components/publicacoes/PublicacaoForm/PubCreationForm";
import Toast from "../../components/toasts/Toast";
import banner from "../../assets/illustrations/Capa.svg";
import pattern from "../../assets/illustrations/background.png";
import error404 from "../../assets/illustrations/404 error.svg";
import { mapLetterColor } from "../../utils/corMoldura";

<<<<<<< HEAD
=======
/**
 * Renderiza a página de perfil do usuário autenticado com dados da conta,
 * atalhos para edição/exclusão de perfil e criação de postagens, e a listagem
 * filtrada das publicações feitas pelo próprio usuário.
 */
>>>>>>> development
export default function PerfilPage() {
    const { busca, dataInicio, dataFim, Header } = useHeader({
        showSearch: true,
    });

    const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
    const [isApagarContaOpen, setIsApagarContaOpen] = useState(false);
    const [isPublicacaoOpen, setIsPublicacaoOpen] = useState(false);
    const [pubErro, setPubErro] = useState(null);

    const [publicacoes, setPublicacoes] = useState([]);

    const user = isUserLoggedIn();

<<<<<<< HEAD
=======
    /** Busca as publicações no serviço ao carregar a página para filtrar as do usuário. */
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

    const filtradas = publicacoes.filter(
        (p) =>
            p.nome_usuario === user?.usuario &&
            p.titulo.toLowerCase().includes(busca.toLowerCase()) &&
            (!dataInicio || new Date(dataInicio) <= new Date(p.criado_em)) &&
            (!dataFim || new Date(dataFim) >= new Date(p.criado_em))
    );

    return (
        <div className="min-h-screen bg-[#F7F4EF] relative">
            <div className="fixed inset-0 z-0" style={{ backgroundImage: `url(${pattern})` }} />
            {Header}

            <main
                id="conteudo"
                tabIndex={-1}
                className="relative flex justify-center gap-[48px] px-[24px] md:px-[60px] pt-[130px] pb-[48px] mx-auto items-start font-poppins outline-none"
            >
                {/* Espaçador invisível à esquerda para manter o centro alinhado quando o card da direita aparecer */}
                {filtradas.length > 0 && (
                    <div aria-hidden="true" className="hidden 2xl:block w-[290px] shrink-0" />
                )}

                <div className="w-full max-w-[778px] flex flex-col gap-[32px]">
                    {/* Card de Perfil */}
                    <section className="bg-white overflow-hidden rounded-[12px] border border-[#e5e5e5]">
                        <div
                            className="bg-[#bababa] h-[220px] w-full bg-cover bg-center"
                            style={{ backgroundImage: `url(${banner})` }}
                        />
                        <div className="px-[32px] md:px-[40px] pb-[32px]">
                            <div className="flex w-full justify-between items-start">
                                <div 
                                    style={{backgroundColor: mapLetterColor[user?.usuario?.[0].toLowerCase()].bg, color: mapLetterColor[user?.usuario?.[0].toLowerCase()].text}}
                                    className="relative flex justify-center items-center mt-[-75px] size-[150px] [mask-image:url(assets/Molde.svg)] mask-contain mask-no-repeat"
                                >
                                    <span className="text-[64px] font-medium">
                                        {user?.usuario?.[0]?.toUpperCase()}
                                    </span>
                                </div>

                                <button
                                    onClick={() => setIsEditProfileOpen(true)}
                                    aria-label="Gerenciar perfil"
                                    aria-haspopup="dialog"
                                    className="mt-[16px] flex items-center gap-[8px] border border-[#e5e5e5] hover:bg-[#f9f9f9] rounded-full px-[16px] py-[8px] text-[14px] font-medium text-principal cursor-pointer transition-colors"
                                >
                                    <Settings className="size-[16px] stroke-principal" />
                                    <span>Gerenciar perfil</span>
                                </button>
                            </div>

                            <div className="mt-[16px] flex flex-col gap-[8px]">
                                <h1 className="text-[20px] font-semibold font-bricolage text-[#3C4043]">
                                    {user?.usuario}
                                </h1>
                                <p className="text-[15px] text-[#3C4043] leading-[1.5]">
                                    {user?.bio}
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* Seção de Publicações */}
                    <section className="w-full flex flex-col gap-[24px]">
                        <h2 className="text-[20px] font-semibold font-bricolage text-[#3C4043]">
                            Minhas publicações
                        </h2>

                        {filtradas.length > 0 ? (
                            <Feed list={filtradas} />
                        ) : (
                            <div className="bg-white border border-[#e5e5e5] rounded-[12px] p-[32px] md:p-[48px] flex flex-col gap-[24px]">
                                <img
                                    src={error404}
                                    alt=""
                                    aria-hidden="true"
                                    className="w-[180px] h-auto mx-auto"
                                />

                                <div className="flex flex-col gap-[8px] text-left">
                                    <h3 className="text-[18px] font-semibold font-bricolage text-[#3C4043]">
                                        Você ainda não tem publicações
                                    </h3>
                                    <p className="text-[14px] text-[#3C4043] leading-[1.5]">
                                        Compartilhe avisos, eventos, oportunidades ou conteúdos que podem interessar à comunidade.
                                    </p>
                                </div>

                                <Button
                                    variant="cta"
                                    className="w-full"
                                    onClick={() => setIsPublicacaoOpen(true)}
                                >
                                    <Plus className="size-[20px]" />
                                    <span>Criar publicação</span>
                                </Button>
                            </div>
                        )}
                    </section>
                </div>

                {/* Coluna Lateral Direita (aparece no desktop quando há publicações) */}
                {filtradas.length > 0 && (
                    <aside
                        aria-label="Criar publicação"
                        className="hidden 2xl:flex sticky top-[130px] font-poppins flex-col gap-[24px] text-[#3c4043]"
                    >
                        <div className="bg-white flex flex-col gap-[12px] border w-[290px] p-[36px] rounded-[12px] border-[#e5e5e5]">
                            <span className="font-semibold font-bricolage text-[18px]">
                                O mural também é seu
                            </span>
                            <p className="text-[14px] leading-[1.5]">
                                Compartilhe avisos, eventos, oportunidades ou conteúdos que podem interessar à comunidade.
                            </p>
                            <Button
                                variant="cta"
                                className="w-full mt-[8px]"
                                onClick={() => setIsPublicacaoOpen(true)}
                            >
                                <Plus className="size-[20px]" />
                                <span>Criar publicação</span>
                            </Button>
                        </div>
                    </aside>
                )}
            </main>

            {isPublicacaoOpen && (
                <div className="fixed inset-0 z-20 flex justify-center items-center bg-black/50 p-[16px]">
                    <PublicacaoForm
                        onClickX={() => setIsPublicacaoOpen(false)}
                        onSucess={() => {
                            setIsPublicacaoOpen(false);
                            window.location.reload();
                        }}
                        onErro={(mensagem) => setPubErro(mensagem)}
                    />
                </div>
            )}

            {pubErro && (
                <Toast
                    titulo="Erro ao criar publicação"
                    mensagem={pubErro}
                    onClose={() => setPubErro(null)}
                />
            )}

            {isEditProfileOpen && (
                <div className="fixed inset-0 z-10 bg-black/50 flex justify-center items-center">
                    <EditProfileForm
                        onClickX={() => setIsEditProfileOpen(false)}
                        onClickApagarConta={() => {
                            setIsEditProfileOpen(false);
                            setIsApagarContaOpen(true);
                        }}
                    />
                </div>
            )}

            {isApagarContaOpen && (
                <div className="fixed inset-0 z-10 bg-black/50 flex justify-center items-center">
                    <ApagarContaForm
                        onClickX={() => {
                            setIsApagarContaOpen(false);
                            setIsEditProfileOpen(true);
                        }}
                    />
                </div>
            )}
        </div>
    );
}