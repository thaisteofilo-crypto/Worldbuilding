/*
 * Testes do gerador da série Faixas (IDV-05, decisão da autora 2026-10-28).
 *   node_modules/.bin/jiti scripts/teste-grafismo.mts
 *
 * Para cada chave do catálogo (CHAVES_GRAFISMO):
 *  1. unicidade: hash da geometria distinto entre todas as chaves;
 *  2. determinismo: o SVG (sha256) é igual em dois processos separados;
 *  3. tamanho: SVG ≤ 60 KB;
 *  4. cor: toda cor do desenho está no triângulo A–B–papel do par da obra
 *     (coresDe), sem cor nova; fundo claro (luminância ≥ 0,7), sem preto;
 *  5. cobertura: preserveAspectRatio "slice" e viewBox na proporção pedida;
 *  6. grão: feTurbulence presente por padrão;
 *  7. variedade: os 6 estilos aparecem no catálogo e a "outra variação"
 *     (semente) muda o desenho.
 * O item (c) antigo (pixelmatch contra os SVGs Doppler) foi revogado pela
 * autora em 2026-10-28: a estrutura deixou de ser Doppler (ver topo de 07).
 * Grava ../ux/evidencias/IDV-05/teste-grafismo.json e sai com 1 se falhar.
 */
import { execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import fs from "node:fs"
import path from "node:path"

import { HEX } from "../lib/social/cores.ts"
import { FUNDO, paradasDe } from "../lib/grafismo/base.ts"
import { ESTILOS, gerarGrafismo } from "../lib/grafismo/faixas.ts"
import { CHAVES_GRAFISMO, coresDe } from "../lib/grafismo/mapa.ts"

const sha = (s: string) => createHash("sha256").update(s).digest("hex").slice(0, 16)

if (process.argv.includes("--hashes")) {
  console.log(JSON.stringify(Object.fromEntries(CHAVES_GRAFISMO.map((c) => [c, sha(gerarGrafismo({ slug: c }).svg)]))))
  process.exit(0)
}

const falhas: string[] = []
const erro = (m: string) => falhas.push(m)

const rgb = (h: string) => [1, 3, 5].map((i) => Number.parseInt(h.slice(i, i + 2), 16))
const lum = (h: string) => {
  const [r, g, b] = rgb(h).map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
/** Distância (0–255) de p ao triângulo a,b,c no RGB, por amostragem baricêntrica fina. */
function foraDoTriangulo(p: number[], a: number[], b: number[], c: number[]): number {
  let melhor = Infinity
  for (let i = 0; i <= 40; i++)
    for (let j = 0; i + j <= 40; j++) {
      const u = i / 40, v = j / 40, w = 1 - u - v
      const d = Math.hypot(...[0, 1, 2].map((k) => a[k] * u + b[k] * v + c[k] * w - p[k]))
      if (d < melhor) melhor = d
    }
  return melhor
}

const PAPEL = HEX.paper
if (lum(FUNDO) < 0.7) erro(`fundo escuro: ${FUNDO}`)

const hashes = new Map<string, string>()
const estilos = new Set<string>()
let maior = 0
const linhas: Record<string, unknown>[] = []
for (const chave of CHAVES_GRAFISMO) {
  const g = gerarGrafismo({ slug: chave })
  const kb = Buffer.byteLength(g.svg) / 1024
  maior = Math.max(maior, kb)
  if (kb > 60) erro(`${chave}: ${kb.toFixed(1)} KB`)
  const outro = hashes.get(g.hash)
  if (outro) erro(`hash igual: ${chave} e ${outro}`)
  hashes.set(g.hash, chave)
  estilos.add(g.estilo)

  const [A, B] = paradasDe(coresDe(chave))
  const cores = new Set((g.svg.match(/#[0-9a-fA-F]{6}\b/g) ?? []).map((c) => c.toLowerCase()))
  cores.delete(FUNDO.toLowerCase())
  let pior = 0
  for (const c of cores) pior = Math.max(pior, foraDoTriangulo(rgb(c), rgb(A), rgb(B), rgb(PAPEL)))
  if (pior > 3) erro(`${chave}: cor fora do par A–B–papel (distância ${pior.toFixed(1)})`)
  if (/#000000\b|fill="black"/i.test(g.svg)) erro(`${chave}: preto no desenho`)
  if (!g.svg.includes('preserveAspectRatio="xMidYMid slice"')) erro(`${chave}: não cobre a área`)
  if (!g.svg.includes("feTurbulence")) erro(`${chave}: sem grão`)
  const largo = gerarGrafismo({ slug: chave, proporcao: 2.5 }).svg.match(/viewBox="0 0 (\d+) (\d+)"/)
  if (!largo || Math.abs(Number(largo[1]) / Number(largo[2]) - 2.5) > 0.01) erro(`${chave}: viewBox fora da proporção`)
  linhas.push({ chave, estilo: g.estilo, hash: g.hash, kb: Number(kb.toFixed(1)), cores: cores.size, distancia_max_par: Number(pior.toFixed(2)) })
}
for (const e of ESTILOS) if (!estilos.has(e)) erro(`estilo ${e} não aparece no catálogo`)
if (gerarGrafismo({ slug: "contos/amara", semente: 99 }).hash === gerarGrafismo({ slug: "contos/amara" }).hash)
  erro("semente alternativa não muda o desenho")

// determinismo entre processos (sem o cache em memória)
const cli = path.resolve(import.meta.dirname, "../node_modules/jiti/lib/jiti-cli.mjs")
const rodar = () =>
  JSON.parse(execFileSync(process.execPath, [cli, import.meta.filename, "--hashes"], { encoding: "utf8" }).trim().split("\n").at(-1)!)
const r1 = rodar()
const r2 = rodar()
let iguais = 0
for (const c of CHAVES_GRAFISMO) (r1[c] === r2[c] && r1[c] === sha(gerarGrafismo({ slug: c }).svg) ? iguais++ : erro(`${c}: SVG muda entre renders`))

const relatorio = {
  gerado_em: new Date().toISOString(),
  grafismos: CHAVES_GRAFISMO.length,
  hashes_distintos: hashes.size,
  renders_identicos_3_processos: iguais,
  maior_svg_kb: Number(maior.toFixed(1)),
  estilos_no_catalogo: [...estilos].sort(),
  fundo: FUNDO,
  fundo_luminancia: Number(lum(FUNDO).toFixed(3)),
  falhas,
  por_chave: linhas,
}
const saida = path.resolve(import.meta.dirname, "../../ux/evidencias/IDV-05")
fs.mkdirSync(saida, { recursive: true })
fs.writeFileSync(path.join(saida, "teste-grafismo.json"), JSON.stringify(relatorio, null, 2))
console.log(
  `grafismo: ${CHAVES_GRAFISMO.length} chaves, ${hashes.size} hashes distintos, ${iguais} idênticos em 3 processos, maior SVG ${maior.toFixed(1)} KB, estilos ${estilos.size}/6, falhas ${falhas.length}`
)
for (const f of falhas) console.log("FALHA", f)
if (falhas.length) process.exit(1)
