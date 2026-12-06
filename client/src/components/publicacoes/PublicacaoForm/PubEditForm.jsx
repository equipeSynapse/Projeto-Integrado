import { useRef, useState } from 'react'
import { format, isBefore, parseISO, startOfDay } from 'date-fns'
import { Calendar, CircleHelp, Image } from 'lucide-react'
import closeIcon from '../../../assets/icons/close.svg'
import Button from '../../Button'
import Campo from './Campo'
import Dropzone from './Dropzone'
import SeletorData from './SeletorData'
import Radio from './Radio'
import mascararData from '../../../utils/mascararData'
import mascararTelefone from '../../../utils/mascararTelefone'
import parseData from '../../../utils/parseData'
import UploadedFile from './UploadedFile'
import SeletorCategoria from './SeletorCategoria'
import isUserLoggedIn from '../../../utils/auth'
import { categoriasBloqueadas } from '../../../utils/perfis'
import { editarPublicacao } from '../../../services/editarPublicacao'
import closeModal from '../../../utils/closeModal'
import modeloSistema from '../../../assets/illustrations/modelos/modelo_sistema.png'
import modeloDesign from '../../../assets/illustrations/modelos/modelo_design.png'
import modeloAudiovisual from '../../../assets/illustrations/modelos/modelo_audiovisual.png'
import modeloJogo from '../../../assets/illustrations/modelos/modelo_jogo.png'

// Valores do enum public.categoria no banco
const CATEGORIAS = ['Avisos Administrativos', 'Bolsas', 'Comunidade', 'Divulgação', 'Estágios', 'Eventos']
const MSG_OBRIGATORIO = 'Preencha este campo'
const MODELOS_MURAL = [
    { id: 'sistema', nome: 'Modelo Sistema', src: modeloSistema, filename: 'modelo_sistema.png', alt: "Imagem Modelo com elementos da trilha de sistemas" },
    { id: 'design', nome: 'Modelo Design', src: modeloDesign, filename: 'modelo_design.png', alt: "Imagem Modelo com elementos da trilha de design" },
    { id: 'audiovisual', nome: 'Modelo Audiovisual', src: modeloAudiovisual, filename: 'modelo_audiovisual.png', alt: "Imagem Modelo com elementos da trilha de audiovisual" },
    { id: 'jogo', nome: 'Modelo Jogo', src: modeloJogo, filename: 'modelo_jogo.png', alt: "Imagem Modelo com elementos da trilha de jogos" },
]

const inputBase = 'bg-white border border-solid font-poppins font-normal leading-none outline-none rounded-[8px] text-[14px] text-[#3c4043] w-full placeholder:text-[#909090]'

<<<<<<< HEAD
=======
/**
 * Define a classe de borda do campo conforme haja erro de validação ou foco.
 * Exibe borda vermelha em caso de erro e borda neutra/escura nos demais estados.
 */
>>>>>>> development
function borda(erro) {
    return erro ? 'border-[#ea4335]' : 'border-[#e5e5e5] focus:border-[#8d8d8d]'
}

<<<<<<< HEAD
=======
/**
 * Renderiza o modal de edição de uma publicação existente, pré-preenchendo
 * dados, categorias, imagem/modelo e anexo, além de controlar alterações e envio.
 */
