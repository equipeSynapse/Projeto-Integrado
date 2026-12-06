import { useEffect, useRef, useState } from 'react'
import { format, isBefore, startOfDay } from 'date-fns'
import { Calendar, CircleHelp, Image } from 'lucide-react'
import closeIcon from '../../../assets/icons/close.svg'
import Button from '../../Button'
import Campo from './Campo'
import Dropzone from './Dropzone'
import SeletorData from './SeletorData'
import Radio from './Radio'
import { createPub } from '../../../services/criarPublicacao'
import mascararData from '../../../utils/mascararData'
import mascararTelefone from '../../../utils/mascararTelefone'
import parseData from '../../../utils/parseData'
import UploadedFile from './UploadedFile'
import SeletorCategoria from './SeletorCategoria'
import isUserLoggedIn from '../../../utils/auth'
import { categoriasBloqueadas } from '../../../utils/perfis'
import { checarProfanidade } from '../../../services/checarProfanidade'
import closeModal from '../../../utils/closeModal'
import modeloSistema from '../../../assets/illustrations/modelos/modelo_sistema.png'
import modeloDesign from '../../../assets/illustrations/modelos/modelo_design.png'
import modeloAudiovisual from '../../../assets/illustrations/modelos/modelo_audiovisual.png'
import modeloJogo from '../../../assets/illustrations/modelos/modelo_jogo.png'

// Valores do enum public.categoria no banco
const CATEGORIAS = ['Avisos Administrativos', 'Bolsas', 'Comunidade', 'Divulgação', 'Estágios', 'Eventos']
const MSG_OBRIGATORIO = 'Preencha este campo'
const MSG_PROFANIDADE = 'O conteúdo possui termos inadequados'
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
 * Retorna a classe de borda do campo de acordo com a existência de erro
 * de validação ou foco ativo.
 */
>>>>>>> development
function borda(erro) {
    return erro ? 'border-[#ea4335]' : 'border-[#e5e5e5] focus:border-[#8d8d8d]'
}

<<<<<<< HEAD
=======
/**
 * Renderiza o modal de criação de publicação com validação de campos obrigatórios,
 * data de expiração, checagem de profanidade, seleção de categorias e envio de mídia/anexo.
 */
