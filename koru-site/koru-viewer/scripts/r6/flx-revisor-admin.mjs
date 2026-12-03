// R6 revisor R7 (FLX-02): admin (plano de lançamento na ordem, estado de cada obra; passo
// "levar para o Substack" no documento) e estados do convite no Storybook.
// Só lê: não clica em Publicar nem salva nada.
import { chromium } from "playwright"
import fs from "node:fs"
import path from "node:path"

const BASE = process.env.BASE ?? "http://localhost:3000"
const SB = process.env.SB ?? "http://localhost:6006"
const OUT = process.env.OUT ?? path.resolve("../ux/evidencias/R6/FLX-02")
fs.mkdirSync(OUT, { recursive: true })
const b = await chromium.launch({ channel: "chrome" })
const saida = { data: new Date().toISOString(), admin: {}, storybook: {} }

for (const [w, h] of [[390, 844], [1440, 900]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } })
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: BASE })
  const p = await ctx.newPage()
  const erros = []
  p.on("console", (m) => m.type() === "error" && erros.push(m.text().slice(0, 200)))

  // 1. painel: plano de lançamento
  await p.goto(BASE + "/admin", { waitUntil: "networkidle", timeout: 120000 })
  await p.waitForTimeout(800)
  await p.screenshot({ path: path.join(OUT, `admin-painel-${w}-1viewport.png`) })
  // abre todas as etapas recolhidas
  for (const d of await p.locator("#textos details:not([open]) > summary, #textos button[aria-expanded=false]").all()) await d.click().catch(() => {})
  await p.waitForTimeout(500)
  await p.screenshot({ path: path.join(OUT, `admin-painel-${w}-plano-aberto.png`), fullPage: true })
  const plano = await p.evaluate(() => {
    const sec = document.querySelector("#textos")
    if (!sec) return null
    const etapas = [...sec.querySelectorAll("details, [data-etapa], section, li")].slice(0, 0)
    const linhas = [...sec.querySelectorAll("a[href^='/admin/texto/']")].map((a) => ({
      href: a.getAttribute("href"),
      texto: a.closest("li, tr, div")?.textContent.replace(/\s+/g, " ").trim().slice(0, 120),
    }))
    const titulosEtapas = [...sec.querySelectorAll("summary, h3, button[aria-expanded]")].map((e) => e.textContent.replace(/\s+/g, " ").trim().slice(0, 100))
    return { titulosEtapas, linhas }
  })
  const passo = await p.evaluate(() => document.querySelector("main")?.innerText.split("\n").slice(0, 12).join(" | "))
  saida.admin[`${w} painel`] = { plano, passoTopo: passo }

  // 2. documento: aba/área Divulgar com "Levar para o Substack"
  const alvo = plano?.linhas?.[0]?.href ?? "/admin/texto/biblia/manifesto"
  await p.goto(BASE + alvo, { waitUntil: "networkidle", timeout: 120000 })
  await p.waitForTimeout(800)
  await p.screenshot({ path: path.join(OUT, `admin-texto-${w}-1viewport.png`) })
  const abaDivulgar = p.locator("[role=tab]:has-text('Divulgar'), button:has-text('Divulgar')").first()
  let temAba = (await abaDivulgar.count()) > 0
  if (temAba) { await abaDivulgar.click().catch(() => {}); await p.waitForTimeout(700) }
  const levar = await p.evaluate(() => {
    const txt = document.body.innerText
    const idx = txt.search(/Levar para o Substack|Copiar texto/i)
    const botoes = [...document.querySelectorAll("button, a")].filter((e) => /substack/i.test(e.textContent)).map((e) => e.textContent.trim().slice(0, 80))
    return { trecho: idx >= 0 ? txt.slice(idx, idx + 500).replace(/\n+/g, " | ") : null, botoes }
  })
  await p.screenshot({ path: path.join(OUT, `admin-texto-${w}-divulgar.png`), fullPage: true })
  // copia (só área de transferência; não publica nada)
  const botaoCopiar = p.locator("button:has-text('Substack')").first()
  let copiado = null
  if (await botaoCopiar.count()) {
    await botaoCopiar.click().catch(() => {})
    await p.waitForTimeout(700)
    copiado = await p.evaluate(async () => { try { return (await navigator.clipboard.readText()).slice(-400) } catch (e) { return "erro: " + e.message } })
  }
  saida.admin[`${w} documento`] = { alvo, temAba, levar, copiadoFim: copiado }

  // 3. publicar: o que aparece depois de publicar? procura o passo no fluxo (sem clicar em Publicar)
  const fluxoPublicar = await p.evaluate(() => [...document.querySelectorAll("button")].map((b) => b.textContent.trim()).filter((t) => /publicar|agendar/i.test(t)))
  saida.admin[`${w} documento`].botoesPublicar = fluxoPublicar

  // 4. conexões
  await p.goto(BASE + "/admin/conexoes", { waitUntil: "networkidle", timeout: 120000 })
  await p.waitForTimeout(800)
  await p.screenshot({ path: path.join(OUT, `admin-conexoes-${w}-1viewport.png`) })
  saida.admin[`${w} conexoes`] = await p.evaluate(() => document.querySelector("main")?.innerText.replace(/\n+/g, " | ").slice(0, 1500))
  saida.admin[`${w} errosConsole`] = erros
  await ctx.close()

  // Storybook: o convite com link configurado
  const sctx = await b.newContext({ viewport: { width: w, height: h } })
  const sp = await sctx.newPage()
  for (const id of ["ui-convitesubstack--faixa", "ui-convitesubstack--sem-link", "leitura-fimdetexto--com-substack", "leitura-fimdetexto--livro-em-andamento", "leitura-fimdetexto--ultimo-conto", "leitura-fimdetexto--epilogo"]) {
    await sp.goto(`${SB}/iframe.html?id=${id}&viewMode=story`, { waitUntil: "networkidle", timeout: 120000 })
    await sp.waitForTimeout(800)
    await sp.screenshot({ path: path.join(OUT, `sb-${id}-${w}.png`), fullPage: true })
    saida.storybook[`${w} ${id}`] = await sp.evaluate(() => ({
      convites: document.querySelectorAll("[data-slot=convite-substack]").length,
      texto: document.querySelector("#storybook-root")?.innerText.replace(/\n+/g, " | ").slice(0, 400),
      proximo: document.querySelector("[data-slot=proximo]")?.getAttribute("href") ?? null,
    }))
  }
  await sctx.close()
}
fs.writeFileSync(path.join(OUT, "admin-e-storybook.json"), JSON.stringify(saida, null, 2))
console.log(JSON.stringify(saida, null, 2))
await b.close()
