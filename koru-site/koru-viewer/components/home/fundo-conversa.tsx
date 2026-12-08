"use client"

/*
 * Fundo interativo atrás do campo de conversa da home (dez/26, pedido da
 * autora): um campo de caracteres ASCII coloridos nas cores de Korú (Temu,
 * azul-frio, Bomi Veh, Oru), em degradê que corre devagar na horizontal.
 * Perto do ponteiro os caracteres ficam mais densos e mais fortes, como a
 * fosforescência que acende onde há presença; longe, quase somem no papel.
 * O ponteiro deixa um rastro que apaga devagar (RASTRO_MS), como memória
 * que demora a dissolver.
 * Peças do pai marcadas com data-sem-ascii (título, campo, mascote) ganham
 * um vazio em volta (FOLGA), que se desfaz suave (BORDA_VAZIO).
 *
 * Desenhado num <canvas> (um quadro por frame, sem DOM por caractere).
 * Decorativo (aria-hidden), sem ponteiro próprio; escuta o movimento no pai.
 * Com prefers-reduced-motion, desenha um quadro só e não anima.
 */

import * as React from "react"

import { cn } from "@/lib/utils"

/** Do mais vazio ao mais denso. */
const RAMPA = " .·:-=+*≈#%@"
/** Lado da célula de cada caractere (px CSS). */
const CELULA = 16
/** Raio de alcance do ponteiro (px CSS). */
const ALCANCE = 220
/** Raio de cada ponto do rastro (px CSS) e quanto tempo ele leva para apagar. */
const RAIO_RASTRO = 90
const RASTRO_MS = 1400
/** Distância mínima entre dois pontos do rastro (px CSS). */
const PASSO_RASTRO = 10
/** Folga vazia em volta das peças data-sem-ascii e a faixa onde o ASCII volta aos poucos (px CSS). */
const FOLGA = 28
const BORDA_VAZIO = 56

