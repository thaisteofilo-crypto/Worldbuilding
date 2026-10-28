/*
 * Gerador do grafismo do Korú, série "Faixas" (decisão da autora em
 * 2026-10-28, sobre as referências enviadas: blocos-tijolo em degradê,
 * colunas difusas, cortina, barras flutuantes, faixas com mancha e escada).
 * Substitui a estrutura Doppler. As regras da emenda 07 continuam valendo:
 * - cor: só o par [A, B] da obra (coresDe), mais o papel como terceira
 *   parada, sem par novo;
 * - luz do teto: a metade de cima puxa para A (a mais clara);
 * - fundo claro, nunca preto;
 * - cobre a área toda (preserveAspectRatio slice), grão switch-lit por cima;
 * - variação única por chave (semente = hash do slug), sem Math.random.
 *
 * Função pura: roda em rotas, Server Components e next/og (resvg).
 */

import { HEX } from "../social/cores"
import { FUNDO, hashTexto, normalizaProporcao, paradasDe } from "./base"
import { coresDe, type TokenCor } from "./mapa"

export const ESTILOS = ["tijolos", "colunas", "cortina", "barras", "faixas", "escada"] as const
export type EstiloFaixas = (typeof ESTILOS)[number]

const PAPEL: string = HEX.paper

function rng(seed: number) {
  let s = seed || 1
  return () => {
    s = Math.imul(s ^ (s >>> 15), 2246822507) >>> 0
    s = Math.imul(s ^ (s >>> 13), 3266489909) >>> 0
    s = (s ^ (s >>> 16)) >>> 0
    return s / 2 ** 32
  }
}

function rgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "")
  return [0, 2, 4].map((i) => Number.parseInt(h.slice(i, i + 2), 16)) as [number, number, number]
}
function mistura(a: string, b: string, t: number): string {
  const [ra, ga, ba] = rgb(a)
  const [rb, gb, bb] = rgb(b)
  const c = (x: number, y: number) => Math.round(x + (y - x) * t).toString(16).padStart(2, "0")
  return `#${c(ra, rb)}${c(ga, gb)}${c(ba, bb)}`
}

const n1 = (x: number) => String(Math.round(x * 10) / 10)

interface Ctx {
  W: number
  H: number
  A: string
  B: string
  r: () => number
  id: string
  defs: string[]
  corpo: string[]
  /** Geometria resumida (teste de unicidade). */
  geo: string[]
}

/** Degradê linear com paradas [offset, cor, opacidade?]; devolve url(). */
function grad(c: Ctx, dir: "h" | "v", paradas: [number, string, number?][]): string {
  const id = `${c.id}g${c.defs.length}`
  const [x2, y2] = dir === "h" ? [1, 0] : [0, 1]
  const st = paradas
    .map(([o, cor, op]) => `<stop offset="${n1(o)}" stop-color="${cor}"${op === undefined ? "" : ` stop-opacity="${n1(op)}"`}/>`)
    .join("")
  c.defs.push(`<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${st}</linearGradient>`)
  return `url(#${id})`
}
function radial(c: Ctx, cx: number, cy: number, raio: number, cor: string, op = 1): string {
  const id = `${c.id}g${c.defs.length}`
  c.defs.push(
    `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${n1(cx)}" cy="${n1(cy)}" r="${n1(raio)}">` +
      `<stop offset="0" stop-color="${cor}" stop-opacity="${n1(op)}"/>` +
      `<stop offset=".55" stop-color="${cor}" stop-opacity="${n1(op * 0.45)}"/>` +
      `<stop offset="1" stop-color="${cor}" stop-opacity="0"/></radialGradient>`
  )
  return `url(#${id})`
}
function ret(c: Ctx, x: number, y: number, w: number, h: number, fill: string) {
  c.corpo.push(`<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" fill="${fill}"/>`)
  c.geo.push(`${n1(x)},${n1(y)},${n1(w)},${n1(h)}`)
}
/** Cor do "lado claro" na altura y: A no topo, papel misturado embaixo. */
const claroEm = (c: Ctx, y: number) => mistura(c.A, PAPEL, Math.min(0.6, (y / c.H) * 0.6))
/** Cor do "lado forte" na altura y: B, mais suave no topo (luz do teto). */
const forteEm = (c: Ctx, y: number) => mistura(c.B, c.A, Math.max(0, 0.45 - (y / c.H) * 0.45))

