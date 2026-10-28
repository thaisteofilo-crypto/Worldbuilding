/*
 * SOC-01 · render a frio das peças sociais em build de produção.
 *   NEXT_DIST_DIR=.next/soc01 npx next build
 *   NEXT_DIST_DIR=.next/soc01 npx next start -p 3310
 *   node scripts/medir-og.mjs [baseURL] [saida.json]
 * 20 chaves × 3 formatos; cada combinação é pedida pela primeira vez (fora
 * do cache em memória e sem CDN), então todo tempo é de render a frio.
 * Mede também o 2º pedido (cache) e confere dimensões e hash entre os dois.
 * Meta: p95 ≤ 1500 ms. Sai com 1 se falhar.
 */
import { createHash } from "node:crypto"
import fs from "node:fs"

const BASE = process.argv[2] ?? "http://localhost:3310"
const SAIDA = process.argv[3]
const CHAVES = [
  "contos/amara", "contos/oruku", "contos/beku", "contos/obaru", "contos/kemdi", "contos/temi", "contos/orike",
  "contos/temiku", "contos/kairo", "livro/01", "livro/05", "livro/09", "livro/12", "livro/epilogo",
  "biblia/parte-01", "biblia/parte-05", "biblia/glossario-de-lugares", "personagens/oruku", "personagens/temiku", "mundo",
]
const DIM = { feed: [1080, 1350], story: [1080, 1920], og: [1200, 630] }
const tamanhoPng = (b) => [b.readUInt32BE(16), b.readUInt32BE(20)]

const linhas = []
for (const formato of Object.keys(DIM)) {
  for (const chave of CHAVES) {
    const url = `${BASE}/og/${formato}/${chave}`
    const t0 = performance.now()
    const r1 = await fetch(url)
    const b1 = Buffer.from(await r1.arrayBuffer())
    const frio = performance.now() - t0
    const t1 = performance.now()
    const b2 = Buffer.from(await (await fetch(url)).arrayBuffer())
    const quente = performance.now() - t1
    const [w, h] = tamanhoPng(b1)
    const h1 = createHash("sha256").update(b1).digest("hex").slice(0, 12)
    const h2 = createHash("sha256").update(b2).digest("hex").slice(0, 12)
    linhas.push({ formato, chave, status: r1.status, w, h, dimOk: w === DIM[formato][0] && h === DIM[formato][1], frio_ms: Math.round(frio), cache_ms: Math.round(quente), hashIgual: h1 === h2, hash: h1 })
  }
}
const ord = linhas.map((l) => l.frio_ms).sort((a, b) => a - b)
const p = (q) => ord[Math.min(ord.length - 1, Math.ceil(q * ord.length) - 1)]
const r = {
  gerado_em: new Date().toISOString(),
  base: BASE,
  ambiente: "next build + next start (NEXT_DIST_DIR=.next/soc01), Windows local, sem CDN",
  combinacoes: linhas.length,
  p50_frio_ms: p(0.5),
  p95_frio_ms: p(0.95),
  max_frio_ms: ord.at(-1),
  dimensoes_ok: linhas.filter((l) => l.dimOk).length,
  hashes_iguais: linhas.filter((l) => l.hashIgual).length,
  status_200: linhas.filter((l) => l.status === 200).length,
  linhas,
}
if (SAIDA) fs.writeFileSync(SAIDA, JSON.stringify(r, null, 2))
console.log(`OG: ${r.combinacoes} peças · p50 ${r.p50_frio_ms} ms · p95 ${r.p95_frio_ms} ms · máx ${r.max_frio_ms} ms · dimensões ${r.dimensoes_ok} · hashes ${r.hashes_iguais} · 200 ${r.status_200}`)
if (r.p95_frio_ms > 1500 || r.dimensoes_ok < linhas.length || r.hashes_iguais < linhas.length) process.exit(1)
