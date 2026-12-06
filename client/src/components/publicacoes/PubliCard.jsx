import link2Icon from "../../assets/icons/link-2.svg"
import mailIcon from "../../assets/icons/mail.svg"
import phoneIcon from "../../assets/icons/phone.svg"
import Button from "../Button";
import copiarLink from "../../utils/copiarLink";
import timestampMsg from "../../utils/timestampMsg";
import viewObserver from "../../utils/viewObserver";
import isUserLoggedIn from "../../utils/auth";
import { useEffect, useRef, useState } from "react";
import { BiSolidFilePdf } from "react-icons/bi";
import { ArrowUpRight, Ellipsis, Megaphone, Pencil, Trash } from "lucide-react";
import CopiarLinkBtn from "./CopiarLinkBtn";
import ExcluirPubModal from "./ExcluirPubModal";
import Toast from "../toasts/Toast";
import PublicacaoEditForm from "./PublicacaoForm/PubEditForm";
import DenunciarPubModal from "../denuncias/DenunciarPubModal";
import { mapLetterColor } from "../../utils/corMoldura";
import modeloSistema from '../../assets/illustrations/modelos/modelo_sistema.png'
import modeloDesign from '../../assets/illustrations/modelos/modelo_design.png'
import modeloAudiovisual from '../../assets/illustrations/modelos/modelo_audiovisual.png'
import modeloJogo from '../../assets/illustrations/modelos/modelo_jogo.png'

/**
 * Para que serve: o cartão de uma publicação, como aparece no feed e na página da publicação.
 * Recebe: os dados da publicação (id, autor, criadoEm, titulo, descricao, categoria, imagem, link,
 *   email, telefone, anexo, qtdVisualizacoes, expiracao); variant="completo" mostra tudo aberto;
 *   somenteLeitura - esconde o menu de ações e o copiar link e não conta visualização (usado na
 *   análise de denúncias); className - classes extras.
 * Devolve: o <article> da publicação, com os modais de editar, excluir e denunciar quando abertos.
 * Ligações: usado em Feed, Destaques, pages/home/publicacao.jsx e DetalheDenuncia.jsx.
 */

const formatarDataExpiracao = (data) => {
  if (!data) return "";

  // Se vier como "YYYY-MM-DD", cria a data em UTC para não voltar 1 dia
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(data).trim());
  const dateObj = match
    ? new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])))
    : new Date(data);

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(dateObj);
};


