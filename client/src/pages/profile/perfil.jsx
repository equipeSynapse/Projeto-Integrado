import { useEffect, useState } from "react";
import { LogOut, Pencil, Settings, TableConfig, User } from "lucide-react";
import useHeader from "../../components/Header";
import isUserLoggedIn from "../../utils/auth";
import { EditProfileForm } from "../../components/EditProfileForm";
import ApagarContaForm from "../../components/ApagarContaForm";
import { getPublicacoes } from "../../services/publicacoes";
import Feed from "../../components/publicacoes/Feed";
import PublicacaoForm from "../../components/publicacoes/PublicacaoForm/PubCreationForm";
import { OVERLAY_SCREEN, OVERLAY_SHEET } from "../../utils/overlayClasses";

export default function PerfilPage() {
    const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
    const [isApagarContaOpen, setIsApagarContaOpen] = useState(false);
    const [isPublicacaoOpen, setIsPublicacaoOpen] = useState(false);

    const { busca, dataInicio, dataFim, Header} = useHeader({
        showSearch: true,
        onClickCriarPublicacao: () => setIsPublicacaoOpen(true),
    })

    const [publicacoes, setPublicacoes] = useState([]);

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
            p.nome_usuario === isUserLoggedIn().usuario &&
            (p.titulo.toLowerCase().includes(busca.toLowerCase())) &&
            (!dataInicio || new Date(dataInicio) <= new Date(p.criado_em)) &&
            (!dataFim || new Date(dataFim) >= new Date(p.criado_em))
    )


    return (
        <div className="min-h-screen bg-white">
            {Header}

            <main id="conteudo" tabIndex={-1} className="relative flex w-full max-w-full justify-center gap-[48px] px-4 sm:px-6 lg:px-[60px] pt-[148px] pb-[112px] lg:pt-[130px] lg:pb-[130px] mx-auto font-poppins outline-none">
                <section className="w-full max-w-[778px] min-w-0 flex flex-col gap-[32px]">
                    <section className="rounded-[10px] border border-[#e5e5e5] overflow-hidden">
                        <div className="bg-[#bababa] h-[160px] md:h-[260px] w-full" />
                        <div className="px-4 sm:px-6 md:px-[40px]">
                            <div className="flex w-full justify-between">
                                <div className="relative flex justify-center items-center top-[-64px] md:top-[-100px] bg-[#22D3EE] size-[120px] md:size-[190px] rounded-[50%]">
                                    <span className="text-[56px] md:text-[90px] font-medium text-[#073061]"> {isUserLoggedIn().usuario[0].toUpperCase()}</span>
                                </div>
                                <button onClick={() => setIsEditProfileOpen(true)} aria-label="Gerenciar perfil" aria-haspopup="dialog" className="relative top-[-32px] md:top-[-50px]">
                                    <Settings className="size-[24px] stroke-[#3c4043]" />
                                </button>
                            </div>
                            <div className="relative top-[-40px] md:top-[-60px] flex flex-col gap-[12px]">
                                <h1 className="text-[20px] font-bold"> {isUserLoggedIn().usuario} </h1>
                                <p className="text-[16px] text-[#434343]"> {isUserLoggedIn().bio} </p>
                            </div>
                        </div>
                    </section>

                    <section className="w-full max-w-[778px] min-w-0 flex flex-col gap-[24px]">
                        <h2 className="text-[20px] font-semibold font-poppins"> Minhas Publicações </h2>
                        <Feed list={filtradas}/>
                    </section>
                </section>
            </main>

            {
                isEditProfileOpen && <div className={OVERLAY_SCREEN}>
                    <EditProfileForm
                        onClickX={() => setIsEditProfileOpen(false)}
                        onClickApagarConta={() => { setIsEditProfileOpen(false), setIsApagarContaOpen(true) }}
                    />
                </div>
            }

            {
                isApagarContaOpen && <div className={OVERLAY_SHEET}>
                    <ApagarContaForm onClickX={() => { setIsApagarContaOpen(false), setIsEditProfileOpen(true) }} />
                </div>
            }

            {isPublicacaoOpen && (
                <div className={OVERLAY_SCREEN}>
                    <PublicacaoForm
                        onClickX={() => setIsPublicacaoOpen(false)}
                        onSucess={() => { setIsPublicacaoOpen(false); window.location.reload() }}
                    />
                </div>
            )}
        </div >
    );
}