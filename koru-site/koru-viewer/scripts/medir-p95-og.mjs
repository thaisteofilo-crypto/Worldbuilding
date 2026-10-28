/*
 * SOC-01 · render a frio das peças sociais em produção.
 *   NEXT_DIST_DIR=.next/soc01 npx next build && NEXT_DIST_DIR=.next/soc01 npx next start -p 3310
 *   node scripts/medir-p95-og.mjs http://localhost:3310
 *
 * Para cada chave × formato (feed, story, og): 1º pedido = render a frio
 * (cache vazio do processo), 2º pedido = mesmo PNG (hash). Confere status,
 * dimensões exatas (cabeçalho IHDR) e tamanho da miniatura da prévia (?mini).
 * Grava ../ux/evidencias/SOC-01/p95-producao.json; sai com 1 se p95 > 1500 ms.
 */
import { createHash } from "node:crypto"
import { writeFileSync } from "node:fs"
import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const base = process.argv[2] ?? "http://localhost:3310"
const raiz = dirname(dirname(fileURLToPath(import.meta.url)))
const saida = resolve(raiz, "../ux/evidencias/SOC-01/p95-producao.json")

const CHAVES = [
  ...["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12", "epilogo"].map((c) => `livro/${c}`),
  ...["amara", "oruku", "beku", "obaru", "kemdi", "temi", "orike", "temiku", "kairo"].map((c) => `contos/${c}`),
  ...["manifesto", "parte-00", "parte-01", "parte-02", "parte-03", "parte-04", "parte-05", "parte-06", "parte-07", "parte-08", "glossario-de-koru", "glossario-de-lugares"].map((c) => `biblia/${c}`),
  ...["temiku", "amara", "oruku", "beku", "obaru", "kemdi", "temi", "orike", "kairo"].map((c) => `personagens/${c}`),
  "mundo",
  "inicio",
]
const FORMATOS = { feed: [1080, 1350], story: [1080, 1920], og: [1200, 630] }

const dim = (b) => ({ w: b.readUInt32BE(16), h: b.readUInt32BE(20) })
const sha = (b) => createHash("sha256").update(b).digest("hex").slice(0, 12)

async function pedir(url) {
  const t0 = performance.now()
  const r = await fetch(url)
  const b = Buffer.from(await r.arrayBuffer())
  return { ms: Math.round(performance.now() - t0), status: r.status, b, tipo: r.headers.get("content-type") }
}

// aquece o processo (carrega o módulo e as fontes); não entra na conta
await pedir(`${base}/og/og/aquecimento-inexistente`)
await pedir(`${base}/og/feed/inicio?frase=aquecimento`)

const linhas = []
for (const chave of CHAVES) {
  for (const [formato, [w, h]] of Object.entries(FORMATOS)) {
    const url = `${base}/og/${formato}/${chave}`
    const frio = await pedir(url)
    const quente = await pedir(url)
    const mini = await pedir(`${url}?mini`)
    const d = frio.status === 200 ? dim(frio.b) : { w: 0, h: 0 }
    linhas.push({
      formato,
      chave,
      status: frio.status,
      w: d.w,
      h: d.h,
      dimOk: d.w === w && d.h === h,
      frio_ms: frio.ms,
      cache_ms: quente.ms,
      hashIgual: sha(frio.b) === sha(quente.b),
      hash: sha(frio.b),
      png_kb: Math.round(frio.b.length / 1024),
      mini_kb: Math.round(mini.b.length / 1024),
      mini_tipo: mini.tipo,
    })
  }
}

const ord = linhas.map((l) => l.frio_ms).sort((a, b) => a - b)
const q = (p) => ord[Math.min(ord.length - 1, Math.floor(ord.length * p))]
const resumo = {
  gerado_em: new Date().toISOString(),
  base,
  ambiente: "next build + next start (NEXT_DIST_DIR=.next/soc01), Windows local, sem CDN; série Faixas, VERSAO_LAYOUT atual",
  combinacoes: linhas.length,
  p50_frio_ms: q(0.5),
  p95_frio_ms: q(0.95),
  max_frio_ms: ord.at(-1),
  dimensoes_ok: linhas.filter((l) => l.dimOk).length,
  hashes_iguais: linhas.filter((l) => l.hashIgual).length,
  status_200: linhas.filter((l) => l.status === 200).length,
  png_medio_kb: Math.round(linhas.reduce((s, l) => s + l.png_kb, 0) / linhas.length),
  mini_medio_kb: Math.round(linhas.reduce((s, l) => s + l.mini_kb, 0) / linhas.length),
  linhas,
}
writeFileSync(saida, JSON.stringify(resumo, null, 2) + "\n")
console.log(
  `SOC-01 p95: ${resumo.combinacoes} combinações, p50 ${resumo.p50_frio_ms} ms, p95 ${resumo.p95_frio_ms} ms, max ${resumo.max_frio_ms} ms, dim ${resumo.dimensoes_ok}, hash ${resumo.hashes_iguais}, png ${resumo.png_medio_kb} KB, mini ${resumo.mini_medio_kb} KB`
)
process.exit(resumo.p95_frio_ms <= 1500 && resumo.dimensoes_ok === linhas.length ? 0 : 1)
