// R6 revisor R7 (FLX-01/FLX-02): simula visitante nova. Home (390 e 1440): CTA primária,
// ordem dos passos, navegação (cabeçalho, menu, rodapé), convites do Substack por tela.
// Depois percorre TODAS as leituras e registra o "próximo passo" do fim de texto,
// o status HTTP do destino e quantos convites do Substack há na tela.
// Uso: node scripts/r6/flx-revisor-caminho.mjs  (BASE, OUT opcionais)
import { chromium } from "playwright"
import fs from "node:fs"
import path from "node:path"

const BASE = process.env.BASE ?? "http://localhost:3000"
const OUT = process.env.OUT ?? path.resolve("../ux/evidencias/R6/FLX-01")
fs.mkdirSync(OUT, { recursive: true })

const BIBLIA = ["manifesto", "parte-00", "parte-01", "parte-02", "parte-03", "parte-04", "parte-05", "parte-06", "parte-07", "parte-08", "glossario-de-koru", "glossario-de-lugares"].map((s) => `/biblia/${s}`)
const CONTOS = ["amara", "oruku", "beku", "obaru", "kemdi", "temi", "orike", "temiku", "kairo"].map((s) => `/contos/${s}`)
const LIVRO = ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12", "epilogo"].map((s) => `/livro/${s}`)
const LEITURAS = ["/mundo", ...BIBLIA, ...CONTOS, ...LIVRO]

const b = await chromium.launch({ channel: "chrome" })
const saida = { data: new Date().toISOString(), base: BASE, home: {}, leituras: {} }

async function status(href) {
  try {
    const r = await fetch(new URL(href, BASE), { redirect: "manual" })
    return r.status
  } catch (e) {
    return "erro:" + e.message
  }
}

for (const [w, h] of [[390, 844], [1440, 900]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } })
  const p = await ctx.newPage()
  const erros = []
  p.on("console", (m) => m.type() === "error" && erros.push(m.text().slice(0, 200)))
  await p.goto(BASE + "/", { waitUntil: "networkidle", timeout: 120000 })
  await p.waitForTimeout(1000)
  await p.screenshot({ path: path.join(OUT, `home-${w}-1viewport.png`) })
  await p.screenshot({ path: path.join(OUT, `home-${w}-inteira.png`), fullPage: true })
  const info = await p.evaluate((vh) => {
    const r = (e) => e.getBoundingClientRect()
    const vis = (e) => { const s = getComputedStyle(e); const b = r(e); return s.display !== "none" && s.visibility !== "hidden" && b.width > 0 && b.height > 0 }
    const pilulasPretas = [...document.querySelectorAll("main a, main button")].filter(vis).filter((e) => {
      const bg = getComputedStyle(e).backgroundColor
      const m = bg.match(/\d+/g); if (!m) return false
      const [R, G, B, A] = m.map(Number); return (A === undefined || A > 0) && R + G + B < 120
    }).map((e) => ({ texto: e.textContent.trim().slice(0, 60), href: e.getAttribute("href"), top: Math.round(r(e).top), noPrimeiroViewport: r(e).top < vh }))
    const passos = [...document.querySelectorAll("[data-passo]")].map((e) => ({ passo: e.dataset.passo, top: Math.round(r(e).top), left: Math.round(r(e).left), links: [...e.querySelectorAll("a")].map((a) => ({ t: a.textContent.trim(), href: a.getAttribute("href") })) }))
    const header = document.querySelector("header")
    const navHeader = header ? [...header.querySelectorAll("a, button")].filter(vis).map((e) => (e.getAttribute("aria-label") || e.textContent.trim()).slice(0, 40) + (e.getAttribute("href") ? ` -> ${e.getAttribute("href")}` : "")) : []
    const footer = document.querySelector("footer")
    const navFooter = footer ? [...footer.querySelectorAll("a")].map((e) => e.textContent.trim().slice(0, 40) + ` -> ${e.getAttribute("href")}`) : []
    const convites = [...document.querySelectorAll("[data-slot=convite-substack], a[href*='substack']")].map((e) => e.outerHTML.slice(0, 120))
    const h1 = document.querySelector("h1")?.textContent.trim()
    return { h1, pilulasPretas, passos, navHeader, navFooter, convites }
  }, h)
  // menu (sheet)
  let menu = null
  const gatilho = p.locator("header button[aria-haspopup=dialog]:visible").first()
  if (await gatilho.count()) {
    await gatilho.click()
    await p.waitForTimeout(900)
    await p.screenshot({ path: path.join(OUT, `menu-${w}.png`) })
    menu = await p.evaluate(() => {
      const d = document.querySelector("[role=dialog]")
      if (!d) return null
      return [...d.querySelectorAll("a, h2, h3, p[class*=uppercase], [class*=rotulo]")].map((e) => `${e.tagName}: ${e.textContent.trim().slice(0, 50)}${e.getAttribute("href") ? " -> " + e.getAttribute("href") : ""}`)
    })
    await p.keyboard.press("Escape")
  }
  // a CTA primária: segue
  const cta = info.pilulasPretas[0]
  const statusLinks = {}
  for (const ps of info.passos) for (const l of ps.links) if (l.href) statusLinks[l.href] = await status(l.href)
  saida.home[w] = { ...info, menu, statusLinks, errosConsole: erros }
  await ctx.close()
  console.log(`home ${w}: CTA=${cta?.texto} -> ${cta?.href}; passos=${info.passos.map((x) => x.passo).join(">")}; convites=${info.convites.length}`)
}