/** Fileiras de blocos com degradê horizontal (ref. Bambule). */
function tijolos(c: Ctx) {
  const linhas = 5 + Math.floor(c.r() * 4)
  const h = c.H / linhas
  for (let i = 0; i < linhas; i++) {
    const y = i * h
    const cortes = [0]
    let x = -c.r() * c.W * 0.2
    while (x < c.W) {
      x += c.W * (0.18 + c.r() * 0.45)
      cortes.push(Math.min(x, c.W))
    }
    cortes[0] = 0
    for (let j = 0; j < cortes.length - 1; j++) {
      const ida = (i + j + Math.floor(c.r() * 2)) % 2 === 0
      // a cor forte vai só até ~70% (sem metal em pares frio/escuro) e um terço
      // dos blocos termina no papel; nada de cor nova, só A, B e papel
      const claro = claroEm(c, y)
      const forte = mistura(claro, forteEm(c, y), 0.65)
      const ponta = c.r() < 1 / 3 ? mistura(claro, PAPEL, 0.7) : claro
      const [p, q] = ida ? [ponta, forte] : [forte, ponta]
      ret(c, cortes[j], y, cortes[j + 1] - cortes[j] + 0.5, h + 0.5, grad(c, "h", [[0, p], [1, q]]))
    }
  }
}

/** Colunas verticais, cada uma com paradas próprias (ref. colunas azuis). */
function colunas(c: Ctx) {
  const k = 4 + Math.floor(c.r() * 4)
  const larguras = Array.from({ length: k }, () => 0.6 + c.r())
  const soma = larguras.reduce((a, b) => a + b, 0)
  let x = 0
  for (const l of larguras) {
    const w = (l / soma) * c.W
    const paradas: [number, string][] = [[0, c.r() < 0.5 ? c.A : forteEm(c, 0)]]
    const m = 2 + Math.floor(c.r() * 3)
    for (let s = 1; s <= m; s++) {
      const o = s / (m + 1) + (c.r() - 0.5) * 0.12
      const cor = [PAPEL, c.B, c.A, mistura(c.B, PAPEL, 0.5)][Math.floor(c.r() * 4)]
      paradas.push([o, cor])
    }
    paradas.push([1, c.r() < 0.5 ? PAPEL : c.B])
    ret(c, x, 0, w + 0.5, c.H, grad(c, "v", paradas))
    x += w
  }
}

/** Cortina: A no teto, B no meio, papel embaixo, colunas desencontradas. */
function cortina(c: Ctx) {
  ret(c, 0, 0, c.W, c.H, grad(c, "v", [[0, c.A], [0.5, c.B], [1, PAPEL]]))
  const k = 5 + Math.floor(c.r() * 4)
  const w = c.W / k
  for (let i = 0; i < k; i++) {
    if (i % 2 === 0 && c.r() < 0.35) continue
    const d = (c.r() - 0.4) * 0.3
    const fino = c.r() < 0.4 ? 0.35 : 1
    const x = i * w + (w * (1 - fino)) / 2
    ret(c, x, 0, w * fino, c.H, grad(c, "v", [[0.1 + d, c.A], [0.5 + d, c.B], [0.82 + d, PAPEL]]))
  }
}

