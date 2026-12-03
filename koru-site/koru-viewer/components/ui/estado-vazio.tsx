import * as React from "react"

import type { ImagemObra } from "@/lib/contracts"
import { cn } from "@/lib/utils"
import { Ilustracao } from "@/components/koru/ilustracao"

/*
 * Estado vazio de uma lista (HEU-02): ilustração em traço, 1 frase e no
 * máximo 1 ação. Diferente de EstadoTela (página inteira): aqui a frase
 * não é h1 e o bloco mora dentro da seção da lista.
 * Base: Empty do shadcn (new-york-v4), na forma de um componente só (a
 * regra de 1 frase e 1 ação fica no tipo): mesmos data-slot das partes
 * (empty-media, empty-description, empty-content) para teste e estilo.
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
    <div data-slot="estado-vazio" className={cn("flex flex-col items-center gap-6 py-10 text-center", className)} {...props}>
      <div data-slot="empty-media" className="w-full max-w-[min(420px,100%)]">
        <Ilustracao nome="vazio" alt="" imagem={imagem} proporcao={1.6} />
      </div>
      <p data-slot="empty-description" className="max-w-[32ch] text-pretty font-serif text-obra">
        {frase}
      </p>
      {acao && (
        <div data-slot="empty-content" className="w-full max-w-sm md:w-auto">
          {acao}
        </div>
      )}
    </div>
  )
}
