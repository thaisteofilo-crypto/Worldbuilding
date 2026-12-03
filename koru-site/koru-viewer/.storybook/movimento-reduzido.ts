/*
 * Alternância "Movimento: reduzido" da barra do Storybook (MOV-03).
 * Não imita as regras: liga as mesmas. Toda regra @media
 * (prefers-reduced-motion: reduce) das folhas carregadas (globals.css, CSS
 * modules e as variantes motion-reduce: do Tailwind) ganha o meio "all" e
 * passa a valer; window.matchMedia passa a responder "reduce" para quem lê
 * a preferência em JS (carrossel, quadro da página Movimento). Desligar
 * devolve tudo como estava. Para a medição oficial, use a emulação do
 * navegador (scripts/storybook-forma.mjs faz isso).
 */

const CONSULTA = /prefers-reduced-motion:\s*reduce/
const MARCA = "all"

let ligado = false
let observador: MutationObserver | null = null
const ouvintes = new Set<() => void>()
const matchMediaOriginal = typeof window !== "undefined" ? window.matchMedia.bind(window) : null

function percorrer(regras: CSSRuleList, fn: (r: CSSMediaRule) => void) {
  for (const r of Array.from(regras)) {
    if (r instanceof CSSMediaRule && CONSULTA.test(r.conditionText ?? r.media.mediaText)) fn(r)
    if ("cssRules" in r && (r as CSSGroupingRule).cssRules) percorrer((r as CSSGroupingRule).cssRules, fn)
  }
}

function aplicar() {
  for (const folha of Array.from(document.styleSheets)) {
    let regras: CSSRuleList
    try {
      regras = folha.cssRules
    } catch {
      continue // folha de outra origem
    }
    percorrer(regras, (r) => {
      const tem = Array.from(r.media).includes(MARCA)
      if (ligado && !tem) r.media.appendMedium(MARCA)
      if (!ligado && tem) r.media.deleteMedium(MARCA)
    })
  }
}

if (matchMediaOriginal) {
  window.matchMedia = (q: string) => {
    const real = matchMediaOriginal(q)
    if (!CONSULTA.test(q)) return real
    return new Proxy(real, {
      get(alvo, p) {
        if (p === "matches") return ligado || alvo.matches
        if (p === "addEventListener")
          return (tipo: string, cb: () => void, ...resto: unknown[]) => {
            if (tipo === "change") ouvintes.add(cb)
            return alvo.addEventListener(tipo, cb as EventListener, ...(resto as []))
          }
        if (p === "removeEventListener")
          return (tipo: string, cb: () => void, ...resto: unknown[]) => {
            if (tipo === "change") ouvintes.delete(cb)
            return alvo.removeEventListener(tipo, cb as EventListener, ...(resto as []))
          }
        const v = Reflect.get(alvo, p, alvo)
        return typeof v === "function" ? v.bind(alvo) : v
      },
    })
  }
}

export function definirMovimentoReduzido(valor: boolean) {
  const mudou = valor !== ligado
  ligado = valor
  aplicar()
  if (valor && !observador) {
    // CSS modules e folhas do Vite chegam depois: reaplica quando o <head> muda.
    observador = new MutationObserver(aplicar)
    observador.observe(document.head, { childList: true, subtree: true, characterData: true })
  } else if (!valor && observador) {
    observador.disconnect()
    observador = null
  }
  if (mudou) ouvintes.forEach((cb) => cb())
}