>>>>>>> development
export default function PublicacaoEditForm({ onClickX, onSucess, onErro, dadosPub }) {
    const inicial = {
        titulo: dadosPub.titulo,
        descricao: dadosPub.descricao,
        categorias: dadosPub.categoria,
        expiracao: format(parseISO(dadosPub.expiracao), 'dd/MM/yyyy'),
        email: dadosPub.email ?? '',
        telefone: dadosPub.telefone ?? '',
        link: dadosPub.link ?? '',
        imagem: dadosPub.imagem ?? '',
        anexo: dadosPub.anexo ?? ''
    }

    const [dados, setDados] = useState(inicial)

    const [tocados, setTocados] = useState({})

    const [calendarioAberto, setCalendarioAberto] = useState(false)
    const botaoCalendarioRef = useRef(null)
    const modeloInicialIndex = MODELOS_MURAL.findIndex(
        (modelo) => modelo.id === dadosPub.imagem?.modelo
    )

    const [tipoImagem, setTipoImagem] = useState(
        modeloInicialIndex !== -1 ? 'modelos' : 'anexar'
    )

    const [modeloSelecionado, setModeloSelecionado] = useState(
        modeloInicialIndex !== -1 ? modeloInicialIndex : null
    )
    const [imagem, setImagem] = useState(dadosPub.imagem)
    const [anexo, setAnexo] = useState(dadosPub.anexo)
    const [enviando, setEnviando] = useState(false)

    const mudouCampos = Object.keys(inicial).some((k) => {
        if (k === 'categorias') {
            const a = [...dados.categorias].sort()
            const b = [...inicial.categorias].sort()
            return a.length !== b.length || a.some((v, i) => v !== b[i])
        }
        return dados[k] !== inicial[k]
    })

    const imagemMudou = (() => {
        if (tipoImagem === 'modelos') {
            if (modeloSelecionado === null) return false

            const modeloId = MODELOS_MURAL[modeloSelecionado].id

            return modeloId !== (dadosPub.imagem?.modelo ?? null)
        }

        return imagem !== dadosPub.imagem
    })()

    const mudouArquivos = imagemMudou || anexo !== dadosPub.anexo

    const houveMudanca = mudouCampos || mudouArquivos

    const hoje = startOfDay(new Date())
    const dataDigitada = parseData(dados.expiracao)
    const dataExpiracao = dataDigitada && !isBefore(dataDigitada, hoje) ? dataDigitada : null
    const [isExpirIconHover, setIsExpirIconHover] = useState(false);

    let erroExpiracao = false
    if (!dados.expiracao.trim()) erroExpiracao = MSG_OBRIGATORIO
    else if (!dataDigitada) erroExpiracao = 'Data inválida'
    else if (!dataExpiracao) erroExpiracao = 'A data não pode ser anterior a hoje'

    const erros = {
        titulo: !dados.titulo.trim() && MSG_OBRIGATORIO,
        descricao: !dados.descricao.trim() && MSG_OBRIGATORIO,
        categorias: dados.categorias.length === 0 && MSG_OBRIGATORIO,
        expiracao: erroExpiracao,
    }
    const formValido = !Object.values(erros).some(Boolean)
    const erroVisivel = (campo) => tocados[campo] && erros[campo]

<<<<<<< HEAD
    const alterar = (campo) => (e) => setDados((prev) => ({ ...prev, [campo]: e.target.value }))
=======
    /** Atualiza o valor de um campo textual do formulário no estado `dados`. */
    const alterar = (campo) => (e) => setDados((prev) => ({ ...prev, [campo]: e.target.value }))
    /** Marca o campo como tocado ao perder o foco para habilitar mensagens de erro. */
>>>>>>> development
    const tocar = (campo) => () => setTocados((prev) => ({ ...prev, [campo]: true }))

    const modalRef = useRef(null)
    closeModal(modalRef, onClickX)

<<<<<<< HEAD
=======
    /**
     * Adiciona ou remove uma categoria da seleção atual e marca o campo
     * de categorias como tocado.
     */
>>>>>>> development
    function alternarCategoria(c) {
        setDados((prev) => ({
            ...prev,
            categorias: prev.categorias.includes(c) ? prev.categorias.filter((x) => x !== c) : [...prev.categorias, c],
        }))
        setTocados((prev) => ({ ...prev, categorias: true }))
    }

<<<<<<< HEAD
=======
    /**
     * Monta o `FormData` com os campos alterados, imagem/modelo ou anexo em PDF,
     * envia a atualização para a API e notifica o componente pai em caso de sucesso ou erro.
     */
>>>>>>> development
    async function handleSubmit() {
        if (!formValido || enviando) return

        setEnviando(true)

        try {
            const formPub = new FormData()

            formPub.append('titulo', dados.titulo)
            formPub.append('descricao', dados.descricao)
            formPub.append('expiracao', format(dataExpiracao, 'yyyy-MM-dd'))
            dados.categorias.forEach((c) => formPub.append('categoria', c))

            if (dados.email) formPub.append('email', dados.email)
            if (dados.telefone) formPub.append('telefone', dados.telefone)
            if (dados.link) formPub.append('link', dados.link)

            // Imagem de destaque
            if (tipoImagem === 'modelos' && modeloSelecionado !== null) {
                const modeloId = MODELOS_MURAL[modeloSelecionado].id
                formPub.append('modelo', modeloId)

            } else if (tipoImagem === 'anexar') {
                if (imagem instanceof File) {
                    formPub.append('imagem', imagem)
                } else if (!imagem && inicial.imagem) {
                    formPub.append('remover_imagem', 'true')
                }
            }

            // Anexo PDF
            if (anexo instanceof File) {
                formPub.append('anexo', anexo)
            } else if (!anexo && inicial.anexo) {
                formPub.append('remover_anexo', 'true')
            }

            const resposta = await editarPublicacao(dadosPub.id, formPub)

            const novaImagem =
                tipoImagem === 'modelos' && modeloSelecionado !== null
                    ? { modelo: MODELOS_MURAL[modeloSelecionado].id }
                    : tipoImagem === 'anexar'
                        ? (imagem instanceof File ? dadosPub.imagem : imagem)
                        : dadosPub.imagem

            const novoAnexo =
                anexo instanceof File
                    ? {
                        titulo: anexo.name,
                        tipo: anexo.type || 'application/pdf',
                        tamanho: Math.round(anexo.size / 1024),
                        url: dadosPub.anexo?.url,
                    }
                    : anexo

            onSucess?.({
                ...(typeof resposta === 'object' && resposta !== null ? resposta : {}),
                titulo: dados.titulo,
                descricao: dados.descricao,
                categoria: dados.categorias,
                expiracao: format(dataExpiracao, 'yyyy-MM-dd'),
                email: dados.email || null,
                telefone: dados.telefone || null,
                link: dados.link || null,
                imagem: novaImagem,
                anexo: novoAnexo,
            })

        } catch (error) {
            onErro?.(
                error.response?.data?.mensagem ||
                error.response?.data?.error ||
                'Não foi possível editar a publicação.'
            )

            console.log(error)

        } finally {
            setEnviando(false)
        }
    }

    return (
        <div ref={modalRef} aria-modal="true" role="dialog" tabIndex={-1} aria-label="Modal de Edição de Publicação" className="bg-[#fcfcfc] border border-[#e5e5e5] rounded-[16px] w-full max-w-[726px] max-h-[90vh] flex flex-col overflow-hidden font-poppins text-[#3c4043]">
            <header className="bg-white border-b border-[#e5e5e5] p-[32px] flex items-center justify-between shrink-0">
                <h2 className="text-[24px] font-semibold font-bricolage">Editar publicação</h2>
                <button type="button" onClick={onClickX} aria-label="Fechar modal de edição de publicação" className="size-[24px] cursor-pointer"><img src={closeIcon} alt="" /></button>
            </header>

            <div className="flex flex-col gap-[24px] p-[32px] overflow-y-auto">
                <Campo label={<span className="flex items-center gap-[8px]">Título <span className='text-atencao'>*</span></span>} erro={erroVisivel('titulo')}>
                    <input
                        value={dados.titulo}
                        onChange={alterar('titulo')}
                        required
                        aria-invalid={!!erroVisivel('titulo')}
                        onBlur={tocar('titulo')}
                        placeholder="Título"
                        className={`${inputBase} ${borda(erroVisivel('titulo'))} h-[48px] px-[16px] py-[10px]`}
                    />
                </Campo>

                <Campo label={<span className="flex items-center gap-[8px]">Conteúdo <span className='text-atencao'>*</span></span>} erro={erroVisivel('descricao')}>
                    <textarea
                        value={dados.descricao}
                        required
                        aria-invalid={!!erroVisivel('descricao')}
                        onChange={alterar('descricao')}
                        onBlur={tocar('descricao')}
                        placeholder="Conteúdo"
                        className={`${inputBase} ${borda(erroVisivel('descricao'))} h-[90px] p-[16px] leading-[1.5] resize-none`}
                    />
                </Campo>

                <Campo label="Selecionar categoria *" erro={erroVisivel('categorias')}>
                    <SeletorCategoria valor={dados.categorias} opcoes={CATEGORIAS} bloqueadas={categoriasBloqueadas(isUserLoggedIn()?.email)} onAlternar={alternarCategoria} erro={erroVisivel('categorias')} />
                </Campo>

                <Campo
                    htmlFor="expiracao-pub"
                    label={<span className="flex items-center gap-[8px]">Exibir até... <span className='text-atencao'>*</span>
                        <CircleHelp className="size-[14px] hover:cursor-pointer" onMouseEnter={() => setIsExpirIconHover(true)}
                            onMouseLeave={() => setIsExpirIconHover(false)} /></span>} erro={erroVisivel('expiracao')}
                >
                    {isExpirIconHover && <div className="z-2 absolute top-[24px] left-[0px] w-[300px] p-[8px] rounded-[8px] bg-[#3c4043] text-white text-center">
                        <span className="text-[14px]"> A publicação será exibida até a data de validade definida. </span>
                    </div>}

                    <div className="relative w-full">
                        <input
                            value={dados.expiracao}
                            required
                            aria-invalid={!!erroVisivel('expiracao')}
                            onChange={(e) => setDados((prev) => ({ ...prev, expiracao: mascararData(e.target.value) }))}
                            onBlur={tocar('expiracao')}
                            placeholder="dd/mm/aaaa"
                            inputMode="numeric"
                            maxLength={10}
                            className={`${inputBase} ${borda(erroVisivel('expiracao'))} h-[48px] pl-[16px] pr-[48px] py-[10px]`}
                        />
                        <button
                            ref={botaoCalendarioRef}
                            type="button"
                            onClick={() => setCalendarioAberto((a) => !a)}
                            aria-label="Escolher a data no calendário"
                            aria-expanded={calendarioAberto}
                            aria-haspopup="dialog"
                            className="absolute right-[12px] top-1/2 -translate-y-1/2 p-[4px] cursor-pointer"
                        >
                            <Calendar aria-hidden="true" className="size-[16px]" />
                        </button>
                        {calendarioAberto && (
                            <SeletorData
                                valor={dataExpiracao}
                                onSelecionar={(d) => {
                                    setDados((prev) => ({ ...prev, expiracao: format(d, 'dd/MM/yyyy') }))
                                    setTocados((prev) => ({ ...prev, expiracao: true }))
                                    setCalendarioAberto(false)
                                }}
                                // Esc fecha só o calendário e devolve o foco ao botão dele
                                onFechar={() => { setCalendarioAberto(false); botaoCalendarioRef.current?.focus() }}
                            />
                        )}
                    </div>
                </Campo>

                <div className="bg-[#e5e5e5] h-px w-full shrink-0" />

                <p className="text-[16px] font-medium">Informações adicionais <span className="text-[#909090]">(opcionais)</span></p>

                <div className="flex flex-col gap-[12px]">
                    <span id="rotulo-imagem-destaque" className="text-[14px] font-medium">Imagem de destaque</span>
                    <div role="radiogroup" aria-labelledby="rotulo-imagem-destaque" className="flex gap-[24px]">
                        <Radio label="Anexar imagem" checked={tipoImagem === 'anexar'} onClick={() => {
                            setTipoImagem('anexar')
                            if (imagem?.modelo) setImagem(null)
                        }}
                        />
                        <Radio label="Modelos do mural" checked={tipoImagem === 'modelos'} onClick={() => setTipoImagem('modelos')} />
                    </div>
                    {tipoImagem === 'anexar' ?
                        imagem ?
                            <UploadedFile file={imagem} onClickTrash={() => setImagem(null)} /> :
                            <Dropzone formatos="JPG, JPEG ou PNG" aceitos={['image/jpeg', 'image/png']} arquivo={imagem} onArquivo={setImagem} />
                        : (
                            <div role="radiogroup" aria-label="Modelos do mural" className="grid grid-cols-2 gap-[12px]">
                                {MODELOS_MURAL.map((modelo, i) => (
                                    <button
                                        key={i}
                                        type="button"
                                        onClick={() => setModeloSelecionado(i)}
                                        role="radio"
                                        aria-checked={modeloSelecionado === i}
                                        aria-label={`Modelo ${i + 1}`}
                                        style={{ backgroundImage: `url(${modelo.src})` }}
                                        className="relative bg-cover border-[1.5px] border-[#e5e5e5] rounded-[8px] h-[139px] flex items-center justify-center cursor-pointer"
                                    >
                                        <span aria-hidden="true" className={`absolute top-[10px] left-[10px] size-[22px] rounded-full border bg-white flex items-center justify-center ${modeloSelecionado === i ? 'border-[#3c4043]' : 'border-[#c4c4c4]'}`}>
                                            {modeloSelecionado === i && <span className="size-[12px] rounded-full bg-[#3c4043]" />}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        )}
                </div>

                <Campo label="E-mail">
                    <input value={dados.email} onChange={alterar('email')} placeholder="exemplo@email.com" aria-invalid={!!erroVisivel("email")} className={`${inputBase} ${borda(false)} h-[48px] px-[16px] py-[10px]`} />
                </Campo>

                <Campo label="Telefone/Celular">
                    <input
                        value={dados.telefone}
                        onChange={(e) => setDados((prev) => ({ ...prev, telefone: mascararTelefone(e.target.value) }))}
                        placeholder="(00) 00000-0000"
                        inputMode="tel"
                        maxLength={15}
                        className={`${inputBase} ${borda(false)} h-[48px] px-[16px] py-[10px]`}
                    />
                </Campo>

                <Campo label="Link externo">
                    <input value={dados.link} onChange={alterar('link')} placeholder="https://exemplo.com" className={`${inputBase} ${borda(false)} h-[48px] px-[16px] py-[10px]`} />
                </Campo>

                <div className="flex flex-col gap-[12px]">
                    <span className="text-[14px] font-medium">Anexar PDF</span>

                    {anexo ?
                        <UploadedFile file={anexo} onClickTrash={() => setAnexo(null)} />
                        : <Dropzone formatos="PDF" aceitos={['application/pdf']} arquivo={anexo} onArquivo={setAnexo} />
                    }
                </div>
            </div>

            <footer className="bg-white border-t border-[#e5e5e5] p-[32px] flex items-center justify-between shrink-0">
                <Button type="button" variant="text" className="h-[45px] text-[#3c4043]" onClick={onClickX}>Cancelar</Button>
                <Button type="button" variant="cta" className={`h-[45px]`} disabled={!formValido || !houveMudanca} loading={enviando} loadingText="Salvando..." onClick={handleSubmit}>Salvar alterações</Button>
            </footer>
        </div>
    )
}