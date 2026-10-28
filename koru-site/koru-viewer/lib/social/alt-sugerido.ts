/*
 * Texto alternativo sugerido das peças (SOC-01 og:image:alt; SOC-02 copiado
 * junto com o link). Descreve o que se vê, em uma frase, sem jargão:
 * o grafismo Doppler (modelo e cor), o título, de quem é e a frase, se houver.
 */

// só tipos: o gerador Doppler não entra no bundle do cliente (gerar-post usa este arquivo)
import type { CorDoppler, ModeloDoppler } from "@/lib/grafismo/doppler"
import { grafismoDe } from "@/lib/grafismo/mapa"

import { nomePersonagem, type PecaBase } from "./peca"

/** Nomes dos modelos (espelham MODELOS de lib/grafismo/doppler.ts). */
const NOME_MODELO: Record<ModeloDoppler, string> = {
  1: "esfera dipolar",
  2: "lente horizontal",
  3: "losango",
  4: "X xadrez",
  5: "funil de ondas",
  6: "ampulheta",
  7: "ondulação central",
  8: "ondas deslocadas",
}

/** Nome legível das cores da série Doppler (07). */
const NOME_COR: Record<CorDoppler, string> = {
  "salmao-marrom": "salmão e marrom",
  ocre: "ocre",
  amarelo: "amarelo",
  coral: "coral",
  "ocre-ceu": "ocre e azul-céu",
  "salvia-floresta": "sálvia e verde-floresta",
  rosa: "rosa",
  "rosa-ameixa": "rosa e ameixa",
  branco: "branco",
}

export function altSugerido(peca: PecaBase, frase?: string | null): string {
  const g = grafismoDe(peca.chave)
  const capa = `grafismo Doppler “${NOME_MODELO[g.modelo]}” em listras ${NOME_COR[g.cor]} sobre preto`
  const nome = nomePersonagem(peca.personagem)
  const de = peca.credito ? ` (${peca.credito})` : nome ? `, com ${nome}` : ""
  const partes = [
    `Korú, ${peca.rotulo.toLowerCase()}: “${peca.titulo}”${de}.`,
    `Ao lado, ${capa}.`,
  ]
  if (frase && frase.trim()) partes.push(`Frase: “${frase.trim()}”`)
  return partes.join(" ")
}
