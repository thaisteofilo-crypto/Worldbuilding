"use client"

/*
 * Arrastar o chat (gatilho e janela) para onde a leitora quiser.
 * Ponteiro (mouse, toque, caneta) pela alça; um toque que anda menos de 6px
 * continua sendo clique. Durante o arrasto a borda cede um pouco (elástico);
 * ao soltar, assenta dentro da tela (safe-area e mini-player) em 200ms
 * ease-out. Sob prefers-reduced-motion: sem elástico e sem transição.
 * A posição fica no localStorage, por aparelho (estreito ou largo).
 * Teclado: `mover(dx, dy)` em passos; `resetar()` volta ao canto (CSS).
 */

import * as React from "react"

export type Posicao = { x: number; y: number }

const MARGEM = 12
const LIMIAR = 6
const ELASTICO = 0.25
const PREFIXO = "koru-chat-pos:"

const calmo = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
const aparelho = () => (window.innerWidth < 768 ? "estreito" : "largo")

/** Safe-area e mini-player em px, medidos por uma sonda com env() e --player-h. */
function bordas() {
  const sonda = document.createElement("div")
  sonda.style.cssText =
    "position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) calc(env(safe-area-inset-bottom) + var(--player-h, 0px)) env(safe-area-inset-left)"
  document.body.appendChild(sonda)
  const c = getComputedStyle(sonda)
  const b = {
    topo: parseFloat(c.paddingTop) || 0,
    direita: parseFloat(c.paddingRight) || 0,
    base: parseFloat(c.paddingBottom) || 0,
    esquerda: parseFloat(c.paddingLeft) || 0,
  }
  sonda.remove()
  return b
}

function faixa(el: HTMLElement) {
  const b = bordas()
  const r = el.getBoundingClientRect()
  const vw = document.documentElement.clientWidth
  const vh = window.innerHeight
  return {
    x0: MARGEM + b.esquerda,
    x1: Math.max(MARGEM + b.esquerda, vw - r.width - MARGEM - b.direita),
    y0: MARGEM + b.topo,
    y1: Math.max(MARGEM + b.topo, vh - r.height - MARGEM - b.base),
  }
}

const prender = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const ceder = (v: number, a: number, b: number) => (v < a ? a - (a - v) * ELASTICO : v > b ? b + (v - b) * ELASTICO : v)

function ler(chave: string): Posicao | null {
  try {
    const v = JSON.parse(window.localStorage.getItem(PREFIXO + chave + ":" + aparelho()) ?? "null") as Posicao | null
    return v && Number.isFinite(v.x) && Number.isFinite(v.y) ? v : null
  } catch {
    return null
  }
}

function gravar(chave: string, p: Posicao | null) {
  try {
    const k = PREFIXO + chave + ":" + aparelho()
    if (p) window.localStorage.setItem(k, JSON.stringify(p))
    else window.localStorage.removeItem(k)
  } catch {
    /* sem armazenamento: a posição vale só nesta visita */
  }
}

