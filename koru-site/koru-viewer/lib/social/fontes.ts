import "server-only"

import { readFile } from "node:fs/promises"
import { join } from "node:path"

/*
 * Fontes embutidas nas peças (SOC-01). Satori não lê woff2 nem fonte
 * variável, então public/og-fonts/ guarda instâncias estáticas em TTF
 * (Google Fonts, licença OFL): Newsreader 500 (título e frase), Bricolage
 * Grotesque 800 (marca) e Instrument Sans 400/600 (rótulos). Sem itálico.
 */

type Peso = 400 | 500 | 600 | 800

export interface FonteOg {
  name: string
  data: Buffer
  weight: Peso
  style: "normal"
}

const ARQUIVOS: { name: string; arquivo: string; weight: Peso }[] = [
  { name: "Newsreader", arquivo: "Newsreader-500.ttf", weight: 500 },
  { name: "Bricolage", arquivo: "Bricolage-800.ttf", weight: 800 },
  { name: "Instrument", arquivo: "InstrumentSans-400.ttf", weight: 400 },
  { name: "Instrument", arquivo: "InstrumentSans-600.ttf", weight: 600 },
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