// leituras: fim de texto em 390 e 1440 (o próximo passo é o mesmo; conta convites e pílulas)
for (const w of [390, 1440]) {
  const ctx = await b.newContext({ viewport: { width: w, height: w === 390 ? 844 : 900 } })
  const p = await ctx.newPage()
  for (const rota of LEITURAS) {
    const erros = []
    const onC = (m) => m.type() === "error" && erros.push(m.text().slice(0, 200))
    p.on("console", onC)
    const resp = await p.goto(BASE + rota, { waitUntil: "domcontentloaded", timeout: 120000 }).catch((e) => null)
    await p.waitForTimeout(600)
    const st = resp?.status() ?? "sem resposta"
    const dados = await p.evaluate(() => {
      const fim = document.querySelector("[data-slot=fim-de-texto]")
      const prox = fim?.querySelector("[data-slot=proximo]")
      return {
        h1: document.querySelector("h1")?.textContent.trim().slice(0, 60),
        temFim: Boolean(fim),
        frase: fim?.querySelector("[data-slot=fim-frase]")?.textContent.trim(),
        proximo: prox ? { t: prox.textContent.trim(), href: prox.getAttribute("href") } : null,
        aviso: fim ? [...fim.querySelectorAll("p")].map((x) => x.textContent.trim()).filter((t) => /ainda|aos poucos/i.test(t)) : [],
        voltar: fim ? [...fim.querySelectorAll("a")].filter((a) => a.dataset.slot !== "proximo" && a.dataset.acao !== "substack").map((a) => `${a.textContent.trim()} -> ${a.getAttribute("href")}`) : [],
        convitesSubstack: document.querySelectorAll("[data-slot=convite-substack]").length,
        linksSubstack: document.querySelectorAll("a[href*='substack']").length,
      }
    })
    if (dados.proximo?.href) dados.statusProximo = await status(dados.proximo.href)
    if (w === 1440 && dados.temFim) {
      const fim = p.locator("[data-slot=fim-de-texto]")
      await fim.scrollIntoViewIfNeeded().catch(() => {})
      await fim.screenshot({ path: path.join(OUT, `fim-${rota.replace(/\//g, "_")}-${w}.png`) }).catch(() => {})
    }
    if (w === 390 && ["/mundo", "/biblia/glossario-de-lugares", "/contos/kairo", "/livro/01"].includes(rota) && dados.temFim) {
      const fim = p.locator("[data-slot=fim-de-texto]")
      await fim.screenshot({ path: path.join(OUT, `fim-${rota.replace(/\//g, "_")}-${w}.png`) }).catch(() => {})
    }
    p.off("console", onC)
    saida.leituras[`${w} ${rota}`] = { status: st, ...dados, errosConsole: erros.slice(0, 3) }
    console.log(`${w} ${rota} [${st}] ${dados.frase ?? "-"} => ${dados.proximo ? dados.proximo.href + " [" + dados.statusProximo + "]" : dados.aviso.join(" ") || "(sem próximo)"} | substack=${dados.convitesSubstack}`)
  }
  await ctx.close()
}

fs.writeFileSync(path.join(OUT, "caminho-revisor.json"), JSON.stringify(saida, null, 2))
await b.close()
