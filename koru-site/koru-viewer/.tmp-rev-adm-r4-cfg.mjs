import { chromium } from "@playwright/test"
import fs from "node:fs"
const B = "http://localhost:3200"
const EV = "../ux/evidencias/CFG-01/"
const out = []
const log = (...a) => { const s = a.map((x) => (typeof x === "string" ? x : JSON.stringify(x))).join(" "); out.push(s); console.log(s) }
const browser = await chromium.launch()
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } })
  const page = await ctx.newPage()
  page.setDefaultTimeout(120000)
  // Não grava no armazenamento: responde o envio e o PATCH no navegador.
  await page.route("**/api/admin/imagens**", async (r) => {
    const m = r.request().method()
    if (m === "POST") { await new Promise((x) => setTimeout(x, 600)); return r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true, arquivada: null }) }) }
    if (m === "PATCH") return r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true }) })
    return r.continue()
  })
  for (const pag of ["home", "livro", "contos", "mundo", "outras"]) {
    const url = pag === "home" ? "/admin/arquivo/configuracoes" : `/admin/arquivo/configuracoes?pagina=${pag}`
    await page.goto(B + url, { waitUntil: "load", timeout: 180000 })
    await page.waitForSelector('[data-slot="editor-ao-vivo"]', { timeout: 120000 })
    await page.waitForTimeout(1500)
    const m = await page.evaluate(() => {
      const vw = window.innerWidth, cw = document.documentElement.clientWidth
      const ed = document.querySelector('[data-slot="editor-ao-vivo"]').getBoundingClientRect()
      const abas = [...document.querySelectorAll('nav[aria-label="Páginas do site"] a')].map((a) => {
        const r = a.getBoundingClientRect()
        const txt = [...a.querySelectorAll("span")].find((s) => getComputedStyle(s).display !== "none")?.textContent ?? a.textContent
        return { t: txt.trim(), l: Math.round(r.left), r: Math.round(r.right), sw: a.scrollWidth, cw: a.clientWidth, cortada: r.left < 0 || r.right > cw + 0.5 || a.scrollWidth > a.clientWidth + 1 }
      })
      const botoes = [...document.querySelectorAll("[data-slot-ao-vivo] button")].filter((b) => b.offsetParent).map((b) => {
        const r = b.getBoundingClientRect(), cs = getComputedStyle(b)
        const raio = Math.min(...["TopLeft", "TopRight", "BottomLeft", "BottomRight"].map((c) => parseFloat(cs[`border${c}Radius`])))
        return { t: b.textContent.trim(), aria: b.getAttribute("aria-label"), redondo: raio >= Math.min(r.width, r.height) / 2 - 1, dentro: r.left >= 0 && r.right <= cw }
      })
      // campos de formulário visíveis fora de "Mais opções" fechado
      const campos = [...document.querySelectorAll("input:not([type=file]):not([type=hidden]), textarea, select")].filter((e) => e.offsetParent && e.getBoundingClientRect().height > 0 && !e.closest("details:not([open])"))
      return { vw, cw, sw: document.documentElement.scrollWidth, editorL: Math.round(ed.left), editorW: Math.round(ed.width), abas, botoes, camposVisiveis: campos.map((c) => c.name || c.id || c.tagName) }
    })
    log(`[${w}] ${pag}:`, m)
    if (pag === "home" || pag === "outras") await page.screenshot({ path: `${EV}2026-11-04-r4-${pag}-${w}.png`, fullPage: false })
  }
  // toques: na página de configurações, 1 toque em "Trocar imagem" abre o seletor
  await page.goto(B + "/admin/arquivo/configuracoes", { waitUntil: "load", timeout: 180000 })
  await page.waitForSelector("[data-slot-ao-vivo] button", { timeout: 120000 })
  const b = page.locator("[data-slot-ao-vivo] button").first()
  const t0 = Date.now()
  const [fc] = await Promise.all([page.waitForEvent("filechooser", { timeout: 15000 }), b.click()])
  log(`[${w}] seletor de arquivo aberto com 1 toque em "${await b.getAttribute("aria-label")}" (${Date.now() - t0} ms)`)
  await fc.setFiles("public/grafismos/grao.png")
  const t1 = Date.now()
  await page.waitForSelector("[data-previa-ao-vivo]", { timeout: 10000 })
  log(`[${w}] prévia local no espaço em ${Date.now() - t1} ms`)
  const busy = await page.locator("[data-slot-ao-vivo] [role=progressbar], [data-slot-ao-vivo] [aria-busy=true]").count()
  log(`[${w}] progresso/aria-busy durante envio: ${busy}`)
  await page.waitForSelector("[data-painel-alt]", { timeout: 20000 })
  const painel = await page.evaluate(() => {
    const p = document.querySelector("[data-painel-alt]")
    const r = p.getBoundingClientRect()
    const campo = p.querySelector("input, textarea")
    return { texto: p.innerText.replace(/\s+/g, " ").slice(0, 200), campo: campo?.tagName, l: Math.round(r.left), r: Math.round(r.right), cw: document.documentElement.clientWidth }
  })
  log(`[${w}] painel do alt depois da troca:`, painel)
  const toastTxt = await page.locator("[data-sonner-toast]").first().innerText().catch(() => "")
  log(`[${w}] toast: ${toastTxt.replace(/\s+/g, " ")}`)
  await page.screenshot({ path: `${EV}2026-11-04-r4-painel-alt-${w}.png` })
  // entrada do admin -> configuracoes: toques
  await page.goto(B + "/admin", { waitUntil: "load", timeout: 180000 })
  let toques = 0
  await page.getByRole("navigation", { name: "Admin" }).getByRole("link", { name: "Arquivo" }).click(); toques++
  await page.waitForURL("**/admin/arquivo", { timeout: 120000 })
  const linkCfg = page.locator('a[href^="/admin/arquivo/configuracoes"]').first()
  log(`[${w}] link de Configurações no Arquivo: ${await linkCfg.count()} ("${(await linkCfg.innerText().catch(() => "")).replace(/\s+/g, " ").slice(0, 60)}")`)
  await linkCfg.click(); toques++
  await page.waitForSelector("[data-slot-ao-vivo] button", { timeout: 120000 })
  const [fc2] = await Promise.all([page.waitForEvent("filechooser", { timeout: 15000 }), page.locator("[data-slot-ao-vivo] button").first().click()])
  toques++
  log(`[${w}] entrada do admin -> seletor de arquivo: ${toques} toques`)
  await ctx.close()
}
await browser.close()
fs.writeFileSync(EV + "2026-11-04-r4-cfg01.txt", out.join("\n") + "\n")