function rgb(hex: string): [number, number, number] {
  const h = hex.trim().replace("#", "")
  const n = parseInt(h.length === 3 ? h.replace(/./g, "$&$&") : h, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

export function FundoConversa({ className }: { className?: string }) {
  const ref = React.useRef<HTMLCanvasElement>(null)

  React.useEffect(() => {
    const tela = ref.current
    const pai = tela?.parentElement
    const ctx = tela?.getContext("2d")
    if (!tela || !pai || !ctx) return
    const parado = window.matchMedia("(prefers-reduced-motion: reduce)").matches

    const css = getComputedStyle(document.documentElement)
    const cores = ["--color-temu", "--color-azulfrio", "--color-bomi", "--color-oru"].map((v) =>
      rgb(css.getPropertyValue(v) || "#b3a0c8"),
    )
    cores.push(cores[0])

    let larg = 0
    let alt = 0
    let vazios: { x0: number; y0: number; x1: number; y1: number }[] = []
    function medir() {
      const r = pai!.getBoundingClientRect()
      vazios = Array.from(pai!.querySelectorAll("[data-sem-ascii]"), (el) => {
        const e = el.getBoundingClientRect()
        return { x0: e.left - r.left - FOLGA, y0: e.top - r.top - FOLGA, x1: e.right - r.left + FOLGA, y1: e.bottom - r.top + FOLGA }
      })
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      larg = r.width
      alt = r.height
      tela!.width = Math.round(larg * dpr)
      tela!.height = Math.round(alt * dpr)
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx!.font = `${CELULA - 3}px ui-monospace, SFMono-Regular, Menlo, monospace`
      ctx!.textAlign = "center"
      ctx!.textBaseline = "middle"
    }

    // Ponteiro suavizado (chega atrasado, como eco).
    let alvo: [number, number] | null = null
    const ponto: [number, number] = [-9999, -9999]
    let forca = 0
    // Rastro: pontos por onde o ponteiro passou, com o instante em que passou.
    const rastro: { x: number; y: number; em: number }[] = []

    function cor(t: number): [number, number, number] {
      const f = ((t % 1) + 1) % 1
      const pos = f * (cores.length - 1)
      const i = Math.floor(pos)
      const k = pos - i
      const a = cores[i]
      const b = cores[i + 1]
      return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]
    }

    let quadro = 0
    const inicio = performance.now()
    function desenhar(agora: number) {
      const t = (agora - inicio) / 1000
      if (alvo) {
        ponto[0] += (alvo[0] - ponto[0]) * 0.12
        ponto[1] += (alvo[1] - ponto[1]) * 0.12
      }
      forca += ((alvo ? 1 : 0) - forca) * 0.05
      if (alvo && ponto[0] > -1000) {
        const ult = rastro[rastro.length - 1]
        if (!ult || Math.hypot(ponto[0] - ult.x, ponto[1] - ult.y) > PASSO_RASTRO)
          rastro.push({ x: ponto[0], y: ponto[1], em: agora })
      }
      while (rastro.length && agora - rastro[0].em > RASTRO_MS) rastro.shift()
      const vivos = rastro.map((r) => ({ x: r.x, y: r.y, f: 1 - (agora - r.em) / RASTRO_MS }))

      ctx!.clearRect(0, 0, larg, alt)
      const cols = Math.ceil(larg / CELULA)
      const lins = Math.ceil(alt / CELULA)
      for (let y = 0; y < lins; y++) {
        for (let x = 0; x < cols; x++) {
          const cx = x * CELULA + CELULA / 2
          const cy = y * CELULA + CELULA / 2
          // Ondas lentas e largas (eco horizontal).
          let v =
            0.5 +
            0.25 * Math.sin(cx * 0.012 + t * 0.6) * Math.cos(cy * 0.02 - t * 0.35) +
            0.2 * Math.sin((cx + cy) * 0.006 - t * 0.4)
          const d = Math.hypot(cx - ponto[0], cy - ponto[1])
          // Distância até o vazio mais próximo: dentro, nada; perto, mais fraco.
          let livre = 1
          for (const z of vazios) {
            const dx = Math.max(z.x0 - cx, 0, cx - z.x1)
            const dy = Math.max(z.y0 - cy, 0, cy - z.y1)
            livre = Math.min(livre, Math.hypot(dx, dy) / BORDA_VAZIO)
          }
          if (livre <= 0) continue
          let perto = forca * Math.max(0, 1 - d / ALCANCE)
          for (const r of vivos) {
            const dx = cx - r.x
            const dy = cy - r.y
            if (Math.abs(dx) > RAIO_RASTRO || Math.abs(dy) > RAIO_RASTRO) continue
            const q = Math.max(0, 1 - Math.hypot(dx, dy) / RAIO_RASTRO) * r.f * r.f
            if (q > perto) perto = q
          }
          v = (v * 0.62 + perto * 0.7) * Math.min(1, 0.35 + livre * 0.65)
          const ch = RAMPA[Math.min(RAMPA.length - 1, Math.max(0, Math.floor(v * RAMPA.length)))]
          if (ch === " ") continue
          const [r, g, b] = cor(cx / larg / 1.4 + cy / alt / 4 - t * 0.04)
          ctx!.fillStyle = `rgba(${r | 0},${g | 0},${b | 0},${(0.4 + perto * 0.5) * Math.min(1, livre)})`
          ctx!.fillText(ch, cx, cy)
        }
      }
      if (!parado) quadro = requestAnimationFrame(desenhar)
    }

    function mover(e: PointerEvent) {
      const r = pai!.getBoundingClientRect()
      alvo = [e.clientX - r.left, e.clientY - r.top]
      if (ponto[0] < -1000) {
        ponto[0] = alvo[0]
        ponto[1] = alvo[1]
      }
    }
    function sair() {
      alvo = null
    }

    medir()
    const obs = new ResizeObserver(() => {
      medir()
      if (parado) desenhar(performance.now())
    })
    obs.observe(pai)
    pai.querySelectorAll("[data-sem-ascii]").forEach((el) => obs.observe(el))
    if (!parado) {
      pai.addEventListener("pointermove", mover)
      pai.addEventListener("pointerleave", sair)
    }
    quadro = requestAnimationFrame(desenhar)
    return () => {
      cancelAnimationFrame(quadro)
      obs.disconnect()
      pai.removeEventListener("pointermove", mover)
      pai.removeEventListener("pointerleave", sair)
    }
  }, [])

  return <canvas ref={ref} aria-hidden className={cn("pointer-events-none absolute inset-0 size-full", className)} />
}
