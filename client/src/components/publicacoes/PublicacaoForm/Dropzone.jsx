import { useRef, useState } from "react"
import Campo from "./Campo"
import { CloudUpload, X } from "lucide-react"

<<<<<<< HEAD
=======
/**
 * Renderiza uma área de upload por clique ou arrastar e soltar (drag-and-drop),
 * exibindo o arquivo selecionado com opção de remoção e feedback de erro.
 */
>>>>>>> development
export default function Dropzone({ formatos, aceitos, arquivo, onArquivo }) {
    const MAX_FILE_SIZE = 5 * 1024 * 1024

    const inputRef = useRef(null)
    const botaoRef = useRef(null)
    const [erro, setErro] = useState('')

<<<<<<< HEAD
=======
    /**
     * Valida o formato MIME e o tamanho máximo (5 MB) do arquivo recebido;
     * limpa erros anteriores e propaga o arquivo válido para o componente pai.
     */
>>>>>>> development
    function receber(file) {
        if (!file) return
        if (!aceitos.includes(file.type)) return setErro(`Formato inválido. Aceitos: ${formatos}`)
        if (file.size > MAX_FILE_SIZE) return setErro('O arquivo deve ter até 5mb')
        setErro('')
        onArquivo(file)
    }

    return (
        <Campo erro={erro}>
            <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => { e.preventDefault(); receber(e.dataTransfer.files[0]) }}
                className="relative bg-white border border-dashed border-[#e5e5e5] flex flex-col gap-[20px] h-[192px] items-center justify-center p-[24px] rounded-[8px] w-full cursor-pointer"
            >
                <input ref={inputRef} type="file" accept={aceitos.join(',')} className="hidden" onChange={(e) => { receber(e.target.files[0]); e.target.value = '' }} />
                <div className="size-[48px] rounded-full bg-[#F0E7F6] flex items-center justify-center">
                    <CloudUpload className="size-[20px] text-[#3c4043] stroke-principal" />
                </div>

                {arquivo &&
                    <div className="flex items-center gap-[8px] font-poppins text-[14px] text-[#3c4043]">
                        <span className="truncate max-w-[400px]">{arquivo.name}</span>
                        <button type="button" aria-label={`Remover arquivo ${arquivo.name}`} onClick={(e) => { e.stopPropagation(); onArquivo(null); botaoRef.current?.focus() }} >
                            <X className="size-[16px]" />
                        </button>
                    </div>
                }

                <button
                    ref={botaoRef}
                    onClick={() => inputRef.current.click()}
                    className="after:absolute after:inset-0 after:rounded-[8px] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-[#3c4043]"
                >
                    <p className="font-poppins text-[14px] text-center text-[#3c4043] w-[208px] leading-[1.5]">
                        <span className="font-medium text-principal">Clique</span> ou <span className="font-medium text-principal">arraste e solte</span> para escolher o arquivo
                    </p>
                </button>

                <p className="font-poppins text-[12px] leading-none text-[#6b6b6b]">Formatos aceitos: {formatos} até 5mb</p>

                <span role="status" className="sr-only">
                    {arquivo ? `Arquivo selecionado: ${arquivo.name}` : ""}
                </span>
            </div>
        </Campo>
    )
}