"use client"

import * as React from "react"
import { AspectRatio as AspectRatioPrimitive } from "radix-ui"

/*
 * Reserva a proporção do conteúdo antes de a imagem chegar (IDV-06: espaço
 * guardado, sem salto). Estrutura idêntica à do AspectRatio do
 * @overlens/legacy-components (Radix Root + data-slot); sem estilo próprio.
 * Para imagem de obra com legenda, prefira components/ui/imagem.tsx.
 */
function AspectRatio({ ...props }: React.ComponentProps<typeof AspectRatioPrimitive.Root>) {
  return <AspectRatioPrimitive.Root data-slot="aspect-ratio" {...props} />
}

export { AspectRatio }