export function PubliCard({ variant, id, autor, criadoEm, imagem, categoria, titulo, descricao, link,
  email, telefone, anexo, qtdVisualizacoes, expiracao, somenteLeitura = false, className = '' }) {

  const [pubData, setPubData] = useState({
    titulo: titulo,
    descricao: descricao,
    categoria: categoria,
    expiracao: expiracao,
    imagem: imagem,
    link: link,
    email: email,
    telefone: telefone,
    anexo: anexo
  })

  // Em modo só leitura (análise de denúncias) não há menu de ações, copiar link nem contagem de visualização
  const cardRef = viewObserver(id, !somenteLeitura)
  const [expandido, setExpandido] = useState(false)
  const descricaoRef = useRef(null)
  const menuRef = useRef(null);

<<<<<<< HEAD
=======
  const categoriasColors = {
    "Avisos Administrativos": {bg: "#FFFCDA", text: "#C6941C"},
    "Bolsas": {bg: "#E7EEFD", text: "#2A3FA0"},
    "Estágios": {bg: "#FEE5F2", text: "#C14B8A"},
    "Eventos": {bg: "#FCEBEC", text: "#8E131F"},
    "Comunidade": {bg: "#E2FAE9", text: "#277D41"},
    "Divulgação": {bg: "#F8F0FD", text: "#6C3382"}
  }

>>>>>>> development
  const modelos = {
    "sistema": modeloSistema,
    "design": modeloDesign,
    "audiovisual": modeloAudiovisual,
    "jogo": modeloJogo
  }

  function expandir() {
    setExpandido(true)
    requestAnimationFrame(() => descricaoRef.current?.focus())
  }

  const usuario = isUserLoggedIn();

  const [threeDotsClicked, setThreeDotsClicked] = useState(false)

  const [editarClicked, setEditarClicked] = useState(false)
  const [excluirClicked, setExcluirClicked] = useState(false)
  const [excluida, setExcluida] = useState(false)
  const [denunciarClicked, setDenunciarClicked] = useState(false)

  const [toastSucessoEdicao, setToastSucessoEdicao] = useState(false);
  const [toastSucessoExclusao, setToastSucessoExclusao] = useState(false);

  useEffect(() => {
    if (!threeDotsClicked) return;

    function handlePointerDown(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setThreeDotsClicked(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setThreeDotsClicked(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [threeDotsClicked]);

  return (
    <div>
      {!excluida &&
        <article ref={cardRef} tabIndex="0" aria-label={`Publicação ${pubData.titulo}`}
          className={`bg-white border border-[#e5e5e5] border-solid rounded-[16px] p-[20px] flex flex-col gap-[24px] items-start w-full text-[14px] font-poppins ${somenteLeitura ? '' : 'md:w-[778px] mb-[24px]'} ${className}`}
        >
          <div className="w-full flex justify-between items-start">
            <div className="flex gap-[12px]">
              <div aria-hidden="true" style={{ backgroundColor: mapLetterColor[autor[0].toLowerCase()].bg, color: mapLetterColor[autor[0].toLowerCase()].text }} className={`size-[40px] rounded-[50px] flex items-center justify-center [mask-image:url(assets/Molde.svg)] mask-contain mask-no-repeat`}> {autor[0].toUpperCase()} </div>
              <div tabIndex={0} className="flex flex-col justify-between">
                <span className="font-medium"> {autor} </span>
<<<<<<< HEAD
                <span role="text" aria-label={`Publicado ${timestampMsg(new Date(), new Date(criadoEm))}`}> {pubData.categoria.map((c, i) => c + ' · ')} Publicado {timestampMsg(new Date(), new Date(criadoEm))} </span>
=======
                <span role="text" className="flex" aria-label={`Publicado ${timestampMsg(new Date(), new Date(criadoEm))}`}> 
                   Publicado {timestampMsg(new Date(), new Date(criadoEm))} 
                </span>
>>>>>>> development
              </div>
            </div>

            <div ref={menuRef} className="relative flex gap-[24px] items-center">
              <div className="px-[12px] py-[6px] bg-[#FFF7EE] font-medium text-[12px] text-[#AA5C09] rounded-[50px]"> Expira em {formatarDataExpiracao(pubData.expiracao)} </div>
              {isUserLoggedIn() && !somenteLeitura && (
                <button
                  aria-expanded={threeDotsClicked}
                  aria-haspopup="menu"
                  onClick={() => setThreeDotsClicked(!threeDotsClicked)}
                  aria-label={`Mais opções para publicação ${pubData.titulo}`}
                >
                  <Ellipsis />
                </button>
              )}
              {threeDotsClicked && (usuario.usuario == autor ?
                (<div role="menu" className="absolute flex flex-col items-start right-0 top-[36px] w-[250px] bg-white rounded-[8px] shadow-lg shadow-black/20 overflow-hidden">
                  <button role="menuitem" onClick={() => { setEditarClicked(true); setThreeDotsClicked(false) }} className="w-full flex items-center gap-[8px] text-left px-[16px] py-[12px] hover:bg-[rgba(60,64,67,0.06)]">
                    <Pencil className="size-[14px]" />
                    <span className="text-[14px] relative top-[1px]"> Editar </span>
                  </button>
                  <button role="menuitem" onClick={() => { setExcluirClicked(true); setThreeDotsClicked(false) }} className="w-full flex items-center gap-[8px] text-left px-[16px] py-[12px] hover:bg-[rgba(60,64,67,0.06)] text-red-500">
                    <Trash className="size-[14px] stroke-red-500" />
                    <span className="text-[14px] relative top-[1px]"> Excluir </span>
                  </button>
                </div>) :
                (<div role="menu" className="absolute flex flex-col items-start right-0 top-[36px] w-[250px] bg-white rounded-[8px] shadow-lg shadow-black/20 overflow-hidden">
                  <button role="menuitem" onClick={() => { setDenunciarClicked(true); setThreeDotsClicked(false) }} className="w-full flex items-center gap-[8px] text-left px-[16px] py-[12px] hover:bg-[rgba(60,64,67,0.06)] text-red-500">
                    <Megaphone className="size-[14px] stroke-red-500" />
                    <span className="text-[14px] relative top-[1px]"> Denunciar </span>
                  </button>
                </div>))
              }
            </div>
          </div>

<<<<<<< HEAD
          <div className="flex flex-col gap-[24px] w-full">
            <h2 tabIndex={0} className="font-semibold leading-tight text-[16px] text-black">{pubData.titulo}</h2>
            <p ref={descricaoRef} tabIndex={0} className="font-medium leading-stitch text-[14px] text-[#3c4043] whitespace-pre-wrap">
              {((expandido || pubData.descricao.length < 60) || variant === "completo") ? pubData.descricao : `${pubData.descricao.slice(0, descricao.lastIndexOf(' ', 60))}... `}
              {(!expandido && variant !== "completo" && (pubData.descricao.length > 60 || pubData.link || pubData.email || pubData.telefone || pubData.anexo)) ? <button className="text-[#6b6b6b] font-medium hover:cursor-pointer" onClick={expandir}> mostrar mais </button> : ''}
=======
          <div className="flex flex-col gap-[16px] w-full">
            <div className="flex">
            {pubData.categoria.map((c) => 
              <span 
                  className="rounded-full px-[12px] py-[4px] flex justify-center items-center font-medium mr-[8px] text-[12px] w-fit" 
                  style={{backgroundColor: categoriasColors[c].bg, color: categoriasColors[c].text}}
              > 
                  {c} 
              </span>)
            } 
            </div>
            <h2 tabIndex={0} className="font-semibold leading-tight text-[16px] text-black">{pubData.titulo}</h2>
            <p ref={descricaoRef} tabIndex={0} className="font-medium leading-stitch text-[14px] text-[#3c4043] whitespace-pre-wrap">
              {((expandido || pubData.descricao.length < 60) || variant === "completo") ? pubData.descricao : `${pubData.descricao.slice(0, descricao.lastIndexOf(' ', 60))}... `}
              {(!expandido && variant !== "completo" && (pubData.descricao.length > 60 || pubData.link || pubData.email || pubData.telefone || pubData.anexo)) ? <button className="text-principal font-semibold hover:cursor-pointer" onClick={expandir}> mostrar mais </button> : ''}
>>>>>>> development
            </p>

            {(expandido || variant === "completo") && (pubData.link || pubData.email || pubData.telefone) ?
              <div className="flex flex-col gap-[24px]">
                <h3 tabIndex={0} className="font-semibold leading-none text-[14px] text-black"> Informações adicionais </h3>
                <div className="flex flex-col gap-[16px]">
                  {pubData.link ? <div tabIndex={0} className="flex items-center gap-[10px]">
                    <img aria-hidden="true" src={link2Icon} alt="Ícone de link externo:" className="size-[18px] rotate-135" />
                    <a href={pubData.link} className="underline" target="_blank" rel="noopener noreferrer"> {pubData.link} </a>
                  </div> : ''}

                  {pubData.email ? <div tabIndex={0} className="flex items-center gap-[10px]">
                    <img aria-hidden="true" src={mailIcon} alt="Ícone de e-mail:" className="size-[18px]" />
                    <span> {pubData.email} </span>
                  </div> : ''}

                  {pubData.telefone ? <div tabIndex={0} className="flex items-center gap-[10px]">
                    <img aria-hidden="true" src={phoneIcon} alt="Ícone de telefone:" className="size-[18px]" />
                    <span> {pubData.telefone} </span>
                  </div> : ''}
                </div>
              </div>
              : ''}

            {(expandido || variant === "completo") && (pubData.anexo) ?
              <div className="flex flex-col gap-[24px] w-full">
                <h3 className="font-semibold leading-none text-[14px] text-black"> Material anexado </h3>
                <a
                  href={pubData.anexo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex justify-between items-center w-full h-[66px] px-[24px] py-[16px] border border-[#e5e5e5] rounded-[8px]"
                >
                  <div className="flex items-center gap-[10px]">
                    <BiSolidFilePdf aria-hidden="true" size="24px" color="#EA4345" />
                    <div className="flex flex-col gap-[4px]">
                      <span> {pubData.anexo.titulo} </span>
                      <span className="text-[12px] text-[#6B6B6B]"> {pubData.anexo.tipo} · {pubData.anexo.tamanho}kb </span>
                    </div>
                  </div>
                  <ArrowUpRight size="18px" aria-hidden="true" /> <span className="sr-only">(abre em nova aba)</span>
                </a>
              </div>
              : ""}
          </div>

          {expandido && 
<<<<<<< HEAD
            <button onClick={() => setExpandido(false)} className="text-[#6b6b6b] font-medium hover:cursor-pointer">
=======
            <button onClick={() => setExpandido(false)} className="text-principal font-semibold hover:cursor-pointer">
>>>>>>> development
              mostrar menos
            </button>
          }

          {pubData.imagem && <div tabIndex={0} className="bg-[#e5e5e5] rounded-[16px] w-full min-h-[310px] shrink-0 overflow-hidden">
            <img src={pubData.imagem.url || modelos[pubData.imagem.modelo]} alt={`Imagem da publicação: ${pubData.titulo}`} className="size-full object-cover" />
          </div>}

          <hr className="w-full border-[#e5e5e5]" />

          <div className="w-full flex justify-between">
            <div className="flex items-center gap-[10px]">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6b6b6b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" /><circle cx="12" cy="12" r="3" /></svg>
              <span aria-label={`${qtdVisualizacoes} visualizações`} role="text" className="text-[#6b6b6b]"> {qtdVisualizacoes} visualizações </span>
            </div>
            {!somenteLeitura && <div className="flex gap-[12px]">
              <CopiarLinkBtn onClick={() => copiarLink(id)} />
            </div>}

          </div>

        </article>}

      {denunciarClicked &&
        <div className="bg-black/50 fixed z-20 h-full inset-0 flex items-center justify-center">
          <DenunciarPubModal pubId={id} onClickX={() => setDenunciarClicked(false)} />
        </div>}

      {editarClicked &&
        <div className="bg-black/50 fixed z-20 h-full inset-0 flex items-center justify-center">
          <PublicacaoEditForm 
            dadosPub={{ id, ...pubData }}
            onClickX={() => setEditarClicked(false)}
            onSucess={(dadosAtualizados) => {
                if (dadosAtualizados) {
                  setPubData((prev) => ({ ...prev, ...dadosAtualizados }));
                }
                setEditarClicked(false); 
                setToastSucessoEdicao(true); 
            }}
          />
        </div>}

      {excluirClicked &&
        <div className="bg-black/50 fixed z-20 h-full inset-0 flex items-center justify-center">
          <ExcluirPubModal pubId={id}
            onSucesso={() => { setExcluirClicked(false), setToastSucessoExclusao(true), setThreeDotsClicked(false), setExcluida(true) }}
            onClickX={() => setExcluirClicked(false)}
          />
        </div>}

      {toastSucessoExclusao && (
        <Toast
          titulo="Publicação Excluída"
          comIcone
          mensagem="Sua publicação foi excluída com sucesso do Mural SMD"
          onClose={() => { setToastSucessoExclusao(false) }}
        />
      )}

      {toastSucessoEdicao && (
        <Toast
          titulo="Publicação Alterada"
          comIcone
          mensagem="Sua publicação foi alterada com sucesso do Mural SMD"
          onClose={() => setToastSucessoEdicao(false)}
        />
      )}
    </div>
  );
}
