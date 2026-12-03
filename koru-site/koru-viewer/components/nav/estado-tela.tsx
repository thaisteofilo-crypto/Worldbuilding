import * as React from "react"

import type { ImagemObra } from "@/lib/contracts"
import { cn } from "@/lib/utils"
import { Ilustracao, type NomeIlustracao } from "@/components/koru/ilustracao"

/*
 * Tela de estado global (P4, HEU-02; R6: HIE-01/03): 404, erro e manutenção.
 * Ordem = importância: a frase (h1, o que aconteceu), uma linha de apoio (o
 * que fazer), a única ação e, por último, o espaço de imagem (IDV-06), ao
 * lado no desktop e abaixo no celular: a imagem nunca vem antes do título.
 */

interface EstadoTelaProps {
  ilustracao: NomeIlustracao
  /** Imagem do slot, buscada no servidor (404 e manutenção); sem ela, placeholder. */
  imagem?: ImagemObra | null
  /** A frase da tela (vira o h1). */
  frase: string
  /** Linha de apoio: o que aconteceu ou o que fazer agora. */
  apoio?: string
  /** A única ação (um <Button> ou <BotaoLink>). */
  acao?: React.ReactNode
  /** Conteúdo extra abaixo da ação (só a manutenção usa: textos em cache). */
  children?: React.ReactNode
  className?: string
}

export function EstadoTela({ ilustracao, imagem, frase, apoio, acao, children, className }: EstadoTelaProps) {
  return (
    <section
      data-slot="estado-tela"
      className={cn(
        "site-container grid items-start gap-10 pb-20 pt-10 md:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] md:gap-16 md:pb-32 md:pt-16",
        className
      )}
    >
      <div className="flex min-w-0 flex-col items-start">
        <h1 className="max-w-[22ch] text-balance font-display text-leitura-titulo font-light">{frase}</h1>
        {apoio && <p className="mt-4 max-w-[40ch] text-pretty font-serif text-obra">{apoio}</p>}
        {acao && <div className="mt-8 w-full max-w-sm md:w-auto">{acao}</div>}
        {children}
      </div>
      {/* Sem `prioridade` (PERF-02): o not-found do leitor viaja no payload de
          toda página, e um <img fetchPriority="high"> ali vira preload no
          <head> de todas elas, disputando banda com o LCP de verdade. */}
      <Ilustracao nome={ilustracao} alt="" imagem={imagem} proporcao={1.6} className="w-full max-w-[min(520px,100%)]" />
    </section>
  )
}
