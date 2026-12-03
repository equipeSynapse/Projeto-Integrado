import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import useHeader from "../../components/Header";
import Toast from "../../components/toasts/Toast";
import FiltroSituacao from "../../components/denuncias/analise/FiltroSituacao";
import CartaoPublicacaoDenunciada from "../../components/denuncias/analise/CartaoPublicacaoDenunciada";
import DetalheDenuncia from "../../components/denuncias/analise/DetalheDenuncia";
import { getDenunciasPorPublicacao } from "../../services/denuncias/obterDenunciasPorPublicacao";
import ilustracaoVazia from "../../assets/illustrations/404 error.svg";

// Fim do dia escolhido como "Data final", para incluir as denúncias feitas nesse dia
const fimDoDia = (data) => { const d = new Date(data); d.setHours(23, 59, 59, 999); return d };

/**
 * Para que serve: tela "Análise de denúncias", aberta só pelo CA (rota /denuncias, protegida pelo
 *   AdminRoute). À esquerda fica a lista de publicações denunciadas com o filtro por situação; à
 *   direita, o detalhe da selecionada, ou o aviso "Selecione uma publicação".
 * Recebe: nada por props. Usa a busca e o período do header (useHeader) para filtrar a lista.
 * Devolve: a página inteira, com o toast "Análise concluída!" depois de uma decisão.
 * Ligações: busca os dados em services/denuncias/obterDenunciasPorPublicacao.js e monta a tela com
 *   FiltroSituacao, CartaoPublicacaoDenunciada e DetalheDenuncia (components/denuncias/analise).
 */
