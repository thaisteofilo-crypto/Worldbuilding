/*
 * Ponto de contato entre o campo de conversa da hero (components/home/
 * campo-conversa-hero.tsx) e o chat global (chat-global.tsx), sem que um
 * importe o outro: a hero fica leve e o ChatLeitura continua baixando só na
 * intenção (PERF-03).
 *
 * - `perguntarAoChat(pergunta)`: abre o painel do chat global já enviando
 *   a pergunta (evento na window; o chat global está sempre montado).
 * - `marcarHeroVisivel(v)`: um só ponto de entrada por tela. Enquanto o
 *   campo da hero está à vista, o círculo flutuante sai de cena.
 */

export const EVENTO_PERGUNTAR = "koru:perguntar"
export const EVENTO_PREPARAR = "koru:preparar-chat"

/** Intenção (focar, apontar, tocar o campo): o chat global já baixa o painel. */
export function prepararChat() {
  window.dispatchEvent(new Event(EVENTO_PREPARAR))
}

export interface PedidoPergunta {
  pergunta: string
  /** Quem recebe o foco quando a conversa fecha. */
  devolver: HTMLElement | null
}

export function perguntarAoChat(pergunta: string, devolver?: HTMLElement | null) {
  window.dispatchEvent(
    new CustomEvent<PedidoPergunta>(EVENTO_PERGUNTAR, { detail: { pergunta, devolver: devolver ?? null } })
  )
}

/* Visibilidade do campo da hero: store mínima para useSyncExternalStore. */
let heroVisivel = false
const ouvintes = new Set<() => void>()

export function marcarHeroVisivel(v: boolean) {
  if (heroVisivel === v) return
  heroVisivel = v
  ouvintes.forEach((f) => f())
}

export function assinarHero(f: () => void) {
  ouvintes.add(f)
  return () => {
    ouvintes.delete(f)
  }
}

export const lerHeroVisivel = () => heroVisivel
export const lerHeroVisivelServidor = () => false
