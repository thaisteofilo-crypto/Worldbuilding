/*
 * Texto alternativo sugerido das peças (SOC-01 og:image:alt; SOC-02 copiado
 * junto com o link). Descreve o que se vê, em uma frase, sem jargão:
 * a capa (duas cores em faixas), o título, de quem é e a frase, se houver.
 */

import { nomeDaCor } from "./cores"
import { nomePersonagem, type PecaBase } from "./peca"

export function altSugerido(peca: PecaBase, frase?: string | null): string {
  const [a, b] = peca.cores.map(nomeDaCor)
  const capa =
    a === b ? `capa granulada em ${a}` : `capa granulada em faixas ${a} e ${b}`
  const nome = nomePersonagem(peca.personagem)
  const de = peca.credito ? ` (${peca.credito})` : nome ? `, com ${nome}` : ""
  const partes = [
    `Korú, ${peca.rotulo.toLowerCase()}: “${peca.titulo}”${de}.`,
    `Ao lado, ${capa}.`,
  ]
  if (frase && frase.trim()) partes.push(`Frase: “${frase.trim()}”`)
  return partes.join(" ")
}
