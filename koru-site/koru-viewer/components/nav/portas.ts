/*
 * Portas de leitura do cabeçalho e do menu (R6, FLX-01, PAR-04).
 * Ordem de lançamento da autora: Bíblia → Contos → Livro, e Perguntas por
 * último. Contos e Livro só entram quando há algo no ar (o servidor lê o
 * catálogo publicado e passa `PortasEditoriais`); sem nada publicado o item
 * some, nunca vira link para 404 nem compete com o que já está disponível.
 *
 * Destinos (PAR-04: nenhuma porta repete a ação principal de uma tela):
 * - Bíblia → /mundo (entrada do mundo);
 * - Contos → /#contos, o passo "Contos" da home, que é o índice do caminho
 *   (diz quantos há, a ordem e por onde começar), e não o 1º conto direto;
 * - Livro → o 1º capítulo no ar.
 */

export interface PortasEditoriais {
  /** Há conto no ar. */
  contos: boolean
  /** Rota do 1º capítulo no ar; null se o livro ainda não saiu. */
  livro: string | null
}

/** Sem informação do servidor (stories, telas soltas): o catálogo estático, tudo no ar. */
export const PORTAS_PADRAO: PortasEditoriais = { contos: true, livro: "/livro/01" }

export interface Porta {
  href: string
  rotulo: string
  /** Rotas em que a porta conta como atual. */
  prefixos: readonly string[]
}

export const HREF_CONTOS = "/#contos"

/** As portas de leitura, na ordem de lançamento, filtradas pelo que está no ar. */
export function portasDeLeitura(p: PortasEditoriais): Porta[] {
  const lista: (Porta | null)[] = [
    { href: "/mundo", rotulo: "Bíblia", prefixos: ["/mundo", "/biblia", "/personagens"] },
    p.contos ? { href: HREF_CONTOS, rotulo: "Contos", prefixos: ["/contos"] } : null,
    p.livro ? { href: p.livro, rotulo: "Livro", prefixos: ["/livro"] } : null,
  ]
  return lista.filter((x): x is Porta => x !== null)
}

/* "Perguntas" abre a conversa completa em /conversar (dez/26, pedido da
 * autora); /perguntas-ao-mundo redireciona para lá (next.config.mjs). */
export const PORTA_PERGUNTAS: Porta = {
  href: "/conversar",
  rotulo: "Perguntas",
  prefixos: ["/conversar", "/perguntas-ao-mundo"],
}

export function portaAtiva(pathname: string, prefixos: readonly string[]): boolean {
  return prefixos.some((p) => pathname === p || pathname.startsWith(`${p}/`))
}
