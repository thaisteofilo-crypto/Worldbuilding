// R6 rodada 2 (E2, BP-02): abre as stories de um prefixo (ou todas) e conta erros. Uso: node scripts/r6/e2-storybook.mjs leitura-,audio-,chat-
import { chromium } from "playwright"
const base = process.env.SB ?? "http://localhost:6006"
const b = await chromium.launch({ channel: "chrome" })
const p = await b.newPage({ viewport: { width: 1200, height: 900 } })
const idx = await (await fetch(base + "/index.json")).json()
const pref = (process.argv[2] ?? "").split(",").filter(Boolean)
const alvo = Object.keys(idx.entries).filter((k) => idx.entries[k].type === "story" && (!pref.length || pref.some((x) => k.startsWith(x))))
let falhas = 0
for (const id of alvo) {
  const erros = []
  p.removeAllListeners("pageerror"); p.removeAllListeners("console")
  p.on("pageerror", (e) => erros.push(e.message.slice(0, 160)))
  p.on("console", (m) => m.type() === "error" && erros.push(m.text().slice(0, 160)))
  try { await p.goto(`${base}/iframe.html?id=${id}&viewMode=story`, { waitUntil: "networkidle", timeout: 20000 }) } catch (e) { erros.push("goto " + e.message.slice(0, 80)) }
  await p.waitForFunction(() => document.querySelector("#storybook-root")?.children.length || document.body.classList.contains("sb-show-errordisplay"), null, { timeout: 8000 }).catch(() => {})
  const st = await p.evaluate(() => ({ vazio: !document.querySelector("#storybook-root")?.children.length && !document.querySelector("body > div[role=dialog], [data-radix-portal], [data-slot=sheet-content], [role=dialog]"), erroSB: document.body.classList.contains("sb-show-errordisplay") ? (document.querySelector("#error-message")?.textContent ?? "erro") : "" }))
  if (st.erroSB) erros.push("SB: " + st.erroSB.slice(0, 120))
  const ruim = erros.length || st.vazio
  if (ruim) falhas++
  console.log(ruim ? "FALHA" : "ok  ", id, st.vazio ? "(vazio)" : "", erros.slice(0, 2).join(" | "))
}
console.log(`${alvo.length} stories, ${falhas} com erro`)
await b.close()
