import * as React from "react"

import type { ImagemObra } from "@/lib/contracts"
import { cn } from "@/lib/utils"
import { Ilustracao } from "@/components/koru/ilustracao"
import { Empty, EmptyContent, EmptyDescription, EmptyMedia } from "@/components/ui/empty"

/*
 * Estado vazio de uma lista (HEU-02): ilustração em traço, 1 frase e no
 * máximo 1 ação. Diferente de EstadoTela (página inteira): aqui a frase
 * não é h1 e o bloco mora dentro da seção da lista.
 * Montado sobre as partes de components/ui/empty.tsx (Empty, EmptyMedia,
 * EmptyDescription, EmptyContent), na forma de um componente só (a regra
 * de 1 frase e 1 ação fica no tipo); os overrides abaixo devolvem o visual
 * de antes (sem padding lateral, sem flex-1, mídia em bloco).
 * A ilustração tem proporção fixa (1,6) com ou sem imagem: espaço
 * reservado, sem salto quando a imagem chega (IDV-06).
 */

interface EstadoVazioProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** A frase única do estado vazio. */
  frase: string
  /** No máximo uma ação (um <Button> ou <Link>). */
  acao?: React.ReactNode
  /** Imagem do slot "vazio", se a autora enviou uma; sem ela, o traço. */
  imagem?: ImagemObra | null
}

export function EstadoVazio({ frase, acao, imagem, className, ...props }: EstadoVazioProps) {
  return (
    <Empty
      data-slot="estado-vazio"
      className={cn("flex-none text-wrap p-0 py-10 md:p-0 md:py-10", className)}
      {...props}
    >
      <EmptyMedia className="mb-0 block w-full max-w-[min(420px,100%)]">
        <Ilustracao nome="vazio" alt="" imagem={imagem} proporcao={1.6} />
      </EmptyMedia>
      <EmptyDescription className="max-w-[32ch] text-pretty font-serif text-obra text-ink">{frase}</EmptyDescription>
      {acao && <EmptyContent className="block max-w-sm text-wrap md:w-auto">{acao}</EmptyContent>}
    </Empty>
  )
}
