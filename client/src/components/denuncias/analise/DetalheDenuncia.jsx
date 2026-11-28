import { ChevronLeft } from "lucide-react";
import { forwardRef } from "react";
import { PubliCard } from "../../publicacoes/PubliCard";
import EtiquetaSituacao from "./EtiquetaSituacao";
import DenunciasRelacionadas from "./DenunciasRelacionadas";
import ParecerAnalise from "./ParecerAnalise";
import ResultadoAnalise from "./ResultadoAnalise";
import { numeroNaLista, qtdDenuncias } from "./formatos";

// Bloco "Publicação denunciada": mostra a publicação inteira, só para leitura (sem menu, sem
// copiar link e sem contar visualização). Recebe a publicação vinda da API e reusa o PubliCard do feed.
function PublicacaoDenunciada({ publicacao }) {
    return (
        <section aria-labelledby="titulo-publicacao-denunciada" className="flex flex-col gap-[14px]">
            <h3 id="titulo-publicacao-denunciada" className="text-[18px] leading-[24px] font-medium text-[#3c4043]"> Publicação denunciada </h3>
            <PubliCard
                variant="completo"
                somenteLeitura
                id={publicacao.id}
                autor={publicacao.autor}
                criadoEm={publicacao.criado_em}
                imagem={publicacao.imagem}
                categoria={publicacao.categoria}
                titulo={publicacao.titulo}
                descricao={publicacao.descricao}
                link={publicacao.link}
                email={publicacao.email}
                telefone={publicacao.telefone}
                anexo={publicacao.anexo}
                qtdVisualizacoes={publicacao.qtd_visualizacoes}
                expiracao={publicacao.expiracao}
            />
        </section>
    );
}

const Divisor = () => <hr aria-hidden="true" className="border-[#e5e5e5]" />;

/**
 * Para que serve: o painel da direita com a publicação selecionada.
 *   - Pendente: publicação, denúncias relacionadas e o parecer.
 *   - Acolhida: aviso de remoção, informações e motivo.
 *   - Rejeitada: aviso de que foi mantida, informações, motivo e a publicação.
 * Recebe: grupo - item da lista da API; numero - posição na lista ("Publicação #001");
 *   onVoltar() - botão "‹"; onDecidido(decisao) - repassada ao ParecerAnalise;
 *   tituloRef - a página usa para pôr o foco no título ao abrir o detalhe.
 * Devolve: o cabeçalho (voltar, título e situação) e o conteúdo da situação.
 * Ligações: usado em pages/denuncias/denuncias.jsx; usa PubliCard, DenunciasRelacionadas,
 *   ParecerAnalise, ResultadoAnalise e EtiquetaSituacao.
 */
const DetalheDenuncia = forwardRef(function DetalheDenuncia({ grupo, numero, onVoltar, onDecidido }, tituloRef) {
    const pendente = grupo.status === "PENDENTE";

    return (
        <div className="flex flex-col">
            <div className="flex justify-between items-center gap-[12px] px-[24px] py-[20px] border-b border-[#e5e5e5]">
                <div className="flex items-center gap-[8px] text-principal">
                    <button type="button" onClick={onVoltar} aria-label="Voltar para a lista de publicações denunciadas"
                        className="p-[6px] -m-[6px] rounded-full hover:bg-[rgba(60,64,67,0.06)]">
                        <ChevronLeft aria-hidden="true" className="size-[18px]" />
                    </button>
                    <h2 ref={tituloRef} tabIndex={-1} className="text-[14px] leading-[21px] font-medium outline-none">
                        Publicação {numeroNaLista(numero)} · {qtdDenuncias(grupo.qtd_denuncias)}
                        <span className="sr-only">: {grupo.titulo}</span>
                    </h2>
                </div>
                <EtiquetaSituacao status={grupo.status} />
            </div>

            <div className="p-[24px] flex flex-col gap-[24px]">
                {pendente ? (
                    <>
                        {grupo.publicacao && <PublicacaoDenunciada publicacao={grupo.publicacao} />}
                        <Divisor />
                        <DenunciasRelacionadas denuncias={grupo.denuncias} />
                        <Divisor />
                        <ParecerAnalise key={grupo.chave} publicacaoId={grupo.publicacao_id} onDecidido={onDecidido} />
                    </>
                ) : (
                    <>
                        <ResultadoAnalise grupo={grupo} />
                        {grupo.status === "REJEITADA" && grupo.publicacao && (
                            <>
                                <Divisor />
                                <PublicacaoDenunciada publicacao={grupo.publicacao} />
                            </>
                        )}
                    </>
                )}
            </div>
        </div>
    );
});

export default DetalheDenuncia;
