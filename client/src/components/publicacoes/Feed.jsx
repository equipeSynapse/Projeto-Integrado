import { PubliCard } from "./PubliCard";
import error404 from "../../assets/illustrations/404 error.svg";

export default function Feed( { list } ) {
    if (list.length == 0) {
        return (
            <section className="flex justify-center flex-col items-center gap-4">
                <img src={error404} />
                <p className="text-[24px] font-medium font-poppins text-[#909090] w-[300px] text-center"> 
                    Nenhuma publicação encontrada 
                </p>
            </section>
        )
    }

    return (
        <section className="flex flex-col">
            {list.map((p) => (
                <PubliCard
                    key={p.id}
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
            ))}
        </section>
    )
}