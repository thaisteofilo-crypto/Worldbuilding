/*
 * Gerador procedural do grafismo do Korú (07-identidade-doppler.md, emenda
 * de 2026-10-28). Do Doppler fica SÓ a estrutura: as formas de listras dos
 * 8 modelos. A cor é a da marca (Fundações): degradê linear do topo (cor A,
 * a mais clara, porque a luz vem do teto) para a base (cor B), com o par de
 * cada obra em lib/grafismo/mapa.ts (coresDe). Fundo sempre claro (mist-100),
 * nunca preto.
 *
 * Os 16 SVGs oficiais (public/grafismos/doppler) são só referência de
 * forma e o alvo do teste de fidelidade; aqui eles NÃO são lidos.
 * Cada modelo é um campo escalar f(u, v) (u para a direita, v para baixo):
 * tinta onde f > 0. O lado curto do retângulo é [-1, 1]; o lado longo se
 * estende na mesma escala (`proporcao`), então o desenho preenche a área
 * útil do componente sem encolher num quadrado. O contorno sai por marching
 * squares em grade de passo 2, vira laços fechados simplificados e um único
 * path "Listras" com fill-rule evenodd.
 *
 * Variação: tudo determinístico, sem Math.random. A semente é o hash do
 * slug (mais uma semente alternativa opcional, a "outra variação" do
 * admin). Faixas da variação: focos ±15%, listras 16–26, período e λ ±20%,
 * β 0,3–0,7, orientação (0°/90° e espelhos), escala do envelope, fase.
 *
 * Grão: o mesmo feTurbulence das capas switch-lit (05 §10: fractalNoise,
 * baseFrequency .9, 2 oitavas), em soft-light a .22 sobre as listras e
 * como poeira escura a .06 sobre o fundo claro. Semente do grão vem do slug.
 *
 * Hex: vêm de lib/social/cores.ts, gerado do @theme de app/globals.css
 * (fonte única, IDV-08); o SVG e o Satori não leem variáveis CSS.
 *
 * Função pura, sem dependências de runtime: roda em Server Components,
 * rotas e `next/og`. Nada disto vai para o bundle do cliente.
 */

import { HEX } from "../social/cores"
import { coresDe, type TokenCor } from "./mapa"

export type ModeloDoppler = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8

/** @deprecated cores da série revogadas (emenda 2026-10-28); só nomeia a variante de forma. */
export type CorDoppler =
  | "salmao-marrom"
  | "ocre"
  | "amarelo"
  | "coral"
  | "ocre-ceu"
  | "salvia-floresta"
  | "rosa"
  | "rosa-ameixa"
  | "branco"

export const MODELOS: Record<ModeloDoppler, { nome: string; arquivo: string; cor: CorDoppler }> = {
  1: { nome: "Esfera dipolar", arquivo: "01-esfera-dipolar", cor: "salmao-marrom" },
  2: { nome: "Lente horizontal", arquivo: "02-lente-horizontal", cor: "ocre" },
  3: { nome: "Losango", arquivo: "03-losango", cor: "amarelo" },
  4: { nome: "X xadrez", arquivo: "04-x-xadrez", cor: "coral" },
  5: { nome: "Funil de ondas", arquivo: "05-funil-de-ondas", cor: "ocre-ceu" },
  6: { nome: "Ampulheta", arquivo: "06-ampulheta", cor: "salvia-floresta" },
  7: { nome: "Ondulação central", arquivo: "07-ondulacao-central", cor: "rosa" },
  8: { nome: "Ondas deslocadas", arquivo: "08-ondas-deslocadas", cor: "rosa-ameixa" },
}

/** Fundo do grafismo: claro, sempre (token mist-100; a classe bg-mist-100 no componente). */
export const FUNDO: string = HEX["mist-100"]

/* ─── Cor ─────────────────────────────────────────────────────────────── */

function rgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "")
  return [0, 2, 4].map((i) => Number.parseInt(h.slice(i, i + 2), 16)) as [number, number, number]
}
function lum(hex: string): number {
  const c = rgb(hex).map((x) => {
    const s = x / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}
/** Razão de contraste WCAG entre dois hex. */
export function contraste(a: string, b: string): number {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m)
  return (x + 0.05) / (y + 0.05)
}
function mistura(a: string, b: string, t: number): string {
  const [ra, ga, ba] = rgb(a)
  const [rb, gb, bb] = rgb(b)
  const c = (x: number, y: number) => Math.round(x + (y - x) * t).toString(16).padStart(2, "0")
  return `#${c(ra, rb)}${c(ga, gb)}${c(ba, bb)}`
}

/** Contraste mínimo do topo das listras sobre o fundo claro (forma legível). */
export const CONTRASTE_MIN_LISTRA = 1.25

/**
 * Par de hex do degradê [topo, base]. Quando a cor A é clara demais sobre o
 * fundo (papel, amarelo, rosa-pálido), ela anda em direção à B até as
 * listras ficarem legíveis (07, emenda: "escureça o fim do degradê").
 */
export function paradasDe(cores: readonly [TokenCor, TokenCor]): [string, string] {
  let a: string = HEX[cores[0]]
  const b: string = HEX[cores[1]]
  for (let t = 0.1; contraste(a, FUNDO) < CONTRASTE_MIN_LISTRA && t <= 1; t += 0.1) a = mistura(HEX[cores[0]], b, t)
  return [a, b]
}

/* ─── Semente ─────────────────────────────────────────────────────────── */

export function hashTexto(s: string): number {
  let h = 2166136261
  for (const c of s) {
    h ^= c.charCodeAt(0)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function rng(seed: number) {
  let s = seed || 1
  return () => {
    s = Math.imul(s ^ (s >>> 15), 2246822507) >>> 0
    s = Math.imul(s ^ (s >>> 13), 3266489909) >>> 0
    s = (s ^ (s >>> 16)) >>> 0
    return s / 2 ** 32
  }
}

/* ─── Parâmetros ──────────────────────────────────────────────────────── */

interface Parametros {
  /** Número de listras. */
  n: number
  /** Comprimento de onda dos anéis (unidades do quadrado [-1,1]). */
  lam: number
  /** Fator Doppler (compressão dos anéis à frente da fonte). */
  beta: number
  /** Deslocamento dos focos (fração do lado). */
  fx: number
  fy: number
  /** Escala do envelope (disco, lente, funil). */
  env: number
  /** Fase das listras, em voltas. */
  fase: number
  /** 0 = como o oficial; 1 = gira 90°. */
  gira: 0 | 1
  espelhaU: boolean
  espelhaV: boolean
}

const BASE: Record<ModeloDoppler, { n: number; lam: number }> = {
  1: { n: 0, lam: 0.118 },
  2: { n: 22, lam: 0.22 },
  3: { n: 20, lam: 0 },
  4: { n: 22, lam: 0.105 },
  5: { n: 22, lam: 0.12 },
  6: { n: 24, lam: 0 },
  7: { n: 22, lam: 0.2 },
  8: { n: 20, lam: 0.18 },
}

function parametros(modelo: ModeloDoppler, semente: number | null): Parametros {
  const b = BASE[modelo]
  const p: Parametros = { n: b.n, lam: b.lam, beta: 0.5, fx: 0, fy: 0, env: 1, fase: 0, gira: 0, espelhaU: false, espelhaV: false }
  if (semente === null) return p
  const r = rng(semente)
  const faixa = (min: number, max: number) => min + r() * (max - min)
  if (b.n) p.n = Math.round(faixa(Math.max(16, b.n - 5), Math.min(26, b.n + 4)))
  if (b.lam) p.lam = b.lam * faixa(0.8, 1.2)
  p.beta = faixa(0.3, 0.7)
  p.fx = faixa(-0.15, 0.15)
  p.fy = faixa(-0.15, 0.15)
  p.env = faixa(0.85, 1.12)
  p.fase = r()
  // Orientação: os modelos de disco giram livre; os de listras mantêm o
  // eixo do oficial em 3 de 4 casos para preservar o caráter da série.
  p.gira = r() < 0.25 ? 1 : 0
  p.espelhaU = r() < 0.5
  p.espelhaV = r() < 0.5
  return p
}

/* ─── Campos ──────────────────────────────────────────────────────────── */

const TAU = Math.PI * 2
/** Listra: positivo na tinta, ciclo de 1 volta, ocupação de 50%. */
const listra = (fase: number) => Math.cos(TAU * fase)
/** Listra com ocupação `duty` (0..1). */
const listraD = (fase: number, duty: number) => Math.cos(TAU * fase) - Math.cos(Math.PI * duty)
const e = (a: number, b: number) => Math.min(a, b)
const xor = (a: number, b: number) => (a > 0 !== b > 0 ? Math.min(Math.abs(a), Math.abs(b)) : -Math.min(Math.abs(a), Math.abs(b)))
const suave = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
/** Anéis Doppler: fase de uma fonte em (cx, cy) movendo-se na direção (dx, dy). */
function aneis(u: number, v: number, cx: number, cy: number, lam: number, beta: number, dx = 0, dy = 0) {
  const x = u - cx
  const y = v - cy
  return (Math.hypot(x, y) + beta * (x * dx + y * dy)) / lam
}

type Campo = (u: number, v: number) => number

function campo(modelo: ModeloDoppler, p: Parametros): Campo {
  const { n, lam, fase } = p
  const b = p.beta * 0.5
  switch (modelo) {
    case 1: {
      // Dois focos de anéis Doppler em XOR dentro de um disco.
      const f = 0.47 * (1 + p.fx)
      const rx = 0.985 * Math.min(1, p.env)
      const ry = 0.965 * Math.min(1, p.env)
      return (u, v) => {
        const disco = (1 - Math.hypot(u / rx, v / ry)) * 4
        const a = listra(aneis(u, v, -f, p.fy * 0.3, lam, b * 0.5, -1, 0) + fase)
        const c = listra(aneis(u, v, f, p.fy * 0.3, lam, b * 0.5, 1, 0) + fase + 0.5)
        return e(xor(a, c), disco)
      }
    }
    case 2: {
      // Listras verticais com espessura modulada por anéis; ponto e anel no centro.
      const cx = p.fx * 0.6
      const cy = p.fy * 0.6
      return (u, v) => {
        const r = Math.hypot((u - cx) / 1.25, v - cy)
        if (r < 0.032) return 1
        if (r < 0.06) return -1
        if (r < 0.088) return 1
        if (r < 0.12) return -1
        const anel = Math.cos(TAU * (aneis(u, v, cx, cy, lam, b * 0.4, 0, 1) * 1.25))
        const amp = 0.3 * (1 - suave(0.6, 1.4, r) * 0.5) * p.env
        return listraD(((u + 1) / 2) * n + 0.5 + fase * 0.2, 0.5 + amp * anel)
      }
    }
    case 3: {
      // Listras horizontais quebradas em lentes encadeadas; faixa central lisa.
      const faixa = 0.12 * p.env
      const kx = 4.5 * (1 + p.fx * 0.5)
      return (u, v) => {
        const lisa = 1 - suave(faixa * 0.6, faixa * 1.4, Math.abs(v))
        const fy = ((v + 1) / 2) * n + 0.5 + u * v * 2.6 * (1 - lisa)
        const lente = 0.5 + 0.5 * Math.cos(TAU * (u * kx * (1 + 0.25 * Math.abs(v)) + 0.5 + Math.round(fy) * 0.5))
        const duty = lisa * 0.5 + (1 - lisa) * 0.62 * Math.sqrt(lente)
        return listraD(fy + fase * 0.1, duty)
      }
    }
    case 4: {
      // Listras verticais em XOR com anéis (losangos), formando um X em xadrez.
      return (u, v) => {
        const fv = listra(((u + 1) / 2) * n + 0.5)
        const banda = 0.075 * p.env
        if (Math.abs(v) < banda) {
          const duty = 0.62 * Math.sqrt(1 - (v / banda) ** 2) * (0.25 + 0.75 * Math.abs(u))
          return Math.abs(u) > 0.93 ? fv : listraD(((u + 1) / 2) * n + 0.5, duty)
        }
        const d = Math.abs(v) - 0.66 * Math.abs(u)
        const anel = listra((Math.abs(v) + 0.58 * Math.abs(u)) / lam + fase)
        if (d > 0.06) return xor(fv, anel)
        // braços laterais: listras serrilhadas que somem perto do eixo
        const serra = ((Math.abs(v) * 14 + Math.abs(u) * 3) % 1) * 0.12
        const corte = Math.abs(v) - 0.42 * Math.abs(u) - 0.02 - serra
        return Math.abs(u) > 0.93 ? fv : e(fv, corte * 6)
      }
    }
    case 5: {
      // Listras horizontais em XOR com anéis Doppler, dentro de um funil em V.
      const cy = 0.6 + p.fy * 0.3
      const cx = p.fx * 0.5
      return (u, v) => {
        const fh = listra(((v + 1) / 2) * n + 0.5)
        const funil = 1.0 * p.env - Math.hypot(u - cx, v - 0.02)
        if (funil <= 0) return fh
        const anel = listra(aneis(u, v, cx, cy, lam, b, 0, -1) + fase)
        return xor(fh, anel)
      }
    }
    case 6: {
      // Listras com deslocamento hiperbólico, lente central com curvatura oposta.
      const R = 0.56 * p.env
      return (u, v) => {
        const r = Math.hypot(u - p.fx * 0.4, v - p.fy * 0.4)
        if (r < R) {
          const t = 1 - (u / R) ** 2
          return listra(((v * (1 - 0.22 * t) + 1) / 2) * n + 0.25 + fase * 0.3)
        }
        const lado = suave(0.55, 0.95, Math.abs(u))
        const serra = (((v + 1) * n * 0.5 + Math.abs(u) * 3) % 1) * 0.05 * lado
        const vv = v + 0.32 * Math.sign(v) * u * u - serra * Math.sign(v)
        return listra(((vv + 1) / 2) * n + fase * 0.3)
      }
    }
    case 7: {
      // Listras deslocadas por ondas circulares; ponto central.
      const cx = p.fx * 0.4
      const cy = p.fy * 0.4
      return (u, v) => {
        const r = Math.hypot((u - cx) * 0.75, v - cy)
        if (r < 0.03) return 1
        if (r < 0.055) return -1
        const amp = 0.042 * p.env * Math.exp(-(((u - cx) / 0.55) ** 2)) * suave(0.03, 0.12, r)
        const dv = amp * Math.sin(TAU * (r / lam + fase))
        return listra(((v + dv + 1) / 2) * n + 0.5)
      }
    }
    case 8: {
      // Listras com V superior (arcos) e ondas que crescem para baixo.
      const kx = 2.6 * (1 + p.fx)
      return (u, v) => {
        const borda = -0.42 - 0.6 * Math.abs(u) + 0.1 * p.fy
        if (v < borda) {
          return listra(Math.hypot(u, v + 2.4) / ((2 / n) * 1.25) + fase)
        }
        const t = (v + 1) / 2
        const amp = (0.012 + 0.075 * t * t) * p.env
        const dv = amp * Math.sin(TAU * (u * kx + fase))
        return listra(((v - dv + 1) / 2) * n + 0.25)
      }
    }
  }
}

/* ─── Marching squares ────────────────────────────────────────────────── */

const LADO = 400
const MARGEM = 14.5
const PASSO = 2
const CELULAS = Math.round((LADO - 2 * MARGEM) / PASSO) // 186 no lado curto

/** Células [largura, altura] para a proporção largura/altura. */
function celulas(proporcao: number): [number, number] {
  return proporcao >= 1
    ? [Math.round(CELULAS * proporcao), CELULAS]
    : [CELULAS, Math.round(CELULAS / proporcao)]
}

function contornos(f: Campo, p: Parametros, cw: number, ch: number): number[][] {
  const N = cw + 2 // uma célula de folga em volta, fora do retângulo
  const M = ch + 2
  const P = N + 1
  const val = new Float64Array(P * (M + 1))
  const passoU = 2 / CELULAS
  const meiaU = cw / CELULAS
  const meiaV = ch / CELULAS
  for (let j = 0; j <= M; j++) {
    for (let i = 0; i < P; i++) {
      const gi = i - 1
      const gj = j - 1
      let x = 0
      if (gi < 0 || gj < 0 || gi > cw || gj > ch) x = -1
      else {
        const u0 = -meiaU + gi * passoU
        const v0 = -meiaV + gj * passoU
        let u = u0
        let v = v0
        if (p.espelhaU) u = -u
        if (p.espelhaV) v = -v
        if (p.gira) [u, v] = [v, -u]
        x = f(u, v)
        if (x === 0) x = 1e-9
        // a tinta não encosta na borda do retângulo: fecha os laços
        const borda = Math.min(meiaU - Math.abs(u0), meiaV - Math.abs(v0))
        if (borda <= 1e-9) x = Math.min(x, -1e-9)
      }
      val[j * P + i] = x
    }
  }
  const px = (i: number) => MARGEM + (i - 1) * PASSO
  // ponto de cruzamento de cada aresta (id → [x, y])
  const pontos = new Map<number, [number, number]>()
  const ponto = (id: number): [number, number] => {
    let pt = pontos.get(id)
    if (pt) return pt
    const h = (id & 1) === 0
    const k = id >> 1
    const i = k % P
    const j = (k - i) / P
    const a = val[j * P + i]
    const b = h ? val[j * P + i + 1] : val[(j + 1) * P + i]
    const t = a / (a - b)
    pt = h ? [px(i) + t * PASSO, px(j)] : [px(i), px(j) + t * PASSO]
    pontos.set(id, pt)
    return pt
  }
  const viz = new Map<number, number[]>()
  const liga = (a: number, b: number) => {
    const la = viz.get(a)
    if (la) la.push(b)
    else viz.set(a, [b])
    const lb = viz.get(b)
    if (lb) lb.push(a)
    else viz.set(b, [a])
  }
  const H = (i: number, j: number) => (j * P + i) * 2
  const V = (i: number, j: number) => (j * P + i) * 2 + 1
  for (let j = 0; j < M; j++) {
    for (let i = 0; i < N; i++) {
      const a = val[j * P + i]
      const b = val[j * P + i + 1]
      const c = val[(j + 1) * P + i + 1]
      const d = val[(j + 1) * P + i]
      const caso = (a > 0 ? 8 : 0) | (b > 0 ? 4 : 0) | (c > 0 ? 2 : 0) | (d > 0 ? 1 : 0)
      if (caso === 0 || caso === 15) continue
      const T = H(i, j)
      const R = V(i + 1, j)
      const B = H(i, j + 1)
      const L = V(i, j)
      const centro = a + b + c + d > 0
      switch (caso) {
        case 1: case 14: liga(L, B); break
        case 2: case 13: liga(B, R); break
        case 3: case 12: liga(L, R); break
        case 4: case 11: liga(T, R); break
        case 6: case 9: liga(T, B); break
        case 7: case 8: liga(L, T); break
        case 5:
          if (centro) { liga(L, T); liga(B, R) } else { liga(T, R); liga(L, B) }
          break
        case 10:
          if (centro) { liga(T, R); liga(L, B) } else { liga(L, T); liga(B, R) }
          break
      }
    }
  }
  const lacos: number[][] = []
  const visto = new Set<number>()
  for (const inicio of viz.keys()) {
    if (visto.has(inicio)) continue
    const laco: number[] = []
    let ant = -1
    let atual = inicio
    while (!visto.has(atual)) {
      visto.add(atual)
      const [x, y] = ponto(atual)
      laco.push(x, y)
      const vs = viz.get(atual)!
      const prox = vs[0] !== ant ? vs[0] : vs[1]
      ant = atual
      atual = prox
      if (atual === undefined) break
    }
    if (laco.length >= 6) lacos.push(laco)
  }
  return lacos
}

/** Ramer–Douglas–Peucker num laço fechado (coordenadas planas x,y,x,y…). */
function simplifica(pts: number[], eps: number): number[] {
  const n = pts.length / 2
  if (n < 4) return pts
  const manter = new Uint8Array(n)
  manter[0] = 1
  // ponto mais distante do primeiro fecha o laço em duas metades
  let far = 0
  let dmax = -1
  for (let i = 1; i < n; i++) {
    const d = (pts[2 * i] - pts[0]) ** 2 + (pts[2 * i + 1] - pts[1]) ** 2
    if (d > dmax) {
      dmax = d
      far = i
    }
  }
  manter[far] = 1
  const pilha: [number, number][] = [[0, far], [far, n]]
  while (pilha.length) {
    const [s, f] = pilha.pop()!
    const fi = f % n
    const ax = pts[2 * s], ay = pts[2 * s + 1], bx = pts[2 * fi], by = pts[2 * fi + 1]
    const dx = bx - ax, dy = by - ay
    const len = Math.hypot(dx, dy) || 1
    let idx = -1
    let dm = eps
    for (let i = s + 1; i < f; i++) {
      const d = Math.abs((pts[2 * i] - ax) * dy - (pts[2 * i + 1] - ay) * dx) / len
      if (d > dm) {
        dm = d
        idx = i
      }
    }
    if (idx >= 0) {
      manter[idx] = 1
      pilha.push([s, idx], [idx, f])
    }
  }
  const out: number[] = []
  for (let i = 0; i < n; i++) if (manter[i]) out.push(pts[2 * i], pts[2 * i + 1])
  return out
}

const fmt = (x: number) => {
  const r = Math.round(x * 10) / 10
  return Number.isInteger(r) ? String(r) : r.toFixed(1)
}

function pathD(lacos: number[][]): string {
  let d = ""
  for (const l of lacos) {
    const s = simplifica(l, 0.45)
    if (s.length < 6) continue
    d += `M${fmt(s[0])} ${fmt(s[1])}L`
    const partes: string[] = []
    for (let i = 2; i < s.length; i += 2) partes.push(`${fmt(s[i])} ${fmt(s[i + 1])}`)
    d += partes.join(" ") + "Z"
  }
  return d
}

/* ─── SVG ─────────────────────────────────────────────────────────────── */

interface OpcoesDoppler {
  /** Chave estável da obra/card; define a variação, o grão e o par de cores. */
  slug: string
  modelo: ModeloDoppler
  /** @deprecated ignorada: a cor vem de coresDe(slug) (emenda 2026-10-28). */
  cor?: CorDoppler
  /** Par de tokens [topo, base] do degradê; padrão: coresDe(slug). */
  cores?: readonly [TokenCor, TokenCor]
  /** Semente alternativa ("outra variação"); 0 ou ausente = a do slug. */
  semente?: number
  /** Parâmetros-base do oficial, sem variação (teste de fidelidade). */
  base?: boolean
  /** Grão switch-lit por cima (padrão: true). */
  grao?: boolean
  /** Poeira escura sobre o fundo claro (padrão: true). */
  poeira?: boolean
  /** Largura/altura da área útil do componente (padrão 1, quadrado). */
  proporcao?: number
  /** Margem interna própria do SVG (padrão: true). false quando o
   *  componente já dá a margem (padding da área útil), para o desenho
   *  ocupar exatamente o espaço que sobra. */
  margem?: boolean
}

interface GrafismoGerado {
  svg: string
  /** Só o atributo d do path, para o teste de unicidade. */
  d: string
  /** Hash do d (hex). */
  hash: string
  id: string
  /** Paradas do degradê [topo, base] e fundo, para testes. */
  paradas: [string, string]
  fundo: string
}

/** Proporção normalizada (0,5–4, passo 0,05): limita o cache e as URLs. */
export function normalizaProporcao(r: number | undefined): number {
  if (!r || !Number.isFinite(r)) return 1
  return Math.round(Math.min(4, Math.max(0.5, r)) * 20) / 20
}

const cache = new Map<string, GrafismoGerado>()

export function gerarDoppler(op: OpcoesDoppler): GrafismoGerado {
  const grao = op.grao !== false
  const poeira = op.poeira !== false
  const margem = op.margem !== false
  const prop = normalizaProporcao(op.proporcao)
  const cores = op.cores ?? coresDe(op.slug)
  const chave = `${op.slug}|${op.modelo}|${cores.join(",")}|${op.semente ?? 0}|${op.base ? 1 : 0}|${grao ? 1 : 0}${poeira ? "" : "|sp"}|${prop}|${margem ? 1 : 0}`
  const pronto = cache.get(chave)
  if (pronto) return pronto

  const semente = op.base ? null : hashTexto(`${op.slug}#${op.semente ?? 0}`)
  const p = parametros(op.modelo, semente)
  const [cw, ch] = celulas(prop)
  const d = pathD(contornos(campo(op.modelo, p), p, cw, ch))
  const hash = hashTexto(d).toString(16).padStart(8, "0")
  const id = `dp${hashTexto(chave).toString(36)}`
  const paradas = paradasDe(cores)
  const sGrao = hashTexto(op.slug) % 997
  const W = cw * PASSO + 2 * MARGEM
  const H = ch * PASSO + 2 * MARGEM
  const vb = margem ? `0 0 ${W} ${H}` : `${MARGEM} ${MARGEM} ${W - 2 * MARGEM} ${H - 2 * MARGEM}`

  // degradê na caixa das listras: topo claro (luz do teto) → base
  const degrade =
    `<linearGradient id="${id}p" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="${paradas[0]}"/><stop offset="1" stop-color="${paradas[1]}"/></linearGradient>`

  const filtros = grao
    ? `<filter id="${id}g" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">` +
      `<feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="${sGrao}" stitchTiles="stitch"/>` +
      `<feColorMatrix type="saturate" values="0"/></filter>` +
      `<filter id="${id}q" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">` +
      `<feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" seed="${(sGrao * 7 + 3) % 997}" stitchTiles="stitch"/>` +
      `<feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 9 -5.2"/></filter>` +
      `<clipPath id="${id}c"><use href="#${id}l"/></clipPath>`
    : ""

  const camadaGrao = grao
    ? (poeira ? `<rect width="${W}" height="${H}" filter="url(#${id}q)" opacity=".06"/>` : "") +
      `<g clip-path="url(#${id}c)"><rect width="${W}" height="${H}" filter="url(#${id}g)" opacity=".22" style="mix-blend-mode:soft-light"/></g>`
    : ""

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" preserveAspectRatio="xMidYMid slice">` +
    `<defs>${degrade}${filtros}</defs>` +
    `<rect width="${W}" height="${H}" fill="${FUNDO}"/>` +
    `<path id="${id}l" d="${d}" fill="url(#${id}p)" fill-rule="evenodd" clip-rule="evenodd"/>` +
    camadaGrao +
    `</svg>`

  const g = { svg, d, hash, id, paradas, fundo: FUNDO }
  cache.set(chave, g)
  return g
}

export function dataUri(svg: string): string {
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`
}
