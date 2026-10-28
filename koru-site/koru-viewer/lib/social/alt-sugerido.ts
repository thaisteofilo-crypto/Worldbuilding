/*
 * Texto alternativo sugerido das peças (SOC-01 og:image:alt; SOC-02 copiado
 * junto com o link). Descreve o que se vê, em uma frase, sem jargão:
 * o grafismo da série Faixas (degradê no par de cores da obra, fundo claro),
 * o título, de quem é e a frase, se houver.
 */

// só o mapa de cores: o gerador não entra no bundle do cliente (gerar-post usa este arquivo)
import { coresDe, type TokenCor } from "@/lib/grafismo/mapa"

import { nomePersonagem, type PecaBase } from "./peca"

/** Nome legível de cada cor da marca (tokens de app/globals.css). */
const NOME_COR: Record<TokenCor, string> = {
  paper: "papel",
  ink: "preto",
  "ink-soft": "grafite",
  "mist-50": "névoa",
  "mist-100": "névoa",
  "mist-200": "verde-névoa",
  coral: "coral",
  pinho: "verde-pinho",
  amarelo: "amarelo",
  "rosa-palido": "rosa-pálido",
  petroleo: "azul-petróleo",
  azul: "azul",
  oru: "dourado",
  temu: "lilás",
  bomi: "lilás-claro",
  solido: "ameixa escuro",
  azulfrio: "azul-frio",
}

export function altSugerido(peca: PecaBase, frase?: string | null): string {
  const [a, b] = coresDe(peca.chave)
  const cores = NOME_COR[a] === NOME_COR[b] ? NOME_COR[a] : `${NOME_COR[a]} e ${NOME_COR[b]}`
  const capa = `grafismo em faixas e degradê de ${cores} sobre fundo claro, com grão`
  const nome = nomePersonagem(peca.personagem)
  const de = peca.credito ? ` (${peca.credito})` : nome ? `, com ${nome}` : ""
  const partes = [
    `Korú, ${peca.rotulo.toLowerCase()}: “${peca.titulo}”${de}.`,
    `Ao lado, ${capa}.`,
  ]
  if (frase && frase.trim()) partes.push(`Frase: “${frase.trim()}”`)
  return partes.join(" ")
}
