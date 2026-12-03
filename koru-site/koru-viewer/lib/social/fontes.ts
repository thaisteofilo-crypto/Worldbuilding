import "server-only"

import { readFile } from "node:fs/promises"
import { join } from "node:path"

/*
 * Fontes embutidas nas peças (SOC-01). Satori não lê woff2 nem fonte
 * variável, então public/og-fonts/ guarda instâncias estáticas em TTF
 * (Google Fonts, licença OFL): Inter 400, 500, 600 e 800. Sem itálico.
 */

type Peso = 400 | 500 | 600 | 800

interface FonteOg {
  name: string
  data: Buffer
  weight: Peso
  style: "normal"
}

const ARQUIVOS: { name: string; arquivo: string; weight: Peso }[] = [
  { name: "Inter", arquivo: "Inter-400.ttf", weight: 400 },
  { name: "Inter", arquivo: "Inter-500.ttf", weight: 500 },
  { name: "Inter", arquivo: "Inter-600.ttf", weight: 600 },
  { name: "Inter", arquivo: "Inter-800.ttf", weight: 800 },
]

let carregando: Promise<FonteOg[]> | null = null

export function fontesOg(): Promise<FonteOg[]> {
  carregando ??= Promise.all(
    ARQUIVOS.map(async ({ name, arquivo, weight }) => ({
      name,
      weight,
      style: "normal" as const,
      data: await readFile(join(process.cwd(), "public", "og-fonts", arquivo)),
    }))
  ).catch((erro) => {
    carregando = null
    throw erro
  })
  return carregando
}
