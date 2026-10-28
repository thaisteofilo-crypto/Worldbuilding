import * as React from "react"

import type { ImagemObra } from "@/lib/contracts"
import { cn } from "@/lib/utils"
import { Ilustracao, type NomeIlustracao } from "@/components/koru/ilustracao"

/*
 * Tela de estado global (P4, HEU-02): 404, erro e manutenção.
 * Um espaço de imagem (IDV-06), uma frase e no máximo uma ação. Nada mais.
 */

interface EstadoTelaProps {
  ilustracao: NomeIlustracao
  /** Imagem do slot, buscada no servidor (404 e manutenção); sem ela, placeholder. */
  imagem?: ImagemObra | null
  /** A frase da tela (vira o h1). */
  frase: string
  /** A única ação (um <Button> ou <Link> com aparência de botão). */
  acao?: React.ReactNode
  /** Conteúdo extra abaixo da ação (só a manutenção usa: textos em cache). */
  children?: React.ReactNode
  className?: string
}

export function EstadoTela({ ilustracao, imagem, frase, acao, children, className }: EstadoTelaProps) {
  return (
    <section
      data-slot="estado-tela"
      className={cn("site-container flex flex-col items-start pb-20 pt-10 md:pb-32 md:pt-16", className)}
    >
      {/* Sem `prioridade` (PERF-02): o not-found do leitor viaja no payload de
          toda página, e um <img fetchPriority="high"> ali vira preload no
          <head> de todas elas, disputando banda com o LCP de verdade. */}
      <Ilustracao nome={ilustracao} alt="" imagem={imagem} proporcao={1.6} className="max-w-[min(520px,100%)]" />
      <h1 className="mt-8 max-w-[22ch] font-serif text-title font-medium md:mt-10 md:text-title-lg">{frase}</h1>
      {acao && <div className="mt-8 w-full max-w-sm md:w-auto">{acao}</div>}
      {children}
    </section>
  )
}
