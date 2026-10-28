/*
 * Busca de sementes do catálogo (IDV-05, ΔE ≥ 10 entre todos os pares).
 *   node_modules/.bin/jiti scripts/buscar-sementes.mts
 * Rasteriza cada chave como em relatorio-delta-e.mts e, enquanto houver par
 * com ΔE médio < ALVO, troca a semente da chave mais "nova" do par pela que
 * maximiza o menor ΔE dela contra o catálogo. Imprime a tabela
 * SEMENTES_CATALOGO para colar em lib/grafismo/faixas.ts.
 */
import { chromium } from "@playwright/test"

import { dataUri } from "../lib/grafismo/base.ts"
import { gerarGrafismo } from "../lib/grafismo/faixas.ts"
import { CHAVES_GRAFISMO } from "../lib/grafismo/mapa.ts"

const LADO = 64
const ALVO = 10.5
const browser = await chromium.launch()
const page = await browser.newPage()

async function rasterizar(svgs: string[]): Promise<Float32Array[]> {
  const todos: number[][] = await page.evaluate(
    async ({ uris, lado }) =>
      Promise.all(
        uris.map(async (uri) => {
          const img = new Image()
          img.src = uri
          await img.decode()
          const c = document.createElement("canvas")
          c.width = c.height = lado
          const ctx = c.getContext("2d")!
          ctx.imageSmoothingQuality = "high"
          ctx.drawImage(img, 0, 0, lado, lado)
          return Array.from(ctx.getImageData(0, 0, lado, lado).data)
        })
      ),
    { uris: svgs.map(dataUri), lado: LADO }
  )
  return todos.map((px) => {
    const out = new Float32Array(LADO * LADO * 3)
    for (let i = 0; i < LADO * LADO; i++) out.set(lab(px[i * 4], px[i * 4 + 1], px[i * 4 + 2]), i * 3)
    return out
  })
}

const dE = (A: Float32Array, B: Float32Array) => {
  let s = 0
  for (let k = 0; k < LADO * LADO; k++) {
    const a = A[k * 3] - B[k * 3], b = A[k * 3 + 1] - B[k * 3 + 1], c = A[k * 3 + 2] - B[k * 3 + 2]
    s += Math.sqrt(a * a + b * b + c * c)
  }
  return s / (LADO * LADO)
}

const chaves = [...CHAVES_GRAFISMO]
const semente = new Map<string, number>(chaves.map((c) => [c, 0]))
const img = new Map<string, Float32Array>()
const base = await rasterizar(chaves.map((c) => gerarGrafismo({ slug: c, semente: 0 }).svg))
chaves.forEach((c, i) => img.set(c, base[i]))

const minDe = (c: string, I: Float32Array) => Math.min(...chaves.filter((o) => o !== c).map((o) => dE(I, img.get(o)!)))

for (let volta = 0; volta < 40; volta++) {
  let pior: [string, string, number] | null = null
  for (let i = 0; i < chaves.length; i++)
    for (let j = i + 1; j < chaves.length; j++) {
      const d = dE(img.get(chaves[i])!, img.get(chaves[j])!)
      if (d < ALVO && (!pior || d < pior[2])) pior = [chaves[i], chaves[j], d]
    }
  if (!pior) break
  const alvo = pior[1]
  const cand = Array.from({ length: 24 }, (_, k) => k + 1)
  const imgs = await rasterizar(cand.map((s) => gerarGrafismo({ slug: alvo, semente: s }).svg))
  let melhor = { s: semente.get(alvo)!, m: minDe(alvo, img.get(alvo)!) }
  imgs.forEach((I, k) => {
    const m = minDe(alvo, I)
    if (m > melhor.m) melhor = { s: cand[k], m }
  })
  if (melhor.s === semente.get(alvo)) break
  console.error(`${pior[0]} × ${alvo} = ${pior[2].toFixed(2)} → ${alvo} semente ${melhor.s} (mín ${melhor.m.toFixed(2)})`)
  semente.set(alvo, melhor.s)
  img.set(alvo, imgs[cand.indexOf(melhor.s)] ?? img.get(alvo)!)
}
await browser.close()
const tabela = Object.fromEntries([...semente].filter(([, s]) => s !== 0))
console.log(JSON.stringify(tabela, null, 2))

function lab(r8: number, g8: number, b8: number): [number, number, number] {
  const lin = (c: number) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  const r = lin(r8), g = lin(g8), b = lin(b8)
  const x = (r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047
  const y = r * 0.2126 + g * 0.7152 + b * 0.0722
  const z = (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116)
  return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))]
}
