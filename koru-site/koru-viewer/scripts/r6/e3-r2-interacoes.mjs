// R6 · E3 rodada 2: confere interações da área do E3.
//  1. /perguntas-ao-mundo: Enviar com o campo vazio mostra a mensagem ligada ao campo (HEU-12) em ≤ 100ms.
//  2. Cabeçalho a 1440 em /personagens/amara: hrefs das portas (FLX-01) e tamanho dos alvos (RESP-02).
//  3. Menu (sheet) a 390 na home: itens do grupo "Ler".
//  4. /#contos rola até o passo "Contos".
// Uso: MSYS_NO_PATHCONV=1 node scripts/r6/e3-r2-interacoes.mjs
import { chromium } from "playwright"
const BASE = process.env.BASE ?? "http://localhost:3000"
const b = await chromium.launch({ channel: "chrome" })

const p = await b.newPage({ viewport: { width: 390, height: 844 } })
await p.goto(BASE + "/perguntas-ao-mundo", { waitUntil: "networkidle" })
await p.waitForTimeout(500)
const t0 = Date.now()
await p.getByRole("button", { name: "Enviar pergunta" }).click()
await p.getByText("Escreva sua pergunta antes de enviar.").waitFor({ timeout: 2000 })
const ms = Date.now() - t0
const ligado = await p.evaluate(() => {
  const i = document.querySelector("#pergunte input")
  const ids = (i?.getAttribute("aria-describedby") ?? "").split(/\s+/)
  return { invalid: i?.getAttribute("aria-invalid"), ligado: ids.some((id) => document.getElementById(id)?.textContent?.includes("Escreva")), foco: document.activeElement === i }
})
console.log("HEU-12 vazio:", { ms, ...ligado })

const d = await b.newPage({ viewport: { width: 1440, height: 900 } })
await d.goto(BASE + "/personagens/amara", { waitUntil: "networkidle" })
console.log("cabeçalho /personagens/amara 1440:", await d.evaluate(() =>
  [...document.querySelectorAll("[data-slot=site-header] a")].map((a) => { const r = a.getBoundingClientRect(); return `${a.textContent.trim()} → ${a.getAttribute("href")} ${r.width.toFixed(1)}x${r.height.toFixed(1)}` })))
await d.goto(BASE + "/#contos", { waitUntil: "networkidle" })
await d.waitForTimeout(800)
console.log("/#contos topo do passo:", await d.evaluate(() => Math.round(document.getElementById("contos").getBoundingClientRect().top)), "scrollY", await d.evaluate(() => scrollY))

await p.goto(BASE + "/", { waitUntil: "networkidle" })
await p.getByRole("button", { name: "Menu" }).click()
await p.getByRole("dialog").waitFor()
await p.waitForTimeout(400)
console.log("menu 390 grupos:", await p.evaluate(() =>
  [...document.querySelectorAll("[role=dialog] [role=group]")].map((g) => `${g.querySelector("p").textContent}: ${[...g.querySelectorAll("a")].map((a) => `${a.textContent}→${a.getAttribute("href")}`).join(", ")}`)))
await p.screenshot({ path: "../ux/evidencias/R6/E3/r2/menu-home-390.png" })
// 5. 404 de dentro do leitor: "Buscar no Korú" abre a busca (PAR-04).
await d.goto(BASE + "/perguntas-ao-mundo/nao-existe", { waitUntil: "networkidle" })
await d.getByRole("button", { name: "Buscar no Korú" }).click()
await d.getByRole("dialog").waitFor({ timeout: 5000 })
console.log("404 do leitor → busca aberta:", await d.getByRole("dialog").isVisible())
await b.close()
