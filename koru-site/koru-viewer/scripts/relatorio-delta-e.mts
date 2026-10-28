/*
 * Relatório de ΔE entre grafismos (IDV-05).
 *   node --no-warnings scripts/relatorio-delta-e.mts
 *
 * Rasteriza cada grafismo do catálogo (com grão) a 64 px no Chromium,
 * converte para CIELAB (D65) e mede, para cada par, o ΔE76 médio pixel a
 * pixel. Conto e ficha do mesmo personagem usam o mesmo grafismo de
 * propósito e entram como um só. Critério: nenhum par com ΔE médio < 10.
 * Grava ../ux/evidencias/IDV-05/delta-e.json e sai com código 1 se falhar.
 */
import fs from "node:fs"
import path from "node:path"
import { chromium } from "@playwright/test"

import { dataUri, gerarDoppler } from "../lib/grafismo/doppler.ts"
import { CHAVES_GRAFISMO, grafismoDe } from "../lib/grafismo/mapa.ts"

const LADO = 64
const raiz = path.resolve(import.meta.dirname, "..")
const saida = path.resolve(raiz, "../ux/evidencias/IDV-05")

const chaves = CHAVES_GRAFISMO.filter((c) => !c.startsWith("personagens/") || !CHAVES_GRAFISMO.includes(c.replace("personagens/", "contos/")))

const browser = await chromium.launch()
const page = await browser.newPage()
const lab = new Map<string, Float32Array>()
for (const chave of chaves) {
  const g = grafismoDe(chave)
  const { svg } = gerarDoppler({ slug: chave, modelo: g.modelo, cor: g.cor })
  const px: number[] = await page.evaluate(
    async ({ uri, lado }) => {
      const img = new Image()
      img.src = uri
      await img.decode()
      const c = document.createElement("canvas")
      c.width = c.height = lado
      const ctx = c.getContext("2d")!
      ctx.imageSmoothingQuality = "high"
      ctx.drawImage(img, 0, 0, lado, lado)
      return Array.from(ctx.getImageData(0, 0, lado, lado).data)
    },
    { uri: dataUri(svg), lado: LADO }
  )
  const out = new Float32Array(LADO * LADO * 3)
  for (let i = 0; i < LADO * LADO; i++) {
    const [L, a, b] = rgbParaLab(px[i * 4], px[i * 4 + 1], px[i * 4 + 2])
    out[i * 3] = L
    out[i * 3 + 1] = a
    out[i * 3 + 2] = b
  }
  lab.set(chave, out)
}
await browser.close()

const pares: { a: string; b: string; deltaE: number }[] = []
for (let i = 0; i < chaves.length; i++) {
  for (let j = i + 1; j < chaves.length; j++) {
    const A = lab.get(chaves[i])!
    const B = lab.get(chaves[j])!
    let soma = 0
    for (let k = 0; k < LADO * LADO; k++) {
      const dL = A[k * 3] - B[k * 3]
      const da = A[k * 3 + 1] - B[k * 3 + 1]
      const db = A[k * 3 + 2] - B[k * 3 + 2]
      soma += Math.sqrt(dL * dL + da * da + db * db)
    }
    pares.push({ a: chaves[i], b: chaves[j], deltaE: Number((soma / (LADO * LADO)).toFixed(2)) })
  }
}
pares.sort((x, y) => x.deltaE - y.deltaE)
const abaixo = pares.filter((p) => p.deltaE < 10)
const media = pares.reduce((s, p) => s + p.deltaE, 0) / pares.length
const relatorio = {
  gerado_em: new Date().toISOString(),
  metodo: `ΔE76 médio pixel a pixel, ${LADO}px, CIELAB D65, com grão`,
  grafismos: chaves.length,
  pares: pares.length,
  delta_e_minimo: pares[0]?.deltaE,
  delta_e_medio: Number(media.toFixed(2)),
  pares_abaixo_de_10: abaixo.length,
  dez_pares_mais_proximos: pares.slice(0, 10),
  aprovacao_da_autora: { status: "pendente", data: null, nota: "Revisão lado a lado a registrar pela autora." },
}
fs.mkdirSync(saida, { recursive: true })
fs.writeFileSync(path.join(saida, "delta-e.json"), JSON.stringify(relatorio, null, 2))
console.log(`ΔE: ${chaves.length} grafismos, ${pares.length} pares, mínimo ${relatorio.delta_e_minimo}, médio ${relatorio.delta_e_medio}, abaixo de 10: ${abaixo.length}`)
if (abaixo.length) process.exit(1)

function rgbParaLab(r8: number, g8: number, b8: number): [number, number, number] {
  const lin = (c: number) => {
    const v = c / 255
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  }
  const r = lin(r8)
  const g = lin(g8)
  const b = lin(b8)
  const x = (r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047
  const y = r * 0.2126 + g * 0.7152 + b * 0.0722
  const z = (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116)
  return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))]
}
