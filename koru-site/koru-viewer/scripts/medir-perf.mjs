/*
 * Medição de laboratório (PERF-01, PERF-02, PERF-03) contra um build de produção.
 *
 *   NEXT_DIST_DIR=.next/perf npx next build
 *   NEXT_DIST_DIR=.next/perf KORU_OFFLINE=1 npx next start -p 3300
 *   node scripts/medir-perf.mjs [baseURL] [rodadas] [saida.json]
 *
 * Lighthouse no perfil mobile padrão (4G lento + CPU 4x), N rodadas por rota,
 * mediana. Também soma o JS transferido (gzip) no carregamento inicial e
 * procura pacotes proibidos nos chunks do leitor. Sai com código 1 se alguma
 * meta do leitor falhar.
 */
import fs from "node:fs"
import lighthouse from "lighthouse"
import * as chromeLauncher from "chrome-launcher"

const BASE = process.argv[2] ?? "http://localhost:3300"
const RODADAS = Number(process.argv[3] ?? 3)
const SAIDA = process.argv[4]

const ROTAS = process.env.ROTAS ? process.env.ROTAS.split(",") : [
  "/",
  "/contos/amara",
  "/livro/01",
  "/biblia/parte-01",
  "/personagens/amara",
  "/mundo",
  "/entrar",
  // /galeria saiu do site (decisão da autora); a 8ª rota é a das perguntas.
  "/perguntas-ao-mundo",
]

const PROIBIDOS = ["@tiptap", "react-md-editor", "mammoth", "@anthropic-ai", "framer-motion", "prosemirror"]

const META = { perf: 0.9, a11y: 0.98, bp: 1, lcp: 2000, cls: 0.02, tbt: 150, jsKB: 120 }

const mediana = (xs) => {
  const s = [...xs].sort((a, b) => a - b)
  const m = Math.floor(s.length / 2)
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}

const chrome = await chromeLauncher.launch({ chromeFlags: ["--headless=new", "--no-sandbox"] })
const resultado = []
const opcoes = {
  port: chrome.port,
  output: "json",
  logLevel: "error",
  formFactor: "mobile",
  onlyCategories: ["performance", "accessibility", "best-practices"],
  // Visita fria de verdade: o Lighthouse limpa o cache HTTP mas, por padrão,
  // não o localStorage. A marca "koru:fonte-leitura" (gravada na visita
  // anterior) dizia "a Newsreader já está em cache" quando ela não estava,
  // e os 130 KB entravam no caminho do LCP: era o "modo lento" do ciclo 1.
  clearStorageTypes: ["file_systems", "shader_cache", "service_workers", "cache_storage", "local_storage", "indexeddb"],
}
try {
  // Aquecimento: a 1ª navegação de um Chrome novo costuma falhar com
  // NO_NAVSTART, e as variantes de grafismo sob demanda são geradas na 1ª
  // visita (depois ficam em cache). Nada disso entra na mediana.
  for (const rota of ROTAS) {
    await lighthouse(BASE + rota, { ...opcoes, onlyCategories: ["performance"] }).catch(() => null)
  }
  for (const rota of ROTAS) {
    const runs = []
    for (let i = 0, tentativas = 0; i < RODADAS; i++) {
      const r = await lighthouse(BASE + rota, opcoes)
      const lhr = r.lhr
      // Rodada com erro de trace (NO_NAVSTART etc.) é repetida, não contada.
      if (lhr.runtimeError && tentativas++ < 3) {
        i--
        continue
      }
      const itens = lhr.audits["network-requests"]?.details?.items ?? []
      const js = itens.filter((x) => x.resourceType === "Script")
      const jsKB = js.reduce((t, x) => t + (x.transferSize ?? 0), 0) / 1024
      const fontesExternas = itens.filter(
        (x) => x.resourceType === "Font" && !x.url.startsWith(BASE),
      ).length
      runs.push({
        perf: lhr.categories.performance.score,
        a11y: lhr.categories.accessibility.score,
        bp: lhr.categories["best-practices"].score,
        lcp: lhr.audits["largest-contentful-paint"].numericValue,
        cls: lhr.audits["cumulative-layout-shift"].numericValue,
        tbt: lhr.audits["total-blocking-time"].numericValue,
        jsKB,
        fontesExternas,
        jsUrls: js.map((x) => x.url),
      })
    }
    const med = {}
    for (const k of ["perf", "a11y", "bp", "lcp", "cls", "tbt", "jsKB", "fontesExternas"]) {
      med[k] = Number((mediana(runs.map((r) => r[k] ?? 0)) ?? 0).toFixed(3))
    }
    // Pacotes proibidos: varre o conteúdo dos chunks carregados na rota.
    const urls = [...new Set(runs.flatMap((r) => r.jsUrls))]
    const achados = new Set()
    for (const u of urls) {
      try {
        const txt = await (await fetch(u)).text()
        for (const p of PROIBIDOS) if (txt.includes(p)) achados.add(p)
      } catch {}
    }
    med.proibidos = [...achados]
    med.rodadas = runs.map(({ jsUrls, ...r }) => r)
    resultado.push({ rota, ...med })
    console.log(
      rota.padEnd(20),
      `perf ${Math.round(med.perf * 100)}`,
      `a11y ${Math.round(med.a11y * 100)}`,
      `bp ${Math.round(med.bp * 100)}`,
      `LCP ${Math.round(med.lcp)}ms`,
      `CLS ${med.cls}`,
      `TBT ${Math.round(med.tbt)}ms`,
      `JS ${med.jsKB.toFixed(1)}KB`,
      med.proibidos.length ? `PROIBIDOS ${med.proibidos.join(",")}` : "",
    )
  }
} finally {
  await chrome.kill()
}

const falhas = []
for (const r of resultado) {
  if (r.perf < META.perf) falhas.push(`${r.rota}: perf ${r.perf}`)
  if (r.a11y < META.a11y) falhas.push(`${r.rota}: a11y ${r.a11y}`)
  if (r.bp < META.bp) falhas.push(`${r.rota}: bp ${r.bp}`)
  if (r.lcp > META.lcp) falhas.push(`${r.rota}: LCP ${Math.round(r.lcp)}`)
  if (r.cls > META.cls) falhas.push(`${r.rota}: CLS ${r.cls}`)
  if (r.tbt > META.tbt) falhas.push(`${r.rota}: TBT ${Math.round(r.tbt)}`)
  if (r.jsKB > META.jsKB) falhas.push(`${r.rota}: JS ${r.jsKB.toFixed(1)}KB`)
  if (r.fontesExternas) falhas.push(`${r.rota}: ${r.fontesExternas} fonte(s) externa(s)`)
  if (r.proibidos.length) falhas.push(`${r.rota}: proibidos ${r.proibidos.join(",")}`)
}
const acima95 = resultado.filter((r) => r.perf >= 0.95).length
if (acima95 < 4) falhas.push(`só ${acima95} rota(s) com perf ≥ 95 (meta 4)`)

if (SAIDA) fs.writeFileSync(SAIDA, JSON.stringify({ base: BASE, rodadas: RODADAS, data: new Date().toISOString(), resultado, falhas }, null, 2))
console.log(falhas.length ? `\nFALHAS:\n- ${falhas.join("\n- ")}` : "\nTodas as metas do leitor atendidas.")
process.exit(falhas.length ? 1 : 0)
