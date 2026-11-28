import { useEffect, useRef } from "react";
import { incrementarVisualizacao } from "../services/incrementarVisualizacao";

/**
 * Para que serve: conta uma visualização quando a publicação aparece pelo menos 70% na tela.
 * Recebe: id - id da publicação; ativo - false para não contar (a análise de denúncias do CA
 *   mostra a publicação sem contar visualização).
 * Devolve: a ref que deve ir no elemento da publicação.
 * Ligações: usado no PubliCard; envia a contagem por services/incrementarVisualizacao.js.
 */
export default function viewObserver(id, ativo = true){
    const ElemRef = useRef(null);
    const jaVisto = useRef(false);

    useEffect(() => {
        if (!ativo) return
        const observer = new IntersectionObserver(
            async ([entry]) => {
              if (entry.isIntersecting && !jaVisto.current) {
                jaVisto.current = true
    
                try {
                    await incrementarVisualizacao({ id })
                } catch (error) {
                    console.error("Erro ao atualizar visualizações:", error)
                }
                observer.disconnect()
              }
            }, {
              threshold: 0.7
            }
          )
    
          if (ElemRef.current) observer.observe(ElemRef.current)
    
          return () => observer.disconnect()
      }, [id, ativo])

      return ElemRef;
}