>>>>>>> development
export default function PublicacaoForm({ onClickX, onSucess, onErro, ref }) {
    const [dados, setDados] = useState({ titulo: '', descricao: '', categorias: [], expiracao: '', email: '', telefone: '', link: '', imagem: '' })
    const [tocados, setTocados] = useState({})
    const [calendarioAberto, setCalendarioAberto] = useState(false)
    const botaoCalendarioRef = useRef(null)
    const [tipoImagem, setTipoImagem] = useState('anexar')
    const [modeloSelecionado, setModeloSelecionado] = useState(null)
    const [imagem, setImagem] = useState(null)
    const [anexo, setAnexo] = useState(null)
    const [enviando, setEnviando] = useState(false)

    const [errosProfanidade, setErrosProfanidade] = useState({
        titulo: undefined,
        descricao: undefined,
        email: undefined
    })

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

<<<<<<< HEAD
=======
    /**
     * Retorna o erro de validação ou de profanidade de um campo apenas
     * após ele ter sido tocado pelo usuário.
     */
>>>>>>> development
    const erroVisivel = (campo) => {
        if (!tocados[campo]) return null;
        return erros[campo] || errosProfanidade[campo];
    }
    const formValido = !Object.values(erros).some(Boolean) && !Object.values(errosProfanidade).some(Boolean)

    const modalRef = useRef(null);

    closeModal(modalRef, onClickX)

<<<<<<< HEAD
    const alterar = (campo) => (e) => setDados((prev) => ({ ...prev, [campo]: e.target.value }))
=======
    /** Atualiza um campo textual do estado `dados` conforme a digitação. */
    const alterar = (campo) => (e) => setDados((prev) => ({ ...prev, [campo]: e.target.value }))

    /**
     * Marca o campo como tocado ao perder o foco e consulta a API para
     * verificar se há termos inadequados no valor informado.
     */
>>>>>>> development
    const tocar = (campo) => async () => {
        setTocados((prev) => ({ ...prev, [campo]: true }))

        const temProfanidade = await checarProfanidade(dados[campo]);

        if (temProfanidade) {
            setErrosProfanidade((prev) => ({ ...prev, [campo]: MSG_PROFANIDADE }))
        } else {
            setErrosProfanidade((prev) => ({ ...prev, [campo]: undefined }))
        }

    }

<<<<<<< HEAD
=======
    /**
     * Adiciona ou remove uma categoria da seleção, limitando a escolha a no
     * máximo duas categorias por publicação.
     */
>>>>>>> development
    function alternarCategoria(c) {
        setDados((prev) => ({
            ...prev,
            categorias: prev.categorias.includes(c) ? prev.categorias.filter((x) => x !== c) : prev.categorias.length < 2 ? [...prev.categorias, c] : [...prev.categorias],
        }))
        setTocados((prev) => ({ ...prev, categorias: true }))
    }

<<<<<<< HEAD
=======
    /**
     * Monta o `FormData` com os dados, imagem/modelo selecionado e anexo em PDF,
     * enviando a nova publicação para o backend e disparando callbacks de retorno.
     */
>>>>>>> development
    async function handleSubmit() {
        if (!formValido || enviando) return
        setEnviando(true)
        try {
            // O backend aceita uma única categoria por enquanto
            const formPub = new FormData()

            formPub.append('titulo', dados.titulo)
            formPub.append('descricao', dados.descricao)
            formPub.append('expiracao', format(dataExpiracao, 'yyyy-MM-dd'))
            dados.categorias.forEach((c) => formPub.append('categoria', c))

            if (dados.email) formPub.append('email', dados.email)
            if (dados.telefone) formPub.append('telefone', dados.telefone)
            if (dados.link) formPub.append('link', dados.link)

            if (tipoImagem === 'anexar' && imagem) formPub.append('imagem', imagem)
                
            if (tipoImagem === 'modelos' && modeloSelecionado !== null) {
                const modelo = MODELOS_MURAL[modeloSelecionado]

                // Transforma o asset importado em um arquivo File
                const resposta = await fetch(modelo.src)
                const blob = await resposta.blob()

                const arquivoModelo = new File(
                    [blob],
                    modelo.filename,
                    { type: blob.type || 'image/png' }
                )

                // Envia o identificador do modelo
                formPub.append('modelo', modelo.id)

                // Envia o arquivo normalmente
                formPub.append('imagem', arquivoModelo)
            }

            if (anexo) formPub.append('anexo', anexo)
            console.log(imagem, tipoImagem)

            await createPub(formPub)
            onSucess?.()
        } catch (error) {
            onErro?.(error.response?.data?.mensagem || error.response?.data?.error || 'Não foi possível criar a publicação.')
            console.log(error)
        } finally {
            setEnviando(false)
        }
    }

    return (
        <div ref={modalRef} tabIndex={-1} aria-modal="true" aria-label="Modal de Criar Publicação" className="bg-[#fcfcfc] border border-[#e5e5e5] rounded-[16px] w-full max-w-[726px] max-h-[90vh] flex flex-col overflow-hidden font-poppins text-[#3c4043]">
            <header className="bg-white border-b border-[#e5e5e5] p-[32px] flex items-center justify-between shrink-0">
                <h2 className="text-[24px] font-semibold font-bricolage">Criar publicação</h2>
                <button type="button" onClick={onClickX} aria-label='Fechar modal de criação de publicação' className="size-[24px] cursor-pointer">
                    <img src={closeIcon} alt="" />
                </button>
            </header>

            <div className="flex flex-col gap-[24px] p-[32px] overflow-y-auto">
                <Campo label={<span>Título <span className='text-atencao'>*</span></span>} htmlFor="titulo-pub" erro={erroVisivel('titulo')}>
                    <input
                        id="titulo-pub"
                        value={dados.titulo}
                        required
                        aria-invalid={!!erroVisivel('titulo')}
                        onChange={alterar('titulo')}
                        onBlur={tocar('titulo')}
                        placeholder="Título"
                        className={`${inputBase} ${borda(erroVisivel('titulo'))} h-[48px] px-[16px] py-[10px]`}
                    />
                </Campo>

                <Campo label={<span>Conteúdo <span className='text-atencao'>*</span></span>} htmlFor="descricao-pub" erro={erroVisivel('descricao')}>
                    <textarea
                        id="descricao-pub"
                        value={dados.descricao}
                        required
                        aria-invalid={!!erroVisivel('descricao')}
                        onChange={alterar('descricao')}
                        onBlur={tocar('descricao')}
                        placeholder="Conteúdo"
                        className={`${inputBase} ${borda(erroVisivel('descricao'))} h-[90px] p-[16px] leading-[1.5] resize-none`}
                    />
                </Campo>

                <Campo label={<span>Selecionar até duas categorias <span className='text-atencao'>*</span> </span>} htmlFor="categoria-pub" erro={erroVisivel('categorias')}>
                    <SeletorCategoria id="categoria-pub" valor={dados.categorias} opcoes={CATEGORIAS} bloqueadas={categoriasBloqueadas(isUserLoggedIn()?.email)} onAlternar={alternarCategoria} erro={erroVisivel('categorias')} />             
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
                            id="expiracao-pub"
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
                        <button ref={botaoCalendarioRef} type="button" onClick={() => setCalendarioAberto((a) => !a)} aria-label="Escolher a data no calendário" aria-expanded={calendarioAberto} aria-haspopup="dialog" className="absolute right-[12px] top-1/2 -translate-y-1/2 p-[4px] cursor-pointer">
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

                <p className="text-[16px] font-medium">Informações adicionais <span className="text-[#6B6B6B]">(opcionais)</span></p>

                <div className="flex flex-col gap-[12px]">
                    <span id="rotulo-imagem-destaque" className="text-[14px] font-medium">Imagem de destaque</span>
                    <div role="radiogroup" aria-labelledby="rotulo-imagem-destaque" className="flex gap-[24px]">
                        <Radio aria-checked={tipoImagem === 'anexar'} label="Anexar imagem" checked={tipoImagem === 'anexar'} onClick={() => setTipoImagem('anexar')} />
                        <Radio aria-checked={tipoImagem === 'modelos'} label="Modelos do mural" checked={tipoImagem === 'modelos'} onClick={() => setTipoImagem('modelos')} />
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
                                        aria-label={modelo.alt}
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

                <Campo htmlFor="email-pub" label="E-mail" erro={erroVisivel('email')}>
                    <input id="email-pub" value={dados.email} onChange={alterar('email')} aria-invalid={!!erroVisivel('email')} onBlur={tocar('email')} placeholder="exemplo@email.com" className={`${inputBase} ${borda(erroVisivel('email'))} h-[48px] px-[16px] py-[10px]`} />
                </Campo>

                <Campo htmlFor="telefone-pub" label="Telefone/Celular">
                    <input
                        id="telefone-pub"
                        value={dados.telefone}
                        onChange={(e) => setDados((prev) => ({ ...prev, telefone: mascararTelefone(e.target.value) }))}
                        placeholder="(00) 00000-0000"
                        inputMode="tel"
                        maxLength={15}
                        className={`${inputBase} ${borda(false)} h-[48px] px-[16px] py-[10px]`}
                    />
                </Campo>

                <Campo htmlFor="link-pub" label="Link externo">
                    <input id="link-pub" value={dados.link} onChange={alterar('link')} placeholder="https://exemplo.com" className={`${inputBase} ${borda(false)} h-[48px] px-[16px] py-[10px]`} />
                </Campo>

                <div className="flex flex-col gap-[12px]">
                    <span className="text-[14px] font-medium">Anexar PDF</span>

                    {anexo ?
                        <UploadedFile file={anexo} onClickTrash={() => setAnexo(null)} />
                        : <Dropzone formatos="PDF" aceitos={['application/pdf']} arquivo={anexo} onArquivo={setAnexo} />
                    }
                </div>
            </div>

            <footer aria-label="Botões de cancelar e criar publicação" className="bg-white border-t border-[#e5e5e5] p-[32px] flex items-center justify-between shrink-0">
                <Button type="button" variant="text" className="h-[45px] text-[#3c4043]" onClick={onClickX}>Cancelar</Button>
                <Button type="button" variant="cta" className={`h-[45px]`} disabled={!formValido} loading={enviando} loadingText="Criando..." onClick={handleSubmit}>Criar publicação</Button>
            </footer>
        </div>
    )
}