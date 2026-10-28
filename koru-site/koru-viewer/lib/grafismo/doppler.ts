/*
 * Gerador procedural da Série Doppler (07-identidade-doppler.md, IDV-05).
 *
 * Os 16 SVGs oficiais (public/grafismos/doppler) são a referência visual e
 * o alvo do teste de fidelidade; aqui eles NÃO são lidos nem recortados.
 * Cada modelo é um campo escalar f(u, v) sobre o quadrado [-1, 1]² (u para
 * a direita, v para baixo): tinta onde f > 0. O contorno sai por marching
 * squares numa grade de passo 2 (grade de saída 400×400), vira laços
 * fechados simplificados e um único path "Listras" com fill-rule evenodd,
 * sobre fundo preto. Mesma construção dos oficiais (que também são
 * contornos de campo em grade fina), mas sem copiar geometria.
 *
 * Variação: tudo determinístico, sem Math.random. A semente é o hash do
 * slug (mais uma semente alternativa opcional, a "outra variação" do
 * admin). Faixas da variação: focos ±15%, listras 16–26, período e λ ±20%,
 * β 0,3–0,7, orientação (0°/90° e espelhos), escala do envelope, fase.
 *
 * Grão: o mesmo feTurbulence das capas switch-lit (05 §10: fractalNoise,
 * baseFrequency .9, 2 oitavas), em soft-light a .22 sobre as listras e
 * como poeira clara a .08 sobre o preto. Semente do grão também vem do slug.
 *
 * Arquivo de tokens: os hex abaixo espelham --color-dp-* de
 * app/globals.css (o SVG e o Satori não leem variáveis CSS).
 *
 * Função pura, sem dependências: roda em Server Components, rotas e
 * `next/og`. Nada disto vai para o bundle do cliente.
 */

export type ModeloDoppler = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8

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

/*
 * Cores exatas da série (hex dos SVGs oficiais; tokens --color-dp-* em
 * app/globals.css). Gradientes com as 5 paradas dos oficiais (interpolação
 * OKLab feita no Figma, copiada parada a parada).
 */
type Pintura =
  | { tipo: "solida"; hex: string }
  | { tipo: "linear" | "radial"; paradas: readonly string[] }

const PINTURAS: Record<CorDoppler, Pintura> = {
  "salmao-marrom": { tipo: "radial", paradas: ["#DC625E", "#C6534F", "#B14341", "#9C3433", "#872526"] },
  ocre: { tipo: "solida", hex: "#D6A461" },
  amarelo: { tipo: "solida", hex: "#FBDD7A" },
  coral: { tipo: "solida", hex: "#F87C56" },
  "ocre-ceu": { tipo: "linear", paradas: ["#D6A461", "#D2B587", "#CDC5AA", "#C7D4CC", "#BFE3ED"] },
  "salvia-floresta": { tipo: "radial", paradas: ["#79876D", "#6B7F69", "#5C7865", "#4D7060", "#3E695C"] },
  rosa: { tipo: "solida", hex: "#F4C3CC" },
  "rosa-ameixa": { tipo: "linear", paradas: ["#F4C3CC", "#DA9FAF", "#C07B94", "#A65879", "#8B355F"] },
  branco: { tipo: "solida", hex: "#FFFFFF" },
}

/** Fundo do grafismo e do cartaz (token --color-dp-fundo). */
export const FUNDO = "#000000"

