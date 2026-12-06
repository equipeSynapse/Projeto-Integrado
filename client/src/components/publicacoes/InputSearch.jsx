import { Search, X } from "lucide-react";

/**
 * Renderiza um campo de busca estilizado com ícone de lupa à esquerda e botão
 * de limpar (`X`) exibido quando há texto digitado, delegando alterações e
 * limpeza aos callbacks recebidos.
 */
export function InputSearch({ value, onChange, onClickX, placeholder = "Pesquisar por título ou usuário" }) {
    return (
        <div role="search" className="relative flex items-center w-[400px]">
            <Search className="group size-[16px] stroke-principal absolute left-[16px]"/>
            
            <input
                type="text"
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                className={`group bg-[#F0F0F0] border border-[#e5e5e5] focus:border-principal focus:border-solid focus:bg-white
                            font-poppins font-normal h-[48px] leading-none outline-none pl-[48px] pr-[48px] py-[10px] 
                            rounded-[50px] text-[#1F1F1F] text-[14px] w-full placeholder:text-[#909090] hover:border-principal`}
            />

            {value && <X onClick={onClickX} className="absolute right-[24px] size-[16px] stroke-[#909090] hover:cursor-pointer"/>}
        </div>
    );
}
