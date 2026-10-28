/*
 * Testes do gerador Doppler (pacote A · IDV-05).
 *   node scripts/teste-grafismo.mts [--folha <png>]
 *
 * 1. Unicidade: gera o grafismo de todas as obras e personagens do mapa e
 *    exige hashes de path todos distintos, (modelo, cor) distinto no site
 *    inteiro (conto e ficha do mesmo personagem contam como um) e SVG ≤ 60 KB.
 * 2. Fidelidade: renderiza os parâmetros-base de cada modelo (sem grão) e o
 *    SVG oficial `-cor` e `-branco` no Chromium e compara com pixelmatch.
 *    a 256 px (pixelmatch, threshold .1). Critério de 07: < 10% por modelo.
 * Sai com código 1 se algo falhar.
 */
import fs from "node:fs"
import path from "node:path"
import { chromium } from "@playwright/test"
import pixelmatch from "pixelmatch"
import { PNG } from "pngjs"

import { FUNDO, gerarDoppler, MODELOS, type ModeloDoppler } from "../lib/grafismo/doppler.ts"
import { CHAVES_GRAFISMO, grafismoDe } from "../lib/grafismo/mapa.ts"

const raiz = path.resolve(import.meta.dirname, "..")
const folha = process.argv.includes("--folha") ? process.argv[process.argv.indexOf("--folha") + 1] : null
let falhou = false
const erro = (m: string) => {
  falhou = true
  console.log("FALHA", m)
}

/* 1 · unicidade e tamanho */
const hashes = new Map<string, string>()
const pares = new Map<string, string>()
let maior = 0
for (const chave of CHAVES_GRAFISMO) {
  const g = grafismoDe(chave)
  const r = gerarDoppler({ slug: chave, modelo: g.modelo, cor: g.cor })
  const kb = Buffer.byteLength(r.svg) / 1024
  maior = Math.max(maior, kb)
  if (kb > 60) erro(`${chave} tem ${kb.toFixed(1)} KB`)
  const outro = hashes.get(r.hash)
  if (outro) erro(`hash igual: ${chave} e ${outro}`)
  hashes.set(r.hash, chave)
  const par = `${g.modelo}|${g.cor}`
  const dono = chave.replace(/^personagens\//, "contos/")
  if (pares.has(par) && pares.get(par) !== dono) erro(`(modelo, cor) repetido na coleção: ${chave} e ${pares.get(par)}`)
  pares.set(par, dono)
  // determinismo
  if (gerarDoppler({ slug: chave, modelo: g.modelo, cor: g.cor, semente: 0 }).hash !== r.hash) erro(`${chave} não é determinístico`)
}
// "outra variação" muda o desenho
const alt = gerarDoppler({ slug: "contos/amara", modelo: 5, cor: "ocre-ceu", semente: 1 })
if (alt.hash === gerarDoppler({ slug: "contos/amara", modelo: 5, cor: "ocre-ceu" }).hash) erro("semente alternativa não muda o desenho")
console.log(`unicidade: ${CHAVES_GRAFISMO.length} grafismos, ${hashes.size} hashes distintos, maior SVG ${maior.toFixed(1)} KB`)

/* 2 · fidelidade */
const browser = await chromium.launch()
const page = await browser.newPage()
async function rasterizar(svg: string, lado: number): Promise<PNG> {
  const uri = `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`
  const b64 = await page.evaluate(
    async ({ uri, lado }) => {
      const img = new Image()
      img.src = uri
      await img.decode()
      // passa por 256 px antes de reduzir, para a redução fazer média real
      const c1 = document.createElement("canvas")
      c1.width = c1.height = 256
      c1.getContext("2d")!.drawImage(img, 0, 0, 256, 256)
      let fonte: HTMLCanvasElement = c1
      for (let s = 128; s >= lado; s /= 2) {
        const c = document.createElement("canvas")
        c.width = c.height = s
        const ctx = c.getContext("2d")!
        ctx.imageSmoothingQuality = "high"
        ctx.drawImage(fonte, 0, 0, s, s)
        fonte = c
      }
      return fonte.toDataURL("image/png").split(",")[1]
    },
    { uri, lado },
  )
  return PNG.sync.read(Buffer.from(b64, "base64"))
}
/*
 * Emenda 2026-10-28: a cor da série foi revogada (degradê da marca sobre
 * fundo claro), então a fidelidade mede só a FORMA. Cada render vira máscara
 * binária (listra = branco, fundo = preto) antes do pixelmatch: no oficial,
 * listra é o pixel claro sobre o fundo preto; no gerado, é o pixel que se
 * afasta do fundo claro (mist-100).
 */
function mascara(png: PNG, fundo: [number, number, number]): PNG {
  const out = new PNG({ width: png.width, height: png.height })
  for (let i = 0; i < png.data.length; i += 4) {
    const d = Math.abs(png.data[i] - fundo[0]) + Math.abs(png.data[i + 1] - fundo[1]) + Math.abs(png.data[i + 2] - fundo[2])
    const v = d > 24 ? 255 : 0
    out.data[i] = out.data[i + 1] = out.data[i + 2] = v
    out.data[i + 3] = 255
  }
  return out
}
function diff(a: PNG, b: PNG): number {
  return pixelmatch(a.data, b.data, null, a.width, a.height, { threshold: 0.1 }) / (a.width * a.height)
}

const linhas: string[] = []
const pares256: string[] = []
for (const m of [1, 2, 3, 4, 5, 6, 7, 8] as ModeloDoppler[]) {
  for (const variante of ["cor", "branco"] as const) {
    const oficial = fs.readFileSync(path.join(raiz, "public/grafismos/doppler", `${MODELOS[m].arquivo}-${variante}.svg`), "utf8")
    const gerado = gerarDoppler({ slug: `base-${m}`, modelo: m, cor: variante === "cor" ? MODELOS[m].cor : "branco", base: true, grao: false }).svg
    const fundoGerado = FUNDO.match(/[0-9a-f]{2}/gi)!.map((h) => Number.parseInt(h, 16)) as [number, number, number]
    const p256 = diff(mascara(await rasterizar(oficial, 256), [0, 0, 0]), mascara(await rasterizar(gerado, 256), fundoGerado))
    linhas.push(`${MODELOS[m].arquivo}-${variante}: ${(p256 * 100).toFixed(1)}%`)
    if (p256 >= 0.1) erro(`fidelidade ${MODELOS[m].arquivo}-${variante}: ${(p256 * 100).toFixed(1)}% (limite 10%)`)
    if (variante === "cor") pares256.push(oficial, gerado)
  }
}
console.log(linhas.join("\n"))

if (folha) {
  const html = `<body style="margin:0;background:#777;display:grid;grid-template-columns:repeat(4,240px);gap:4px">${pares256
    .map((s) => `<img style="width:240px;height:240px" src="data:image/svg+xml;base64,${Buffer.from(s).toString("base64")}">`)
    .join("")}</body>`
  await page.setViewportSize({ width: 972, height: 400 })
  await page.setContent(html)
  await page.waitForTimeout(300)
  await page.screenshot({ path: folha, fullPage: true })
  console.log("folha:", folha)
}
await browser.close()
process.exit(falhou ? 1 : 0)