export default function DenunciasPage() {
    // A busca é pelo título ou autor da publicação; o período filtra pela data das denúncias
    const { busca, dataInicio, dataFim, Header } = useHeader({ showSearch: true, searchPlaceholder: "Pesquisar por título ou pessoa" });

    const [grupos, setGrupos] = useState(null);
    const [erroCarregar, setErroCarregar] = useState(false);
    const [situacao, setSituacao] = useState(null);
    const [selecionadaId, setSelecionadaId] = useState(null);
    const [toastAnalise, setToastAnalise] = useState(false);

    const cartoesRef = useRef({});
    const tituloDetalheRef = useRef(null);

    // Busca a lista de novo (usada depois de uma decisão). Devolve a promessa com os dados novos.
    function carregar() {
        return getDenunciasPorPublicacao()
            .then((dados) => { setGrupos(dados); setErroCarregar(false); return dados })
            .catch(() => { setErroCarregar(true); setGrupos((atual) => atual ?? []) });
    }

    useEffect(() => {
        getDenunciasPorPublicacao()
            .then(setGrupos)
            .catch(() => { setErroCarregar(true); setGrupos([]) });
    }, []);

    const termo = busca.trim().toLowerCase().replace(/^@/, "");

    const filtrados = (grupos ?? []).filter((g) =>
        (!situacao || g.status === situacao) &&
        (!termo || g.titulo?.toLowerCase().includes(termo) || g.autor?.toLowerCase().includes(termo)) &&
        ((!dataInicio && !dataFim) || g.denuncias.some((d) =>
            (!dataInicio || new Date(dataInicio) <= new Date(d.criada_em)) &&
            (!dataFim || fimDoDia(dataFim) >= new Date(d.criada_em))))
    );

    // Cada cartão é um registro de análise (chave); o número (#001) é a posição dele na lista completa, sem filtros
    const numeroDe = (chave) => (grupos ?? []).findIndex((g) => g.chave === chave) + 1;
    const selecionada = (grupos ?? []).find((g) => g.chave === selecionadaId);

    // Recebe a chave de um cartão: mostra o detalhe dele e leva o foco para o título do detalhe.
    function selecionar(id) {
        setSelecionadaId(id);
        requestAnimationFrame(() => tituloDetalheRef.current?.focus());
    }

    // Botão "‹" do detalhe: tira a seleção e devolve o foco para o cartão que estava aberto.
    function voltarParaLista() {
        const id = selecionadaId;
        setSelecionadaId(null);
        requestAnimationFrame(() => cartoesRef.current[id]?.focus());
    }

    // Chamada pelo ParecerAnalise depois que a decisão foi gravada: recarrega a lista, continua
    // mostrando o mesmo cartão (agora como acolhida ou rejeitada) e abre o toast.
    async function aoDecidir() {
        const publicacaoDecidida = selecionada?.publicacao_id;
        const dados = await carregar();
        // O registro pendente vira o registro da decisão (chave nova): continua mostrando ele
        const decidido = (dados ?? [])
            .filter((g) => g.publicacao_id === publicacaoDecidida && g.status !== "PENDENTE")
            .sort((a, b) => new Date(b.analisada_em) - new Date(a.analisada_em))[0];
        if (decidido) setSelecionadaId(decidido.chave);
        setToastAnalise(true);
        requestAnimationFrame(() => tituloDetalheRef.current?.focus());
    }

    const semDenuncias = grupos !== null && grupos.length === 0 && !erroCarregar;

    return (
        <div className="min-h-screen bg-[#F7F4EF]">
            {Header}

            <main id="conteudo" tabIndex={-1} className="flex justify-center gap-[32px] px-[24px] pt-[114px] pb-[48px] mx-auto items-start outline-none font-poppins">
                <h1 className="sr-only"> Análise de denúncias </h1>

                {semDenuncias ? (
                    <div className="flex flex-col items-center gap-[24px] pt-[200px]">
                        <img src={ilustracaoVazia} alt="" className="size-[220px]" />
                        <p className="w-[318px] text-center text-[24px] leading-[36px] font-medium text-[#6b6b6b]"> Nenhuma denúncia encontrada </p>
                    </div>
                ) : (
                    <>
                        <section aria-labelledby="titulo-publicacoes-denunciadas"
                            className="w-[564px] shrink-0 bg-white rounded-[12px] border border-[#e5e5e5] sticky top-[114px] max-h-[calc(100vh-146px)] flex flex-col">
                            <div className="px-[24px] pt-[25px] pb-[24px] border-b border-[#e5e5e5] flex flex-col gap-[12px]">
                                <h2 id="titulo-publicacoes-denunciadas" className="font-poppins font-medium text-[24px] leading-[29px] text-[#3c4043]"> Publicações denunciadas </h2>
                                <p className="text-[14px] leading-[21px] text-[#6b6b6b]"> As denúncias são agrupadas por publicação. </p>
                            </div>

                            <div className="p-[24px] flex flex-col gap-[24px] min-h-0">
                                <FiltroSituacao valor={situacao} onChange={setSituacao} />

                                {grupos === null && <p className="text-[14px] text-[#6b6b6b]"> Carregando denúncias... </p>}
                                {erroCarregar && <p role="alert" className="text-[14px] text-erro"> Não foi possível carregar as denúncias. Recarregue a página. </p>}
                                {grupos !== null && filtrados.length === 0 && !erroCarregar &&
                                    <p role="status" className="text-[14px] text-[#6b6b6b]"> Nenhuma publicação denunciada com esses filtros. </p>}

                                {filtrados.length > 0 && (
                                    <ul aria-label="Publicações denunciadas" className="flex flex-col gap-[24px] overflow-y-auto -m-[4px] p-[4px]">
                                        {filtrados.map((g) => (
                                            <li key={g.chave}>
                                                <CartaoPublicacaoDenunciada
                                                    ref={(el) => (cartoesRef.current[g.chave] = el)}
                                                    grupo={g}
                                                    selecionado={g.chave === selecionadaId}
                                                    onSelecionar={() => selecionar(g.chave)}
                                                />
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        </section>

                        <section aria-label="Detalhes da publicação denunciada"
                            className={`w-[825px] shrink-0 bg-white rounded-[12px] border border-[#e5e5e5] ${selecionada ? "" : "self-stretch min-h-[480px] flex items-center justify-center"}`}>
                            {selecionada ? (
                                <DetalheDenuncia
                                    ref={tituloDetalheRef}
                                    grupo={selecionada}
                                    numero={numeroDe(selecionada.chave)}
                                    onVoltar={voltarParaLista}
                                    onDecidido={aoDecidir}
                                />
                            ) : (
                                <div className="flex flex-col items-center gap-[24px] text-center px-[24px]">
                                    <div aria-hidden="true" className="size-[80px] rounded-full bg-principal flex items-center justify-center">
                                        <Search className="size-[40px] stroke-white" />
                                    </div>
                                    <div className="flex flex-col gap-[16px] items-center">
                                        <p className="text-[16px] leading-[24px] font-medium text-[#1f1f1f]"> Selecione uma publicação </p>
                                        <p className="w-[390px] text-[14px] leading-[24px] text-[#6b6b6b]">
                                            Escolha uma publicação denunciada na lista ao lado para visualizar os detalhes, consultar os motivos apresentados e realizar a análise.
                                        </p>
                                    </div>
                                </div>
                            )}
                        </section>
                    </>
                )}
            </main>

            {toastAnalise && (
                <Toast
                    comIcone
                    fechavel
                    titulo="Análise concluída!"
                    mensagem="A decisão foi registrada e os usuários envolvidos foram notificados sobre o resultado da análise."
                    onClose={() => setToastAnalise(false)}
                />
            )}
        </div>
    );
}