/** Cor de texto ≥7:1 sobre preto para cada cor da série (07, tabela de tokens). */
export const TEXTO_SOBRE_PRETO: Record<CorDoppler, string> = {
  "salmao-marrom": "#E17875",
  ocre: "#D6A461",
  amarelo: "#FBDD7A",
  coral: "#F87C56",
  "ocre-ceu": "#BFE3ED",
  "salvia-floresta": "#8E9A84",
  rosa: "#F4C3CC",
  "rosa-ameixa": "#F4C3CC",
  branco: "#FFFFFF",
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
const CELULAS = Math.round((LADO - 2 * MARGEM) / PASSO) // 186

function contornos(f: Campo, p: Parametros): number[][] {
  const N = CELULAS + 2 // uma célula de folga em volta, fora do quadrado
  const P = N + 1
  const val = new Float64Array(P * P)
  const passoU = 2 / CELULAS
  for (let j = 0; j < P; j++) {
    for (let i = 0; i < P; i++) {
      const gi = i - 1
      const gj = j - 1
      let x = 0
      if (gi < 0 || gj < 0 || gi > CELULAS || gj > CELULAS) x = -1
      else {
        let u = -1 + gi * passoU
        let v = -1 + gj * passoU
        if (p.espelhaU) u = -u
        if (p.espelhaV) v = -v
        if (p.gira) [u, v] = [v, -u]
        x = f(u, v)
        if (x === 0) x = 1e-9
        // a tinta não encosta na borda do quadrado: fecha os laços
        const borda = Math.min(1 - Math.abs(-1 + gi * passoU), 1 - Math.abs(-1 + gj * passoU))
        if (borda <= 0) x = Math.min(x, -1e-9)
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
  for (let j = 0; j < N; j++) {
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
  /** Chave estável da obra/card; define a variação e o grão. */
  slug: string
  modelo: ModeloDoppler
  cor: CorDoppler
  /** Semente alternativa ("outra variação"); 0 ou ausente = a do slug. */
  semente?: number
  /** Parâmetros-base do oficial, sem variação (teste de fidelidade). */
  base?: boolean
  /** Grão switch-lit por cima (padrão: true). */
  grao?: boolean
  /** Poeira clara sobre o preto (padrão: true). false quando o grafismo
   *  flutua sobre um fundo preto liso maior (cartaz de feed, SOC-01), para
   *  a borda do quadrado não aparecer como uma moldura de ruído. */
  poeira?: boolean
}

interface GrafismoGerado {
  svg: string
  /** Só o atributo d do path, para o teste de unicidade. */
  d: string
  /** Hash do d (hex). */
  hash: string
  id: string
}

function pintura(cor: CorDoppler, id: string): { fill: string; defs: string } {
  const pt = PINTURAS[cor]
  if (pt.tipo === "solida") return { fill: pt.hex, defs: "" }
  const stops = pt.paradas.map((c, i) => `<stop offset="${i / 4}" stop-color="${c}"/>`).join("")
  const defs =
    pt.tipo === "linear"
      ? `<linearGradient id="${id}p" x1="200" y1="${MARGEM}" x2="200" y2="${LADO - MARGEM}" gradientUnits="userSpaceOnUse">${stops}</linearGradient>`
      : `<radialGradient id="${id}p" cx="200" cy="200" r="${(LADO - 2 * MARGEM) / 2}" gradientUnits="userSpaceOnUse">${stops}</radialGradient>`
  return { fill: `url(#${id}p)`, defs }
}

const cache = new Map<string, GrafismoGerado>()

export function gerarDoppler(op: OpcoesDoppler): GrafismoGerado {
  const grao = op.grao !== false
  const poeira = op.poeira !== false
  const chave = `${op.slug}|${op.modelo}|${op.cor}|${op.semente ?? 0}|${op.base ? 1 : 0}|${grao ? 1 : 0}${poeira ? "" : "|sp"}`
  const pronto = cache.get(chave)
  if (pronto) return pronto

  const semente = op.base ? null : hashTexto(`${op.slug}#${op.semente ?? 0}`)
  const p = parametros(op.modelo, semente)
  const d = pathD(contornos(campo(op.modelo, p), p))
  const hash = hashTexto(d).toString(16).padStart(8, "0")
  const id = `dp${hashTexto(chave).toString(36)}`
  const { fill, defs } = pintura(op.cor, id)
  const sGrao = hashTexto(op.slug) % 997

  const filtros = grao
    ? `<filter id="${id}g" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">` +
      `<feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="${sGrao}" stitchTiles="stitch"/>` +
      `<feColorMatrix type="saturate" values="0"/></filter>` +
      `<filter id="${id}q" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">` +
      `<feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" seed="${(sGrao * 7 + 3) % 997}" stitchTiles="stitch"/>` +
      `<feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 9 -5.2"/></filter>` +
      `<clipPath id="${id}c"><use href="#${id}l"/></clipPath>`
    : ""

  const camadaGrao = grao
    ? (poeira ? `<rect width="${LADO}" height="${LADO}" filter="url(#${id}q)" opacity=".08"/>` : "") +
      `<g clip-path="url(#${id}c)"><rect width="${LADO}" height="${LADO}" filter="url(#${id}g)" opacity=".22" style="mix-blend-mode:soft-light"/></g>`
    : ""

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LADO} ${LADO}">` +
    `<defs>${defs}${filtros}</defs>` +
    `<rect width="${LADO}" height="${LADO}" fill="${FUNDO}"/>` +
    `<path id="${id}l" d="${d}" fill="${fill}" fill-rule="evenodd" clip-rule="evenodd"/>` +
    camadaGrao +
    `</svg>`

  const g = { svg, d, hash, id }
  cache.set(chave, g)
  return g
}

export function dataUri(svg: string): string {
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`
}
