import { Bell } from "lucide-react";
import { useState, useEffect } from "react";
import isUserLoggedIn from "../utils/auth";
import { seguirCategoria } from "../services/categorias/seguirCategoria";
import { obterCategoriasSeguidas } from "../services/categorias/obterCategoriasSeguidas";
import { desseguirCategoria } from "../services/categorias/desseguirCategoria";

export default function CategoriaCard({ texto, imagem, onClick }) {
    const usuario = isUserLoggedIn()?.usuario

    const [cardClicado, setCardClicado] = useState(false);
    const [isBellHovered, setIsBellHovered] = useState(false);
    const [isCategoriaSeguida, setIsCategoriaSeguida] = useState(null);

    //Atualiza os cards para carregar as categorias seguidas por um usuário quando houver autenticação
    useEffect(() => {
        async function carregarCategorias() {
            try {
                if (isUserLoggedIn()) {
                    const categoriasObtidas = await obterCategoriasSeguidas(usuario)

                    categoriasObtidas.categorias ?
                        setIsCategoriaSeguida(categoriasObtidas.categorias.includes(texto))
                        :
                        setIsCategoriaSeguida(false)
                }
            } catch (error) {
                console.log(error)
            }
        }

        carregarCategorias()
    }, [usuario])

    return (
        <div className="relative font-poppins">
            <button
                onClick={() => { setCardClicado(!cardClicado), onClick() }}
                aria-pressed={cardClicado}
                className="flex flex-col w-full text-center hover:cursor-pointer group">
                {/* Área visual do card */}
                <div className={`relative flex items-center justify-between w-full h-[100px] px-[24px] py-[12px] border
                    ${cardClicado ? 'border-[#5B2B82] bg-[#F0E7F6]' : 'border-[#e5e5e5] bg-white'}
                    rounded-[12px] overflow-hidden hover:border-[#8d8d8d] hover:shadow-xl hover:scale-104 transition-all duration-300
                    max-md:h-[110px] max-md:px-[8px] max-md:py-[8px] max-md:justify-center`}>

                    {/* Nome da categoria - Desktop */}
                    <span className="font-bricolage text-[16px] font-medium block max-w-[130px] text-left max-md:hidden">
                        {texto}
                    </span>

                    {/* Ilustração */}
                    <div className="flex items-center justify-center max-md:w-full max-md:h-full">
                        {imagem}
                    </div>

                </div>

                {/* Nome da categoria - Mobile */}
                <span className="hidden max-md:block font-bricolage text-[14px] font-medium text-[#3C4043] mt-[8px]">
                    {texto}
                </span>

            </button>

            {isUserLoggedIn() && isCategoriaSeguida !== null && <div className="absolute right-[8px] top-[8px] z-[1]">
                <button
                    onClick={async (e) => {
                        e.stopPropagation();
                        setIsCategoriaSeguida(!isCategoriaSeguida);
                        isCategoriaSeguida ?
                            await desseguirCategoria(texto.replace(/["']/g, ""))
                            :
                            await seguirCategoria(texto.replace(/["']/g, ""))
                    }}
                    aria-label={isCategoriaSeguida ? `Ao desabilitar, você não receberá mais notificações da categoria ${texto}` : `Ao habilitar, você receberá notificações da categoria ${texto}`}
                    className="size-[28px] flex items-center justify-center rounded-[50%] hover:bg-gray-200">
                    <Bell onMouseEnter={() => setIsBellHovered(true)} onMouseLeave={() => setIsBellHovered(false)} className={`size-[16px] stroke-[#5B2B82] ${isCategoriaSeguida ? 'fill-[#5B2B82]' : ''}`}/>
                </button>

                {isBellHovered && <div className="z-[2] absolute top-[36px] left-[-138px] w-[300px] p-[8px] rounded-[8px] bg-[#3c4043] text-white text-center">
                    <span className="text-[14px]">
                        {isCategoriaSeguida ? "Ao desabilitar, você não receberá mais notificações desta categoria." : "Ao habilitar, você receberá notificações desta categoria."}
                    </span>
                </div>}
            </div>}
        </div>
    )
}
