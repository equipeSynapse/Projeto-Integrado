import { Bell, Flag, Info, Trash, Undo2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { marcarComoLida } from "../../services/notificacoes/marcarComoLida";
import { useState } from "react";

// Notificação do autor: acima disso o texto é cortado e aparece "... mostrar mais" (cabe em 2 linhas)
const LIMITE_TEXTO = 60;

// Recebe uma data e devolve o texto curto "19 nov 2026" (usado nas notificações de denúncia).
function formatarDataCurta(data) {
    const partes = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", year: "numeric" }).formatToParts(new Date(data));
    const valor = (tipo) => partes.find((p) => p.type === tipo)?.value ?? "";
    return `${valor("day")} ${valor("month").replace(".", "")} ${valor("year")}`;
}

// Recebe uma data e devolve há quanto tempo foi: "2 min", "3 h" ou "4 d" (notificações de publicação nova).
function formatarTempoRelativo(data) {
    const minutos = Math.round((new Date() - new Date(data)) / (1000 * 60));
    if (minutos < 60) return `${minutos} min`;
    if (minutos / 60 < 24) return `${Math.round(minutos / 60)} h`;
    return `${Math.round(minutos / (60 * 24))} d`;
}

// Ícone da notificação no formato do Mural. Recebe o tipo e devolve o ícone com a cor certa:
// sino (publicação nova), bandeira roxa (resultado para quem denunciou) e "i" vermelho (publicação removida).
function Icone({ tipo }) {
    const estilos = {
        PUBLICACAO_NOVA: { fundo: "#E8E4EB", icone: <Bell aria-hidden="true" className="stroke-principal size-[24px]" /> },
        STATUS_DENUNCIA: { fundo: "#EEE9F3", icone: <Flag aria-hidden="true" className="stroke-principal size-[24px]" /> },
        PUBLICACAO_REMOVIDA: { fundo: "#FDEDEC", icone: <Info aria-hidden="true" className="stroke-erro size-[24px]" /> },
    };
    const { fundo, icone } = estilos[tipo] ?? estilos.PUBLICACAO_NOVA;

    return (
        <div
            className="[mask-image:url(assets/Molde.svg)] mask-contain mask-no-repeat size-[60px] shrink-0 flex justify-center items-center rounded-[50%]"
            style={{ backgroundColor: fundo }}
        >
            {icone}
        </div>
    );
}

/**
 * Para que serve: um cartão do modal de notificações. São três tipos:
 *   - PUBLICACAO_NOVA: "Nova publicação, venha ver!"; ao clicar abre a publicação.
 *   - STATUS_DENUNCIA (para quem denunciou): "Resultado sobre a denúncia da publicação: "título"";
 *     ao clicar abre Minhas Denúncias na aba Concluídas, onde está o motivo.
 *   - PUBLICACAO_REMOVIDA (para o autor): "Sua publicação "título" foi removida do Mural SMD
 *     devido ao seguinte motivo: ...". Só informa; não leva a outro lugar.
 *   Nas de denúncia, texto maior que LIMITE_TEXTO é cortado com "..." e "mostrar mais".
 * Recebe: data - a notificação vinda da API (obterNotificacoes); excluida - se foi marcada para
 *   excluir (mostra "Desfazer"); onAlternar(id) - lixeira e desfazer; onAbrir() - fecha o modal
 *   de notificações; onAbrirMinhasDenuncias() - abre Minhas Denúncias em Concluídas.
 * Devolve: o cartão, com a lixeira e a data.
 * Ligações: usado em NotificacoesModal.jsx, que recebe onAbrirMinhasDenuncias do Header.jsx;
 *   marca como lida pela API em services/notificacoes/marcarComoLida.js.
 */
export default function NotificacaoBlock({ data, excluida, onAlternar, onAbrir, onAbrirMinhasDenuncias }) {
    const navigate = useNavigate();
    const [lida, setLida] = useState(data.lida);
    const [textoAberto, setTextoAberto] = useState(false);

    // Notificações de denúncia mostram a data ("19 nov 2026"); as de publicação nova, o tempo ("3 h")
    const ehDenuncia = data.tipo === "STATUS_DENUNCIA" || data.tipo === "PUBLICACAO_REMOVIDA";
    const quando = ehDenuncia ? formatarDataCurta(data.gerada_em) : formatarTempoRelativo(data.gerada_em);

    // Marca a notificação como lida na tela e na API (só na primeira vez).
    function marcarLida() {
        if (lida) return;
        setLida(true);
        data.lida = true; // as abas "Lidas" e "Não lidas" do modal leem esse campo
        marcarComoLida(data.id).catch((e) => console.error(e));
    }

    if (excluida) return (
        <div className={`px-[32px] py-[16px] h-[90px] flex items-center justify-between gap-[12px] border border-[#e5e5e5]
                rounded-[8px] bg-[#F4F4F4] hover:bg-[#F4F4F4] hover:cursor-pointer`}>

            <span className="text-[16px] text-[#3C4043] font-semibold"> Notificação excluída </span>

            <div className="h-full flex items-end">
                <button className="group flex items-center gap-[12px]" onClick={() => onAlternar(data.id)}>
                    <Undo2 className="size-[20px] stroke-[#6B6B6B] group-hover:stroke-black" />
                    <span className="text-[#6B6B6B] group-hover:text-black"> Desfazer </span>
                </button>
            </div>
        </div>
    )

    const classesCartao = `px-[32px] py-[16px] w-full min-h-[90px] flex items-center gap-[12px] border border-[#e5e5e5] rounded-[8px] text-left
        ${lida ? 'bg-[#F4F4F4]' : 'bg-white'}`;

    const lixeiraEData = (
        <div className="absolute z-10 flex flex-col justify-between items-end right-[32px] top-[16px] bottom-[16px] pointer-events-none">
            <button onClick={(e) => { e.stopPropagation(); onAlternar(data.id) }} aria-label="Excluir notificação" className="relative z-10 pointer-events-auto p-[6px] -m-[6px]">
                <Trash aria-hidden="true" className="size-[16px] stroke-atencao" />
            </button>
            <span className="text-[14px] text-[#6B6B6B] font-semibold inline-block whitespace-nowrap"> {quando} </span>
        </div>
    );

    // Texto da notificação em trechos (o motivo vai em negrito)
    let trechos;
    if (data.tipo === "PUBLICACAO_REMOVIDA") {
        trechos = [
            { texto: `Sua publicação "${data.titulo_publicacao}" foi removida do Mural SMD` },
            ...(data.denuncia_resposta ? [
                { texto: " devido ao seguinte motivo: " },
                { texto: data.denuncia_resposta, destaque: true },
                { texto: "." },
            ] : [{ texto: "." }]),
        ];
    } else if (data.tipo === "STATUS_DENUNCIA") {
        trechos = [{ texto: `Resultado sobre a denúncia da publicação: "${data.titulo_publicacao}"` }];
    } else {
        trechos = [{ texto: `Nova publicação, venha ver! ${data.titulo_publicacao}` }];
    }

    // Nas notificações de denúncia, texto acima de LIMITE_TEXTO caracteres é cortado na última palavra,
    // com "..." e o "mostrar mais" logo em seguida. Se couber, aparece inteiro e sem botão.
    const textoCompleto = trechos.map((t) => t.texto).join("");
    const longo = ehDenuncia && textoCompleto.length > LIMITE_TEXTO;
    let visiveis = trechos;
    if (longo && !textoAberto) {
        const corte = textoCompleto.lastIndexOf(" ", LIMITE_TEXTO);
        let restante = corte > 0 ? corte : LIMITE_TEXTO;
        visiveis = [];
        for (const t of trechos) {
            if (restante <= 0) break;
            visiveis.push({ ...t, texto: t.texto.slice(0, restante) });
            restante -= t.texto.length;
        }
    }

    const texto = (
        <>
            {visiveis.map((t, i) => t.destaque
                ? <strong key={i} className="font-semibold">{t.texto}</strong>
                : <span key={i}>{t.texto}</span>)}
            {longo && !textoAberto && "..."}
        </>
    );

    const botaoMostrarMais = longo && (
        <button
            type="button"
            aria-expanded={textoAberto}
            onClick={(e) => { e.stopPropagation(); setTextoAberto(!textoAberto); marcarLida() }}
            className="relative z-10 ml-[8px] text-[14px] font-medium text-[#6B6B6B] hover:text-black whitespace-nowrap"
        >
            {textoAberto ? "mostrar menos" : "mostrar mais"}
        </button>
    );

    const classesTexto = `w-[360px] text-[16px] leading-[24px] text-[#3C4043] ${data.tipo === "PUBLICACAO_NOVA" ? "font-semibold line-clamp-2" : "font-medium"}`;

    // Denunciado (autor): só informa; o cartão não leva a outro lugar
    if (data.tipo === "PUBLICACAO_REMOVIDA") {
        return (
            <div className="relative">
                <div className={classesCartao}>
                    <Icone tipo={data.tipo} />
                    <p className={classesTexto}>{texto}{botaoMostrarMais}</p>
                </div>
                {lixeiraEData}
            </div>
        )
    }

    // Cartão inteiro clicável: o botão principal cobre o cartão (after:inset-0) e o "mostrar mais"
    // e a lixeira ficam por cima dele, sem botão dentro de botão
    return (
        <div className="group relative">
            <div className={`${classesCartao} group-hover:bg-[#F4F4F4]`}>
                <Icone tipo={data.tipo} />
                {/* O texto é lido pelo botão do cartão (aria-label); o "mostrar mais" fica por cima dele (z-10) */}
                <p className={classesTexto}><span aria-hidden="true">{texto}</span>{botaoMostrarMais}</p>
            </div>
            <button
                type="button"
                aria-label={textoCompleto}
                className="absolute inset-0 z-[1] rounded-[8px] cursor-pointer"
                onClick={() => {
                    marcarLida();

                    if (data.tipo === "PUBLICACAO_NOVA") {
                        onAbrir?.();
                        navigate(`/publicacao/${data.publicacao_id}`)
                    };
                    // Denunciante: o resultado e o motivo ficam em Minhas Denúncias > Concluídas
                    if (data.tipo === "STATUS_DENUNCIA") onAbrirMinhasDenuncias?.();
                }}
            />
            {lixeiraEData}
        </div>
    )
}
