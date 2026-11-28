import { useEffect, useLayoutEffect, useRef } from "react";

// Modais abertos no momento, do mais antigo para o mais recente. Só o do topo responde ao Esc.
const pilhaDeModais = [];

// Deixa "inerte" (fora do alcance do Tab e do leitor de tela) tudo o que não é o modal: sobe do
// modal até o <body> e marca os irmãos de cada nível. Recebe o elemento do modal e devolve a função
// que desfaz o bloqueio (chamada quando o modal fecha).
function isolarModal(modal) {
    const alterados = [];
    let atual = modal;

    while (atual && atual.parentElement && atual !== document.body) {
        for (const irmao of atual.parentElement.children) {
            if (irmao !== atual && !irmao.inert && irmao.tagName !== "SCRIPT" && irmao.tagName !== "STYLE") {
                irmao.inert = true;
                alterados.push(irmao);
            }
        }
        atual = atual.parentElement;
    }

    return () => alterados.forEach((el) => { el.inert = false; });
}

// Recebe o elemento do modal e garante que o leitor de tela o anuncie como diálogo, usando o
// primeiro título (h1, h2 ou h3) dele como nome, quando o modal ainda não tem nome.
function anunciarComoDialogo(modal) {
    if (!modal.getAttribute("role")) modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");

    if (!modal.getAttribute("aria-label") && !modal.getAttribute("aria-labelledby")) {
        const titulo = modal.querySelector("h1, h2, h3");
        if (titulo) {
            if (!titulo.id) titulo.id = `titulo-modal-${Math.random().toString(36).slice(2, 8)}`;
            modal.setAttribute("aria-labelledby", titulo.id);
        }
    }
}

/**
 * Para que serve: hook usado por todos os modais do site. Enquanto o modal está aberto:
 *   - dá o foco a ele e o anuncia como diálogo;
 *   - bloqueia o resto da página (Tab e leitor de tela ficam dentro do modal);
 *   - fecha com Esc, mas só o modal de cima, quando há um sobre o outro;
 *   - ao fechar, libera a página e devolve o foco ao elemento que abriu o modal.
 * Recebe: modalRef - ref do elemento do modal (com tabIndex={-1}); closeFunc() - função que fecha.
 * Devolve: nada (só cuida do comportamento).
 * Ligações: importado como "closeModal" em LoginForm, CadastroForm, EditProfileForm,
 *   NotificacoesModal, MinhasDenuncias, PubCreationForm, PubEditForm, ExcluirPubModal e
 *   DenunciarPubModal. O calendário do header não usa este hook: o Esc dele fica no Header.jsx.
 */
export default function useModal(modalRef, closeFunc) {
    // Guarda sempre a versão mais recente da função de fechar, sem refazer o efeito a cada
    // renderização do componente pai (refazer o efeito tirava o foco do campo em edição).
    const fecharRef = useRef(closeFunc);
    useLayoutEffect(() => { fecharRef.current = closeFunc; });

    useEffect(() => {
        const modal = modalRef?.current;
        const previouslyFocusedElement = document.activeElement;
        let desfazerIsolamento = () => {};

        if (modal) {
            anunciarComoDialogo(modal);
            desfazerIsolamento = isolarModal(modal);
            modal.focus();
        }

        const id = {};
        pilhaDeModais.push(id);
        const estaNoTopo = () => pilhaDeModais[pilhaDeModais.length - 1] === id;

        const handleKeyDown = (e) => {
            // Só o modal de cima responde: Esc num calendário dentro de um modal fecha só o calendário
            if (!estaNoTopo()) return;

            if (e.key === "Escape") {
                fecharRef.current?.();
                return;
            }

            // Tab e Shift+Tab ficam dando a volta dentro do modal
            const atual = modalRef?.current;
            if (e.key === "Tab" && atual) {
                const focaveis = [...atual.querySelectorAll(
                    'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
                )].filter((el) => el.getClientRects().length > 0);

                if (focaveis.length === 0) {
                    e.preventDefault();
                    return;
                }

                const primeiro = focaveis[0];
                const ultimo = focaveis[focaveis.length - 1];

                if (e.shiftKey && (document.activeElement === primeiro || document.activeElement === atual)) {
                    e.preventDefault();
                    ultimo.focus();
                } else if (!e.shiftKey && (document.activeElement === ultimo || !atual.contains(document.activeElement))) {
                    e.preventDefault();
                    primeiro.focus();
                }
            }
        };

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
            pilhaDeModais.splice(pilhaDeModais.indexOf(id), 1);
            desfazerIsolamento();
            if (previouslyFocusedElement && previouslyFocusedElement.isConnected) {
                previouslyFocusedElement.focus();
            }
        };
    }, [modalRef]);
}

export { useModal };