/** Barras flutuantes sobre um campo difuso (refs. rosa e azul). */
function barras(c: Ctx) {
  ret(c, 0, 0, c.W, c.H, grad(c, "v", [[0, mistura(c.A, PAPEL, 0.3)], [1, PAPEL]]))
  const lado = Math.max(c.W, c.H)
  ret(c, 0, 0, c.W, c.H, radial(c, c.W * (0.35 + c.r() * 0.3), c.H * (0.3 + c.r() * 0.3), lado * 0.7, c.B, 0.75))
  ret(c, 0, 0, c.W, c.H, radial(c, c.W * c.r(), c.H * (0.85 + c.r() * 0.15), lado * 0.45, c.A, 0.7))
  const n = 4 + Math.floor(c.r() * 3)
  for (let i = 0; i < n; i++) {
    const vertical = c.r() < 0.2
    const comp = c.W * (0.3 + c.r() * 0.35)
    const esp = c.H * (0.03 + c.r() * 0.09)
    const [w, h] = vertical ? [esp * 1.4, comp * 0.9] : [comp, esp]
    const x = c.r() * (c.W - w * 0.6) - w * 0.2
    const y = ((i + c.r() * 0.8) / n) * c.H - h / 2
    const ida = c.r() < 0.5
    const p: [number, string][] = [[0, ida ? c.B : PAPEL], [0.55, mistura(c.A, c.B, 0.4)], [1, ida ? PAPEL : c.A]]
    ret(c, x, y, w, h, grad(c, vertical ? "v" : "h", p))
  }
}

/** Faixas horizontais com mancha central desfocada (ref. switch-lit). */
function faixas(c: Ctx) {
  ret(c, 0, 0, c.W, c.H, PAPEL)
  const n = 4 + Math.floor(c.r() * 4)
  const h = c.H / (2 * n + 1)
  const desloc = c.r() < 0.5 ? 0 : h
  for (let i = 0; i < n + 1; i++) ret(c, 0, 2 * i * h + desloc - h, c.W, h, mistura(c.A, PAPEL, 0.1 + (i / n) * 0.25))
  const cx = c.W * (0.4 + c.r() * 0.2)
  const cy = c.H * (0.35 + c.r() * 0.2)
  const raio = Math.min(c.W, c.H) * (0.55 + c.r() * 0.15)
  ret(c, 0, 0, c.W, c.H, radial(c, cx, cy, raio, c.B, 1))
  ret(c, 0, 0, c.W, c.H, radial(c, cx, cy, raio * 0.45, mistura(c.B, PAPEL, 0.35), 0.8))
}

/** Escada de blocos em diagonal (ref. blocos em degrau). */
function escada(c: Ctx) {
  ret(c, 0, 0, c.W, c.H, PAPEL)
  const col = 5 + Math.floor(c.r() * 3)
  const w = c.W / col
  const lin = Math.max(5, Math.round(c.H / w))
  const h = c.H / lin
  const inv = c.r() < 0.5
  const base = c.r() * 0.3
  for (let i = 0; i < col; i++) {
    const ci = inv ? col - 1 - i : i
    const corte = Math.round((base + (i / col) * 0.9) * lin)
    for (let j = 0; j < lin; j++) {
      const acima = j < corte - 1 - Math.floor(c.r() * 2)
      const borda = Math.abs(j - corte) <= 1 + Math.floor(c.r() * 2)
      if (!acima && !borda) continue
      if (borda && c.r() < 0.35) continue
      const y = j * h
      const p: [number, string][] = c.r() < 0.5
        ? [[0, claroEm(c, y)], [1, forteEm(c, y)]]
        : [[0, forteEm(c, y)], [0.6, claroEm(c, y)], [1, PAPEL]]
      ret(c, ci * w, y, w + 0.5, h + 0.5, grad(c, c.r() < 0.6 ? "v" : "h", p))
    }
  }
}

const DESENHO: Record<EstiloFaixas, (c: Ctx) => void> = { tijolos, colunas, cortina, barras, faixas, escada }

export interface OpcoesFaixas {
  /** Chave estável da obra/card: define estilo, variação, grão e cores. */
  slug: string
  /** Força um estilo (padrão: pelo hash da chave). */
  estilo?: EstiloFaixas
  cores?: readonly [TokenCor, TokenCor]
  /** Semente alternativa ("outra variação"). */
  semente?: number
  grao?: boolean
  poeira?: boolean
  /** Largura/altura da área (padrão 1). */
  proporcao?: number
}

