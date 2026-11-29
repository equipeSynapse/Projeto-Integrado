import Button from "./Button";
import { Bell, Calendar, Flag, Home, LogOut, Megaphone, Plus, User, X } from "lucide-react";
import { useEffect, useState } from "react";
import isUserLoggedIn from "../utils/auth";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { InputSearch } from "./publicacoes/InputSearch";
import useDateRangePicker from "./DateRangePicker";
import NotificacoesModal from "./notificacoes/NotificacoesModal";
import MinhasDenuncias from "./denuncias/MinhasDenuncias";
import { getNotificacoes } from "../services/notificacoes/obterNotificacoes";
import mascararData from "../utils/mascararData";
import validarData from "../utils/validarData";
import { OVERLAY_SCREEN, OVERLAY_SHEET, SHEET_HANDLE } from "../utils/overlayClasses";

export default function useHeader({ className, showSearch, children, onClickEntre, onClickCadastro, onClickCriarPublicacao }) {
    const navigate = useNavigate();
    const location = useLocation();

    const [isNotificacoesOpen, setIsNotificacoesOpen] = useState(false)
    const [notificacoes, setNotificacoes] = useState([])

    const [busca, setBusca] = useState("");
    const [isCalendarOpen, setIsCalendarOpen] = useState(false);
    const [filtroInicio, setFiltroInicio] = useState(null);
    const [filtroFim, setFiltroFim] = useState(null);
    const [dataInicioTexto, setDataInicioTexto] = useState("");
    const [dataFimTexto, setDataFimTexto] = useState("");
    const { dataInicio, setDataInicio, dataFim, setDataFim, ComponenteDate } = useDateRangePicker({
        onClickX: () => { setIsCalendarOpen(false) },
        onAplicar: (inicio, fim) => {
            setFiltroInicio(inicio);
            setFiltroFim(fim);
            setDataInicioTexto("");
            setDataFimTexto("");
            setIsCalendarOpen(false);
        },
        onLimpar: () => {
            setFiltroInicio(null);
            setFiltroFim(null);
            setDataInicioTexto("");
            setDataFimTexto("");
            setIsCalendarOpen(false);
        },
    });
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
    const [isMinhasDenunciasOpen, setIsMinhasDenunciasOpen] = useState(false);

    const formatarDataExibida = (data) =>
        data
            ? new Intl.DateTimeFormat("pt-BR", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
            }).format(data)
            : "";

    const temFiltroPeriodo = Boolean(filtroInicio || filtroFim);

    function abrirCalendario() {
        setDataInicio(filtroInicio);
        setDataFim(filtroFim);
        setIsCalendarOpen(true);
    }

    function limparFiltroPeriodo() {
        setDataInicio(null);
        setDataFim(null);
        setFiltroInicio(null);
        setFiltroFim(null);
        setDataInicioTexto("");
        setDataFimTexto("");
    }

    useEffect(() => {
        if (isUserLoggedIn()) {
            getNotificacoes().then(setNotificacoes).catch(e => console.error("Erro ao buscar as notificações:", e))
        }
    }, []);

    return {
        busca,
        dataInicio: filtroInicio,
        dataFim: filtroFim,
        Header: (
            <header aria-label="Cabeçalho do site" className={`fixed top-0 z-50 flex w-full max-w-full flex-col bg-white border-b border-[#e5e5e5] px-3 py-3 lg:h-auto lg:min-h-[82px] lg:justify-center lg:px-30 lg:py-0 font-poppins text-[14px] overflow-x-clip ${className}`}>
                <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:left-[16px] focus:top-[16px] focus:z-50 focus:bg-white focus:px-[16px] focus:py-[8px] focus:rounded-[8px] focus:shadow-lg focus:outline-2">
                    Pular para o conteúdo
                </a>
                <div className="flex w-full min-w-0 items-center gap-2 lg:h-full lg:items-stretch lg:gap-6">
                    <div className="relative flex flex-1 min-w-0 items-center gap-2 lg:gap-6">
                        <img src="/logo.svg" className="size-[36px] lg:size-[40px] shrink-0" alt="" />
                        {children}
                        {showSearch &&
                            <div className="relative flex flex-1 min-w-0 items-center gap-2 lg:gap-6">
                                <InputSearch value={busca} onClickX={() => setBusca("")} onChange={(e) => { setBusca(e.target.value) }} />

                                {/* Mobile: só o botão do calendário */}
                                <button
                                    type="button"
                                    onClick={abrirCalendario}
                                    aria-label="Abrir calendário de período"
                                    aria-expanded={isCalendarOpen}
                                    className="flex size-[40px] shrink-0 items-center justify-center rounded-full border border-[#e5e5e5] lg:hidden"
                                >
                                    <Calendar className="size-[18px] stroke-principal" />
                                </button>

                                {/* Desktop: campo completo de período */}
                                <div className="hidden lg:flex h-[48px] shrink-0 items-center gap-2 rounded-[24px] border border-[#e5e5e5] bg-white px-[16px]">
                                    <span className="text-principal font-medium whitespace-nowrap">
                                        Período:
                                    </span>
                                    <input
                                        className="w-[90px] bg-transparent p-[4px] text-[14px] text-principal placeholder:text-[#909090] outline-none"
                                        placeholder="Data inicial"
                                        value={
                                            dataInicioTexto !== ""
                                                ? dataInicioTexto
                                                : formatarDataExibida(filtroInicio)
                                        }
                                        onChange={(e) => {
                                            const dataFormatada = mascararData(e.target.value);
                                            setDataInicioTexto(dataFormatada);

                                            if (dataFormatada === "") {
                                                setDataInicio(null);
                                                setFiltroInicio(null);
                                                return;
                                            }

                                            const dataValidada = validarData(dataFormatada);
                                            if (dataValidada) {
                                                setDataInicio(dataValidada);
                                                setFiltroInicio(dataValidada);
                                            }
                                        }}
                                        onBlur={() => setDataInicioTexto("")}
                                    />
                                    <span className="text-principal">-</span>
                                    <input
                                        className="w-[90px] bg-transparent p-[4px] text-[14px] text-principal placeholder:text-[#909090] outline-none"
                                        placeholder="Data final"
                                        value={
                                            dataFimTexto !== ""
                                                ? dataFimTexto
                                                : formatarDataExibida(filtroFim)
                                        }
                                        onChange={(e) => {
                                            const dataFormatada = mascararData(e.target.value);
                                            setDataFimTexto(dataFormatada);

                                            if (dataFormatada === "") {
                                                setDataFim(null);
                                                setFiltroFim(null);
                                                return;
                                            }

                                            const dataValidada = validarData(dataFormatada);
                                            if (dataValidada) {
                                                setDataFim(dataValidada);
                                                setFiltroFim(dataValidada);
                                            }
                                        }}
                                        onBlur={() => setDataFimTexto("")}
                                    />
                                    {temFiltroPeriodo && (
                                        <button
                                            type="button"
                                            aria-label="Limpar filtro de período"
                                            onClick={limparFiltroPeriodo}
                                            className="flex items-center justify-center"
                                        >
                                            <X className="size-[16px] stroke-principal" />
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        onClick={abrirCalendario}
                                        aria-label="Abrir calendário de período"
                                        aria-expanded={isCalendarOpen}
                                    >
                                        <Calendar className="size-[18px] stroke-principal" />
                                    </button>
                                </div>
                            </div>
                        }
                    </div>

                {isUserLoggedIn() ?

                    <div className="flex shrink-0 items-center gap-0 lg:gap-[72px] lg:self-stretch">
                        <nav className="hidden lg:flex lg:self-stretch items-stretch gap-12">
                            <Link
                                to="/"
                                aria-current={location.pathname === '/' ? 'page' : undefined}
                                className={`group relative flex items-center gap-[12px] ${location.pathname === '/' ? 'text-[#39194F]' : 'text-[#6B6B6B]'}`}
                            >
                                <Home className={`size-[20px] ${location.pathname === '/' ? 'stroke-[#39194F]' : 'stroke-[#6B6B6B] group-hover:stroke-black'}`} />
                                <span className={`${location.pathname === '/' ? 'font-semibold text-[#39194F]' : 'font-medium text-[#6B6B6B] group-hover:text-black'}`}> Início </span>
                            </Link>
                            {isUserLoggedIn().email === "casmd@virtual.ufc.br" &&
                            <Link
                                to="/denuncias"
                                aria-current={location.pathname === '/denuncias' ? 'page' : undefined}
                                className={`group relative flex items-center gap-[12px] ${location.pathname === '/denuncias' ? 'text-[#39194F]' : 'text-[#6B6B6B]'}`}
                            >
                                <Flag className={`size-[20px] ${location.pathname === '/denuncias' ? 'stroke-[#39194F]' : 'stroke-[#6B6B6B] group-hover:stroke-black'}`} />
                                <span className={`${location.pathname === '/denuncias' ? 'font-semibold text-[#39194F]' : 'font-medium text-[#6B6B6B] group-hover:text-black'}`}> Denúncias </span>
                            </Link>}
                        </nav>
                        <div className="relative hidden lg:block">
                            <div className="flex items-center gap-[20px]">
                                <div className="relative">
                                    <button aria-label="Notificações" aria-haspopup="dialog" className="group flex items-center border p-[8px] rounded-[50px] border-[#e5e5e5] gap-[12px] hover:border-black" onClick={() => setIsNotificacoesOpen(true)}>
                                        <Bell className="size-[14px] stroke-[#909090] group-hover:stroke-black" />
                                    </button>
                                    {notificacoes.filter((n) => !n.lida).length > 0 && <div className="absolute size-[20px] text-[10px] text-white top-[-4px] right-[-2px] p-[4px] flex items-center justify-center rounded-[12px] bg-principal">
                                        {notificacoes.filter((n) => !n.lida).length}
                                    </div>}
                                </div>
                                <div className="h-[36px] border border-[#e5e5e5]" />

                                <button
                                    aria-label={`Menu da conta de ${isUserLoggedIn().usuario}`}
                                    aria-expanded={isUserMenuOpen}
                                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                                    className="flex justify-center items-center bg-destaque size-[50px] rounded-[50px] [mask-image:url(assets/Molde.svg)] mask-contain mask-no-repeat">
                                    <span aria-hidden="true" className="text-[20px] font-medium text-[#073061]"> {isUserLoggedIn().usuario[0].toUpperCase()} </span>
                                </button>
                            </div>


                            {isUserMenuOpen &&
                                <div className="hidden lg:flex absolute flex-col items-start top-[80px] right-0 bg-white w-[230px] rounded-[8px] shadow-lg shadow-black/20">
                                    <Link
                                        to="/perfil"
                                        onClick={() => navigate("/perfil")}
                                        className="p-[16px] w-full text-left flex items-center gap-[12px] hover:bg-[rgba(60,64,67,0.06)]"
                                    >
                                        <User className="stroke-[#6B6B6B] size-[16px]" />
                                        <span className="text-[#6B6B6B]"> Minha Conta </span>
                                    </Link>

                                    <div className="w-full flex justify-center"> <hr aria-hidden="true" className="border border-[#e5e5e5] w-[84%]" /> </div>

                                    <button
                                        onClick={() => setIsMinhasDenunciasOpen(true)}
                                        className="p-[16px] w-full text-left flex items-center gap-[12px] hover:bg-[rgba(60,64,67,0.06)]"
                                    >
                                        <Megaphone className="stroke-[#6B6B6B] size-[16px]" />
                                        <span className="text-[#6B6B6B]"> Minhas Denúncias </span> </button>

                                    <div className="w-full flex justify-center"> <hr aria-hidden="true" className="border border-[#e5e5e5] w-[84%]" /> </div>

                                    <button
                                        onClick={() => { localStorage.removeItem("token"), window.location.reload() }}
                                        className="p-[16px] w-full text-left flex items-center gap-[12px] hover:bg-[rgba(60,64,67,0.06)]"
                                    >
                                        <LogOut className="stroke-[#ea4335] size-[16px]" />
                                        <span className="text-[#ea4335]"> Sair </span>
                                    </button>
                                </div>}
                        </div>
                    </div>
                    :
                    <div className="flex shrink-0 items-center gap-1 lg:gap-[24px]">
                        <Button variant="text" className="hidden lg:flex" onClick={onClickEntre}> Entrar </Button>
                        <Button variant="cta" className="!px-3 !py-2 text-[12px] lg:!px-[24px] lg:!py-[12px] lg:text-[14px]" onClick={onClickCadastro}>
                            Cadastre-se
                        </Button>
                    </div>}
                </div>

                {showSearch && temFiltroPeriodo && (
                    <div className="mt-2 flex lg:hidden">
                        <div className="inline-flex max-w-full items-center gap-2 rounded-full bg-[#F0E7F6] px-4 py-2 text-principal">
                            <span className="truncate text-[13px] font-medium">
                                Período:{" "}
                                {formatarDataExibida(filtroInicio) || "…"}
                                {" - "}
                                {formatarDataExibida(filtroFim) || "…"}
                            </span>
                            <button
                                type="button"
                                aria-label="Limpar filtro de período"
                                onClick={limparFiltroPeriodo}
                                className="flex shrink-0 items-center justify-center"
                            >
                                <X className="size-[16px] stroke-principal" />
                            </button>
                        </div>
                    </div>
                )}

                {isUserLoggedIn() && (
                <>
                <nav
                    aria-label="Navegação principal"
                    className="fixed bottom-0 left-0 right-0 z-[80] flex items-center justify-around border-t border-[#e5e5e5] bg-white px-4 py-3 lg:hidden"
                >
                    <Link
                        to="/"
                        aria-current={location.pathname === "/" ? "page" : undefined}
                        className={`relative flex flex-col items-center gap-1 py-1 ${
                            location.pathname === "/" ? "text-[#39194F]" : "text-[#6B6B6B]"
                        }`}
                    >
                        <Home className="size-6" />
                    </Link>

                    <button
                        type="button"
                        aria-label="Notificações"
                        aria-haspopup="dialog"
                        onClick={() => setIsNotificacoesOpen(true)}
                        className="relative flex flex-col items-center gap-1 py-1 text-[#6B6B6B]"
                    >
                        <Bell className="size-6" />
                        {notificacoes.filter((n) => !n.lida).length > 0 && (
                            <span className="absolute -top-1 right-0 flex size-[18px] items-center justify-center rounded-full bg-principal text-[10px] text-white">
                                {notificacoes.filter((n) => !n.lida).length}
                            </span>
                        )}
                    </button>

                    <button
                        type="button"
                        onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                        aria-label={`Menu da conta de ${isUserLoggedIn().usuario}`}
                        aria-expanded={isUserMenuOpen}
                        className={`relative flex justify-center py-1 ${
                            location.pathname === "/perfil" ? "text-[#39194F]" : ""
                        }`}
                    >
                        <span className="flex size-[46px] items-center justify-center rounded-full bg-destaque [mask-image:url(assets/Molde.svg)] mask-contain mask-no-repeat">
                            <span aria-hidden="true" className="text-[20px] font-medium text-[#073061]">
                                {isUserLoggedIn().usuario[0].toUpperCase()}
                            </span>
                        </span>
                    </button>
                </nav>

                <button
                    type="button"
                    onClick={onClickCriarPublicacao}
                    aria-label="Criar publicação"
                    className="fixed bottom-[88px] right-4 z-[90] flex size-[56px] items-center justify-center rounded-full bg-principal text-white shadow-lg lg:hidden"
                >
                    <Plus className="size-7" strokeWidth={2.5} />
                </button>
                </>
            )}

                {isUserLoggedIn() && isUserMenuOpen && (
                    <div
                        className={`${OVERLAY_SHEET} lg:hidden`}
                        onClick={() => setIsUserMenuOpen(false)}
                    >
                        <div
                            role="dialog"
                            aria-label="Menu da conta"
                            className="w-full rounded-t-2xl bg-white shadow-lg"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className={SHEET_HANDLE} aria-hidden="true" />
                            <Link
                                to="/perfil"
                                onClick={() => setIsUserMenuOpen(false)}
                                className="flex items-center gap-3 p-4 text-[#6B6B6B]"
                            >
                                <User className="size-4" />
                                Minha Conta
                            </Link>

                            <div className="mx-auto w-[84%] border-t border-[#e5e5e5]" />

                            <button
                                type="button"
                                onClick={() => {
                                    setIsUserMenuOpen(false);
                                    setIsMinhasDenunciasOpen(true);
                                }}
                                className="flex w-full items-center gap-3 p-4 text-left text-[#6B6B6B]"
                            >
                                <Megaphone className="size-4" />
                                Minhas Denúncias
                            </button>

                            <div className="mx-auto w-[84%] border-t border-[#e5e5e5]" />

                            <button
                                type="button"
                                onClick={() => {
                                    localStorage.removeItem("token");
                                    window.location.reload();
                                }}
                                className="flex w-full items-center gap-3 p-4 text-left text-[#ea4335]"
                            >
                                <LogOut className="size-4" />
                                Sair
                            </button>
                        </div>
                    </div>
                )}

                {isCalendarOpen && (
                    <div
                        className={OVERLAY_SHEET}
                        onClick={() => setIsCalendarOpen(false)}
                    >
                        <div className="w-full lg:w-auto" onClick={(e) => e.stopPropagation()}>
                            {ComponenteDate}
                        </div>
                    </div>
                )}

                {isNotificacoesOpen &&
                    <div className={`${OVERLAY_SCREEN} lg:justify-end`}>
                        <NotificacoesModal onClose={() => setIsNotificacoesOpen(false)} />
                    </div>
                }

                {isMinhasDenunciasOpen &&
                    <div className={`${OVERLAY_SCREEN} lg:justify-end`}>
                        <MinhasDenuncias onClose={() => setIsMinhasDenunciasOpen(false)} />
                    </div>
                }

            </header>
        )
    }
}
