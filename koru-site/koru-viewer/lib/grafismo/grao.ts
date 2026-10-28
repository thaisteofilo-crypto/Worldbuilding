import "server-only"

import { readFileSync } from "node:fs"
import { join } from "node:path"

/*
 * Grão para os PNG do next/og: Satori/resvg não aplicam feTurbulence nem
 * mix-blend, então o grão entra como tile PNG (scripts/gerar-grao.mjs) numa
 * camada por cima do grafismo. Lido uma vez.
 */

export const TILE_GRAO = 256

let uri: string | null = null
export function graoDataUri(): string {
  if (!uri) {
    const png = readFileSync(join(process.cwd(), "public", "grafismos", "grao.png"))
    uri = `data:image/png;base64,${png.toString("base64")}`
  }
  return uri
}

/** Estilo da camada de grão (posicionada sobre o retângulo dado). */
export function estiloGrao(x: number, y: number, w: number, h: number, opacidade = 0.22) {
  return {
    position: "absolute" as const,
    left: x,
    top: y,
    width: w,
    height: h,
    backgroundImage: `url(${graoDataUri()})`,
    backgroundSize: `${TILE_GRAO}px ${TILE_GRAO}px`,
    backgroundRepeat: "repeat",
    opacity: opacidade,
  }
}
