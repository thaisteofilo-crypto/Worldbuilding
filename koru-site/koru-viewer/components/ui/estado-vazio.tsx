import * as React from "react"

import type { ImagemObra } from "@/lib/contracts"
import { cn } from "@/lib/utils"
import { Ilustracao } from "@/components/koru/ilustracao"

/*
 * Estado vazio de uma lista (HEU-02): ilustração em traço, 1 frase e no
 * máximo 1 ação. Diferente de EstadoTela (página inteira): aqui a frase
 * não é h1 e o bloco mora dentro da seção da lista.
 */

interface EstadoVazioProps {
  /** A frase única do estado vazio. */
  frase: string
  /** No máximo uma ação (um <Button> ou <Link>). */
  acao?: React.ReactNode
  /** Imagem do slot "vazio", se a autora enviou uma; sem ela, o traço. */
  imagem?: ImagemObra | null
  className?: string
}

export function EstadoVazio({ frase, acao, imagem, className }: EstadoVazioProps) {
  return (
    <div data-slot="estado-vazio" className={cn("flex flex-col items-center gap-6 py-10 text-center", className)}>
      <Ilustracao nome="vazio" alt="" imagem={imagem} proporcao={1.6} className="max-w-[min(420px,100%)]" />
      <p className="max-w-[32ch] font-serif text-obra">{frase}</p>
      {acao && <div className="w-full max-w-sm md:w-auto">{acao}</div>}
    </div>
  )
}
