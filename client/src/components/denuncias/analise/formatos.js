/**
 * Para que serve: textos, cores e formatos de data usados pela tela de análise de denúncias.
 * Recebe/Devolve: cada função recebe um valor (data ou número) e devolve o texto pronto para a tela.
 * Ligações: usado por todos os componentes de components/denuncias/analise.
 */
// Situações de uma publicação denunciada (cores do protótipo, com o texto um pouco mais escuro
// no verde e no vermelho para ficar legível: contraste mínimo de 4,5:1)
export const SITUACOES = {
    PENDENTE: { rotulo: "Pendente de análise", resultado: "Pendente", cor: "#3C4043", fundo: "#F0F0F0" },
    APROVADA: { rotulo: "Denúncia acolhida", resultado: "Acolhida", cor: "#08802D", fundo: "#ECF8F0" },
    REJEITADA: { rotulo: "Denúncia rejeitada", resultado: "Rejeitada", cor: "#C5221F", fundo: "#FEF0EF" },
};

const formatoData = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
const formatoHora = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" });

// 21/11/2026
export const formatarData = (data) => data ? formatoData.format(new Date(data)) : "-";

// 21/11/2026 às 09:00
export const formatarDataHora = (data) => data ? `${formatoData.format(new Date(data))} às ${formatoHora.format(new Date(data))}` : "-";

// 1 -> "#001"
export const numeroNaLista = (n) => `#${String(n).padStart(3, "0")}`;

// 3 -> "3 denúncias", 1 -> "1 denúncia"
export const qtdDenuncias = (n) => `${n} ${n === 1 ? "denúncia" : "denúncias"}`;