export interface GrafismoGerado {
  svg: string
  d: string
  hash: string
  id: string
  estilo: EstiloFaixas
  paradas: [string, string]
  fundo: string
}

const cache = new Map<string, GrafismoGerado>()

/*
 * Semente fixa de algumas chaves do catálogo (IDV-05: ΔE médio ≥ 10 entre
 * todos os pares). Obras da mesma seção dividem o par de cores, então a
 * semente 0 às vezes caía em formas parecidas. Tabela gerada por
 * scripts/buscar-sementes.mts e conferida por scripts/relatorio-delta-e.mts;
 * as demais chaves usam a semente 0.
 */
const SEMENTES_CATALOGO: Readonly<Record<string, number>> = {
  "livro/04": 7,
  "livro/08": 12,
  "livro/09": 6,
  "personagens/temiku": 10,
  "personagens/oruku": 4,
  "biblia/parte-04": 14,
  "biblia/parte-08": 10,
  "biblia/glossario-de-lugares": 10,
}

export function estiloDe(slug: string, semente = 0): EstiloFaixas {
  return ESTILOS[hashTexto(`${slug}~${semente}`) % ESTILOS.length]
}

export function gerarGrafismo(op: OpcoesFaixas): GrafismoGerado {
  const grao = op.grao !== false
  const poeira = op.poeira !== false
  const prop = normalizaProporcao(op.proporcao)
  const cores = op.cores ?? coresDe(op.slug)
  const semente = op.semente ?? SEMENTES_CATALOGO[op.slug] ?? 0
  const estilo = op.estilo ?? estiloDe(op.slug, semente)
  const chave = `${op.slug}|${estilo}|${cores.join(",")}|${semente}|${grao ? 1 : 0}${poeira ? 1 : 0}|${prop}`
  const pronto = cache.get(chave)
  if (pronto) return pronto

  const lado = 600
  const [W, H] = prop >= 1 ? [Math.round(lado * prop), lado] : [lado, Math.round(lado / prop)]
  const paradas = paradasDe(cores)
  const id = `kf${hashTexto(chave).toString(36)}`
  const c: Ctx = {
    W,
    H,
    A: paradas[0],
    B: paradas[1],
    r: rng(hashTexto(`${op.slug}#${semente}`)),
    id,
    defs: [],
    corpo: [],
    geo: [],
  }
  DESENHO[estilo](c)

  const sGrao = hashTexto(op.slug) % 997
  const filtros = grao
    ? `<filter id="${id}n" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">` +
      `<feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="${sGrao}" stitchTiles="stitch"/>` +
      `<feColorMatrix type="saturate" values="0"/></filter>` +
      (poeira
        ? `<filter id="${id}q" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">` +
          `<feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" seed="${(sGrao * 7 + 3) % 997}" stitchTiles="stitch"/>` +
          `<feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 9 -5.2"/></filter>`
        : "")
    : ""
  const camadaGrao = grao
    ? `<rect width="${W}" height="${H}" filter="url(#${id}n)" opacity=".24" style="mix-blend-mode:soft-light"/>` +
      (poeira ? `<rect width="${W}" height="${H}" filter="url(#${id}q)" opacity=".06"/>` : "")
    : ""

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">` +
    `<defs>${c.defs.join("")}${filtros}</defs>` +
    `<rect width="${W}" height="${H}" fill="${FUNDO}"/>` +
    c.corpo.join("") +
    camadaGrao +
    `</svg>`

  const d = `${estilo}:${c.geo.join(";")}`
  // Impressão digital do desenho: cores + todas as formas e degradês, sem o
  // id interno (que já carrega a chave e tornaria qualquer par "único").
  const desenho = `${paradas.join(",")}|${(c.defs.join("") + c.corpo.join("")).split(id).join("")}`
  const g = { svg, d, hash: hashTexto(desenho).toString(16).padStart(8, "0"), id, estilo, paradas, fundo: FUNDO }
  cache.set(chave, g)
  return g
}
