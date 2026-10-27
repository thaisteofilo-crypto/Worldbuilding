import * as React from "react"

import { cn } from "@/lib/utils"
import { Ilustracao, type NomeIlustracao } from "@/components/koru/ilustracao"

/*
 * Tela de estado global (P4, HEU-02): 404, erro e manutenção.
 * Uma ilustração em traço, uma frase e no máximo uma ação. Nada mais.
 */

export interface EstadoTelaProps {
  ilustracao: NomeIlustracao
  /** A frase da tela (vira o h1). */
  frase: string
  /** A única ação (um <Button> ou <Link> com aparência de botão). */
  acao?: React.ReactNode
  /** Conteúdo extra abaixo da ação (só a manutenção usa: textos em cache). */
  children?: React.ReactNode
  className?: string
}

export function EstadoTela({ ilustracao, frase, acao, children, className }: EstadoTelaProps) {
  return (
    <section
      data-slot="estado-tela"
      className={cn("site-container flex flex-col items-center pb-20 pt-10 text-center md:pb-32 md:pt-16", className)}
    >
      <Ilustracao nome={ilustracao} alt="" proporcao={1.6} prioridade className="max-w-[min(520px,100%)]" />
      <h1 className="mt-8 max-w-[22ch] font-serif text-title font-medium md:mt-10 md:text-title-lg">{frase}</h1>
      {acao && <div className="mt-8 w-full max-w-sm md:w-auto">{acao}</div>}
      {children}
    </section>
  )
}
