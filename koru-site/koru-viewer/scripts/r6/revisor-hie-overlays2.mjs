// R6 · Revisor HIE: refaz menu e chat a 390 e a pergunta [id] a 390 com espera de hidratação.
import { chromium } from "playwright"
import path from "node:path"
const SHOTS = path.resolve(process.cwd(), "../ux/evidencias/R6/HIE-01/shots")
const b = await chromium.launch({ channel: "chrome" })
const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage()
const abrir = async (url, nome, fn) => {
  await p.goto("http://localhost:3000" + url, { waitUntil: "networkidle" }); await p.waitForTimeout(2500)
  for (let i = 0; i < 3; i++) { await fn(); await p.waitForTimeout(1200); if (await p.locator('[role=dialog]').count()) break }
  await p.screenshot({ path: path.join(SHOTS, nome) }); console.log(nome, await p.locator('[role=dialog]').count(), p.url())
}
await abrir("/", "ov-menu-390.png", () => p.getByRole("button", { name: "Menu" }).click())
await abrir("/", "ov-chat-390.png", () => p.getByRole("button", { name: "Conversar com a história" }).click())
await p.goto("http://localhost:3000/perguntas-ao-mundo/exemplo-luz", { waitUntil: "networkidle" }); await p.waitForTimeout(1500)
await p.screenshot({ path: path.join(SHOTS, "ov-pergunta-id-390.png") }); console.log("pergunta ok")
await b.close()
