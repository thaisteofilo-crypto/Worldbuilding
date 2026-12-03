/*
 * Próximo passo do fim do texto (R6, FLX-01, HEU-13). Função pura: sem
 * React, sem servidor. Usada pelo FimDeTexto e pelo teste
 * scripts/r6/teste-proximo-passo.mts (imports relativos para rodar no jiti).
 *
 * Segue a ordem de lançamento da autora, Bíblia → contos → livro:
 * - Mundo → a 1ª parte da Bíblia no ar;
 * - parte N da Bíblia → parte N+1 no ar; fim da Bíblia → o 1º conto no ar;
 * - conto → o próximo conto no ar; fim dos contos → o livro, se o capítulo 1
 *   estiver no ar;
 * - capítulo → o próximo capítulo no ar (o epílogo é o último);
 * - epílogo → os contos (ou a Bíblia), para continuar no mundo.
 * Obra fora de `publicados` NUNCA vira link (a página dela é 404): no lugar
 * entra "em-breve", com uma frase do que vem, sem data inventada.
 */

import type { Obra } from "../../lib/contracts"
import { CATALOGO, MUNDO } from "../../lib/navigation"

export type PassoSeguinte =
  | { tipo: "obra"; obra: Obra; frase: string }
  | { tipo: "em-breve"; frase: string; aviso: string }
  | { tipo: "fim"; frase: string }

/** Sem o conjunto, tudo conta como no ar (stories, tabela de verdade). */
const noAr = (publicados: ReadonlySet<string> | undefined) => (o: Obra) => !publicados || publicados.has(o.slug)

const AVISO_CONTOS = "Os contos começam a sair depois da Bíblia."
const AVISO_LIVRO = "O livro começa a sair depois dos contos, capítulo a capítulo."

export function proximoPasso(obra: Obra, publicados?: ReadonlySet<string>): PassoSeguinte {
  const disponivel = noAr(publicados)
  const primeiroConto = CATALOGO.contos.find(disponivel)
  const livro = CATALOGO.livro[0]
  const livroNoAr = disponivel(livro)
  switch (obra.tipo) {
    case "mundo": {
      const parte = CATALOGO.biblia.find(disponivel)
      if (parte) return { tipo: "obra", obra: parte, frase: "Agora, a Bíblia, parte a parte." }
      if (primeiroConto) return { tipo: "obra", obra: primeiroConto, frase: "Agora, os contos." }
      if (livroNoAr) return { tipo: "obra", obra: livro, frase: "Agora, o livro." }
      return { tipo: "em-breve", frase: "Fim deste texto.", aviso: "A Bíblia começa a sair em partes." }
    }
    case "biblia": {
      const i = CATALOGO.biblia.findIndex((o) => o.slug === obra.slug)
      const proxima = CATALOGO.biblia.slice(i + 1).find(disponivel)
      if (proxima) return { tipo: "obra", obra: proxima, frase: "Fim desta parte." }
      const faltam = CATALOGO.biblia.slice(i + 1).length > 0
      if (faltam) return { tipo: "em-breve", frase: "Fim desta parte.", aviso: "A próxima parte da Bíblia ainda não foi publicada." }
      if (primeiroConto) return { tipo: "obra", obra: primeiroConto, frase: "Fim da Bíblia. Agora, os contos." }
      if (livroNoAr) return { tipo: "obra", obra: livro, frase: "Fim da Bíblia. Agora, o livro." }
      return { tipo: "em-breve", frase: "Fim da Bíblia.", aviso: AVISO_CONTOS }
    }
    case "conto": {
      const i = CATALOGO.contos.findIndex((o) => o.slug === obra.slug)
      const depois = CATALOGO.contos.slice(i + 1)
      const proximo = depois.find(disponivel)
      if (proximo) return { tipo: "obra", obra: proximo, frase: "Fim do conto." }
      if (depois.length > 0) {
        return { tipo: "em-breve", frase: "Fim do conto.", aviso: "O próximo conto ainda não foi publicado." }
      }
      if (livroNoAr) return { tipo: "obra", obra: livro, frase: "Fim dos contos. Agora, o livro." }
      return { tipo: "em-breve", frase: "Fim dos contos.", aviso: AVISO_LIVRO }
    }
    case "capitulo": {
      const proximo = CATALOGO.livro.find((o) => o.ordem === obra.ordem + 1)
      if (proximo && disponivel(proximo)) return { tipo: "obra", obra: proximo, frase: "Fim do capítulo." }
      return {
        tipo: "em-breve",
        frase: "Fim do capítulo.",
        aviso: "O livro sai aos poucos. O próximo capítulo ainda não foi publicado.",
      }
    }
    case "epilogo": {
      // Fim do livro: o caminho continua no mundo (HEU-13), nunca acaba em "Voltar".
      if (primeiroConto) return { tipo: "obra", obra: primeiroConto, frase: "Fim do livro. Os contos contam o que veio antes." }
      return { tipo: "obra", obra: MUNDO, frase: "Fim do livro. A Bíblia guarda o resto do mundo." }
    }
    default:
      return { tipo: "fim", frase: "Fim deste texto." }
  }
}

/** Todos os destinos que o fim do texto pode oferecer como link (para testes). */
export function hrefDoPasso(passo: PassoSeguinte): string | null {
  return passo.tipo === "obra" ? passo.obra.href : null
}
