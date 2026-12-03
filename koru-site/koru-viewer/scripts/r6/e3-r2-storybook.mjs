// R6 · E3 rodada 2: abre as stories da área do E3 no Storybook (http://localhost:6006) e lista
// erros de console, pageerror e respostas ≥ 400 (BP-02). Uso: node scripts/r6/e3-r2-storybook.mjs
import { chromium } from "playwright"
const SB = process.env.SB ?? "http://localhost:6006"
const idx = await (await fetch(SB + "/index.json")).json()
const ids = Object.keys(idx.entries).filter((k) =>
  /^(home-|nav-|busca-buscasheet|perguntas-|ui-botoes|ui-accordion|ui-label|ui-skeletons|ui-convite|introdu)/.test(k))
const b = await chromium.launch({ channel: "chrome" })
const p = await b.newPage({ viewport: { width: 1280, height: 900 } })
let falhas = 0
for (const id of ids) {
  const erros = []
  const onC = (m) => m.type() === "error" && erros.push(m.text().slice(0, 140))
  const onE = (e) => erros.push("pageerror " + e.message.slice(0, 140))
  const onR = (r) => r.status() >= 400 && erros.push(`${r.status()} ${r.url().slice(0, 120)}`)
  p.on("console", onC); p.on("pageerror", onE); p.on("response", onR)
  const tipo = idx.entries[id].type === "docs" ? "docs" : "story"
  await p.goto(`${SB}/iframe.html?id=${encodeURIComponent(id)}&viewMode=${tipo}`, { waitUntil: "networkidle", timeout: 60000 }).catch((e) => erros.push("goto " + e.message.slice(0, 80)))
  // Vite compila sob demanda: espera a raiz ganhar conteúdo (até 20 s).
  await p.waitForFunction(() => (document.querySelector("#storybook-root")?.children.length ?? 0) + (document.querySelector("#storybook-docs")?.children.length ?? 0) > 0, null, { timeout: 20000 }).catch(() => {})
  await p.waitForTimeout(tipo === "docs" ? 1500 : 600)
  const vazio = await p.evaluate(() => (document.querySelector("#storybook-root")?.innerHTML.length ?? 0) + (document.querySelector("#storybook-docs")?.innerHTML.length ?? 0))
  if (!vazio) erros.push("raiz vazia")
  p.off("console", onC); p.off("pageerror", onE); p.off("response", onR)
  if (erros.length) { falhas++; console.log("FALHA", id, erros) }
}
console.log(`stories: ${ids.length}, com erro: ${falhas}`)
await b.close()
