import { ChevronRight } from "lucide-react";
import timestampMsg from "../../utils/timestampMsg";
import { useNavigate } from "react-router-dom";

const diasAtras = (dias) => new Date(Date.now() - dias * 24 * 60 * 60 * 1000).toISOString();

/** Exemplos de Avisos Administrativos (Secretaria SMD) para preview quando não houver posts reais */
const EXEMPLOS_DESTAQUES = [
    {
        id: "exemplo-aviso-1",
        autor_email: "smd@virtual.ufc.br",
        descricao: "Você tem interesse em saber como planeja, acompanha e avalia os projetos da Secretaria SMD? Confira o edital e as datas da oficina.",
        criado_em: diasAtras(27),
        exemplo: true,
    },
    {
        id: "exemplo-aviso-2",
        autor_email: "smd@virtual.ufc.br",
        descricao: "Boa tarde, segue oportunidade de bolsa para apoio administrativo na coordenação do curso. Inscrições até sexta-feira.",
        criado_em: diasAtras(14),
        exemplo: true,
    },
    {
        id: "exemplo-aviso-3",
        autor_email: "smd@virtual.ufc.br",
        descricao: "Aviso: o atendimento presencial da Secretaria SMD funcionará em horário especial nesta semana. Confira os horários atualizados.",
        criado_em: diasAtras(5),
        exemplo: true,
    },
];

export default function Destaques({ dataPosts, variant = "sidebar" }) {
    const navigate = useNavigate();

    const reais = dataPosts.filter((p) => p.autor_email === "smd@virtual.ufc.br");
    const destaques = [...reais, ...EXEMPLOS_DESTAQUES].slice(0, 3);

    function abrirDestaque(d) {
        if (d.exemplo) return;
        navigate(`/publicacao/${d.id}`);
    }

    if (variant === "cards") {
        return (
            <section aria-label="Últimos destaques" className="flex w-full min-w-0 flex-col gap-[16px] font-poppins">
                <h2 className="text-[24px] font-semibold font-bricolage"> Últimos destaques </h2>

                <div className="flex w-full min-w-0 gap-[12px] overflow-x-auto pb-1 scrollbar-none">
                    {destaques.map((d) => (
                        <button
                            key={d.id}
                            type="button"
                            onClick={() => abrirDestaque(d)}
                            className="flex w-[min(260px,80vw)] shrink-0 flex-col gap-[16px] rounded-[12px] border border-[#e5e5e5] bg-white p-[20px] text-left hover:bg-[#Fafafa]"
                        >
                            <div className="flex items-center gap-[12px]">
                                <div className="flex size-[40px] shrink-0 items-center justify-center bg-destaque text-[14px] font-medium text-[#073061] [mask-image:url(assets/Molde.svg)] mask-contain mask-no-repeat">
                                    SS
                                </div>
                                <div className="flex min-w-0 flex-col">
                                    <span className="text-[14px] font-medium text-[#3c4043]"> Secretaria SMD </span>
                                    <span className="text-[12px] text-[#6B6B6B]">
                                        Publicado {timestampMsg(new Date(), new Date(d.criado_em), true)}
                                    </span>
                                </div>
                            </div>

                            <p className="line-clamp-2 text-[14px] text-[#3c4043]">
                                {d.descricao}
                            </p>

                            <span className="mt-auto text-[14px] font-medium text-principal">
                                Ver publicação
                            </span>
                        </button>
                    ))}
                </div>
            </section>
        );
    }

    return (
        <div className="bg-white flex flex-col gap-[12px] border w-[290px] pb-[24px] rounded-[12px] border-[#e5e5e5]">
            <div className="px-[36px] pt-[36px] py-[12px]">
                <span className="font-semibold font-bricolage text-[18px]"> Últimos destaques </span>
                <span> Avisos Administrativos da Secretaria SMD. </span>
            </div>

            <div className="flex flex-col">
                {destaques.map((d) => (
                    <div key={d.id} className="flex flex-col px-[36px] hover:bg-[#F4F4F4]">
                        <button
                            type="button"
                            onClick={() => abrirDestaque(d)}
                            className="border border-x-0 border-b-0 border-t-[#e5e5e5] py-[16px] hover:cursor-pointer"
                        >
                            <div className="flex gap-[14px] text-[14px]">
                                <div className="bg-destaque aspect-square font-medium flex items-center justify-center size-[40px] [mask-image:url(assets/Molde.svg)] [mask-size:contain]"> SS </div>
                                <div className="flex flex-col items-start w-[150px]">
                                    <span className="font-medium"> Secretaria SMD </span>
                                    <span className="text-[#6B6B6B] text-[12px]"> Publicado {timestampMsg(new Date(), new Date(d.criado_em), true)}</span>
                                </div>
                                <ChevronRight className="stroke-[#6B6B6B] size-[20px]" />
                            </div>
                            <span className="text-[14px] line-clamp-2 mt-[16px] text-left"> {d.descricao} </span>
                        </button>
                    </div>
                ))}
            </div>
        </div>
    )
}