export function useArrastar<T extends HTMLElement>(chave: string, ativo = true) {
  const ref = React.useRef<T | null>(null)
  const [pos, setPos] = React.useState<Posicao | null>(null)
  const [arrastando, setArrastando] = React.useState(false)
  const [assentando, setAssentando] = React.useState(false)
  /** Andou além do limiar no último gesto: o clique que vem a seguir é engolido. */
  const moveu = React.useRef(false)
  const inicio = React.useRef<{ px: number; py: number; x: number; y: number; id: number } | null>(null)
  const ultima = React.useRef<Posicao | null>(null)

  const assentar = React.useCallback(
    (p: Posicao | null, salvar: boolean) => {
      const el = ref.current
      let alvo = p
      if (el && p) {
        const f = faixa(el)
        alvo = { x: prender(p.x, f.x0, f.x1), y: prender(p.y, f.y0, f.y1) }
      }
      if (!calmo()) {
        setAssentando(true)
        window.setTimeout(() => setAssentando(false), 220)
      }
      setPos(alvo)
      if (salvar) gravar(chave, alvo)
    },
    [chave]
  )

  // Posição guardada ao montar (ou ao abrir a janela), já presa na tela de agora.
  React.useEffect(() => {
    if (!ativo) return
    const quadro = window.requestAnimationFrame(() => {
      const guardada = ler(chave)
      if (guardada) assentar(guardada, false)
    })
    const aoRedimensionar = () => setPos((p) => {
      const el = ref.current
      if (!p || !el) return p
      const f = faixa(el)
      return { x: prender(p.x, f.x0, f.x1), y: prender(p.y, f.y0, f.y1) }
    })
    window.addEventListener("resize", aoRedimensionar)
    return () => {
      window.cancelAnimationFrame(quadro)
      window.removeEventListener("resize", aoRedimensionar)
    }
  }, [ativo, chave, assentar])

  /** Ouvintes do gesto em curso, na janela (removidos ao soltar ou desmontar). */
  const soltar = React.useRef<(() => void) | null>(null)
  React.useEffect(() => () => soltar.current?.(), [])

  const andar = React.useCallback((e: PointerEvent) => {
    const i = inicio.current
    const el = ref.current
    if (!i || !el || e.pointerId !== i.id) return
    const dx = e.clientX - i.px
    const dy = e.clientY - i.py
    if (!moveu.current) {
      if (Math.hypot(dx, dy) < LIMIAR) return
      moveu.current = true
      setArrastando(true)
    }
    const f = faixa(el)
    const solta = calmo() ? prender : ceder
    ultima.current = { x: solta(i.x + dx, f.x0, f.x1), y: solta(i.y + dy, f.y0, f.y1) }
    setPos(ultima.current)
  }, [])

  const terminar = React.useCallback(
    (e: PointerEvent) => {
      const i = inicio.current
      if (!i || e.pointerId !== i.id) return
      inicio.current = null
      soltar.current?.()
      if (!moveu.current) return
      setArrastando(false)
      if (ultima.current) assentar(ultima.current, true)
    },
    [assentar]
  )

  /*
   * O gesto segue na janela, não no elemento: um mouse rápido sai do círculo
   * de 48px já no primeiro movimento e o elemento deixaria de ouvir. Sem
   * captura de ponteiro, o clique de um toque parado continua no botão.
   */
  const onPointerDown = React.useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      const el = ref.current
      if (!el || e.button !== 0) return
      // Campos e botões internos (fechar, mover) não começam arrasto na janela.
      if (e.currentTarget !== e.target && (e.target as HTMLElement).closest("input, textarea, a, [data-nao-arrasta]")) return
      const r = el.getBoundingClientRect()
      inicio.current = { px: e.clientX, py: e.clientY, x: r.left, y: r.top, id: e.pointerId }
      moveu.current = false
      soltar.current?.()
      window.addEventListener("pointermove", andar)
      window.addEventListener("pointerup", terminar)
      window.addEventListener("pointercancel", terminar)
      soltar.current = () => {
        window.removeEventListener("pointermove", andar)
        window.removeEventListener("pointerup", terminar)
        window.removeEventListener("pointercancel", terminar)
        soltar.current = null
      }
    },
    [andar, terminar]
  )

  /** Engole o clique que encerra um arrasto (use em onClickCapture). */
  const onClickCapture = React.useCallback((e: React.MouseEvent) => {
    if (!moveu.current) return
    moveu.current = false
    e.preventDefault()
    e.stopPropagation()
  }, [])

  const mover = React.useCallback(
    (dx: number, dy: number) => {
      const el = ref.current
      if (!el) return
      const r = el.getBoundingClientRect()
      assentar({ x: r.left + dx, y: r.top + dy }, true)
    },
    [assentar]
  )

  const resetar = React.useCallback(() => assentar(null, true), [assentar])

  const estilo: React.CSSProperties | undefined = pos
    ? {
        left: pos.x,
        top: pos.y,
        right: "auto",
        bottom: "auto",
        transform: "none",
        translate: "none",
        ...(assentando && {
          transitionProperty: "opacity, scale, left, top",
          transitionDuration: "var(--duration-base)",
          transitionTimingFunction: "var(--ease-out)",
        }),
      }
    : undefined

  return {
    ref,
    pos,
    arrastando,
    estilo,
    alca: { onPointerDown },
    onClickCapture,
    mover,
    resetar,
  }
}
