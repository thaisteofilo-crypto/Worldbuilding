// R6 · Revisor R3 (rodada 1): mede ADM-11 e ADM-12 em todas as telas do admin, 390 e 1440.
// Uso: BASE=http://localhost:3000 node scripts/r6/revisor-r3-admin-layout.mjs [rotas,separadas]
// Saída: koru-site/ux/evidencias/R6/R3-revisor/admin-layout.json + prints do 1º viewport (adm-<rota>-<largura>.png)
import { chromium } from "playwright"
import fs from "node:fs"
import path from "node:path"

const BASE = process.env.BASE ?? "http://localhost:3000"
const DIR = path.resolve(process.cwd(), "../ux/evidencias/R6/R3-revisor")
fs.mkdirSync(DIR, { recursive: true })
const ROTAS = (process.argv[2] ?? [
  "/admin", "/admin/texto/novo", "/admin/texto/contos/amara", "/admin/texto/contos/amara?parte=audio",
  "/admin/texto/contos/amara?parte=divulgar", "/admin/leitoras", "/admin/leitoras?periodo=30d", "/admin/leitoras?periodo=hoje",
  "/admin/leitoras?simular=erro", "/admin/leitoras/contos/amara", "/admin/conexoes", "/admin/arquivo",
  "/admin/arquivo/ao-vivo", "/admin/arquivo/imagens", "/admin/arquivo/imagens/personagem", "/admin/arquivo/configuracoes",
  "/admin/arquivo/conversas", "/admin/arquivo/cadastros", "/admin/arquivo/banners", "/admin/banners", "/admin/arquivo/home",
].join(",")).split(",")
const nome = (r) => "adm-" + (r.replace(/^\/admin\/?/, "").replace(/[/?=&]+/g, "-").replace(/-+$/, "") || "painel")

function medir() {
  const main = document.querySelector("#admin-conteudo") ?? document.body
  const vis = (el) => {
    const r = el.getBoundingClientRect()
    if (r.width < 2 || r.height < 2) return false
    const cs = getComputedStyle(el)
    if (cs.visibility === "hidden" || cs.display === "none") return false
    if (el.closest("[inert],[hidden],.sr-only")) return false
    const d = el.closest("details")
    if (d && !d.open && !el.closest("summary")) return false
    return true
  }
  const res = { url: location.pathname + location.search }
  res.rolagemHorizontal = document.documentElement.scrollWidth - document.documentElement.clientWidth
  res.altura = document.documentElement.scrollHeight
  const raiz = getComputedStyle(document.documentElement)
  res.tokens = { title: raiz.getPropertyValue("--text-title").trim(), titleLg: raiz.getPropertyValue("--text-title-lg").trim(), leituraTitulo: raiz.getPropertyValue("--text-leitura-titulo").trim() }
  const h1s = [...main.querySelectorAll("h1")].filter(vis)
  res.h1 = h1s.map((h) => {
    const cs = getComputedStyle(h)
    return { texto: h.textContent.trim().slice(0, 40), familia: cs.fontFamily.split(",")[0], peso: cs.fontWeight, tamanho: cs.fontSize, classe: String(h.className).slice(0, 80) }
  })
  const hs = [...main.querySelectorAll("h2,h3,h4,h5,h6")].filter(vis)
  res.niveis = {}
  for (const h of hs) res.niveis[h.tagName] = (res.niveis[h.tagName] ?? 0) + 1
  res.secoesCom2NiveisDeSub = []
  for (const h2 of main.querySelectorAll("h2")) {
    const sec = h2.closest("section") ?? h2.parentElement
    const sub = [...sec.querySelectorAll("h3,h4,h5")].filter(vis)
    const tags = new Set(sub.map((s) => s.tagName))
    if (tags.size > 1) res.secoesCom2NiveisDeSub.push({ h2: h2.textContent.trim().slice(0, 40), tags: [...tags] })
    else if (tags.has("H3")) {
      const pseudo = [...sec.querySelectorAll("p, span, dt")].filter(vis).filter((p) => /font-bold/.test(String(p.className)) && p.textContent.trim().length < 40 && !p.closest("li,summary,a,button,h3,label"))
      if (pseudo.length) res.secoesCom2NiveisDeSub.push({ h2: h2.textContent.trim().slice(0, 40), tags: ["H3", "pseudo:" + pseudo.map((p) => p.textContent.trim()).slice(0, 4).join("|")] })
    }
  }
  const topo = main.querySelector(".chega > *") ?? main
  const filhos = [...topo.children]
  res.espacosTopo = []
  for (let i = 1; i < filhos.length; i++) {
    const a = filhos[i - 1].getBoundingClientRect(), b = filhos[i].getBoundingClientRect()
    if (a.height === 0 || b.height === 0) continue
    res.espacosTopo.push({ entre: `${(filhos[i].querySelector("h1,h2,h3")?.textContent ?? filhos[i].textContent).trim().slice(0, 30)}`, px: Math.round(b.top - a.bottom) })
  }
  res.espacoAntesDeH2 = []
  for (const h2 of [...main.querySelectorAll("h2")].filter(vis)) {
    let bloco = h2.closest("section") ?? h2.parentElement
    let prev = bloco.previousElementSibling
    while (bloco && (!prev || prev.getBoundingClientRect().height === 0) && bloco.parentElement && bloco.parentElement !== main) {
      bloco = bloco.parentElement
      prev = bloco?.previousElementSibling
    }
    if (!prev || !bloco) continue
    res.espacoAntesDeH2.push({ h2: h2.textContent.trim().slice(0, 40), px: Math.round(bloco.getBoundingClientRect().top - prev.getBoundingClientRect().bottom) })
  }
  const linhas = [...main.querySelectorAll("ul > li, ol > li, tbody tr")].filter(vis).filter((li) => !li.closest(".ProseMirror,[contenteditable='true']"))
  const baixas = linhas.filter((l) => l.getBoundingClientRect().height < 47.5).filter((l) => l.tagName === "TR" || getComputedStyle(l.parentElement).listStyleType === "none")
  res.linhas = {
    total: linhas.length,
    abaixoDe48: baixas.length,
    exemplos: baixas.slice(0, 8).map((l) => `${Math.round(l.getBoundingClientRect().height)}px: ${l.textContent.trim().replace(/\s+/g, " ").slice(0, 40)}`),
  }
  const largos = []
  for (const p of main.querySelectorAll("p, li, dd, label, figcaption, summary")) {
    if (!vis(p)) continue
    if (p.closest(".ProseMirror,[contenteditable='true'],[data-slot='editor-docs']")) continue
    if (p.querySelector("p, li, ul, ol, div")) continue
    const t = p.textContent.trim().replace(/\s+/g, " ")
    if (t.length < 76) continue
    const range = document.createRange()
    range.selectNodeContents(p)
    const linhasY = new Set([...range.getClientRects()].filter((r) => r.width > 1).map((r) => Math.round(r.top / 4)))
    const n = Math.max(1, linhasY.size)
    const cpl = Math.round(t.length / n)
    if (cpl > 75 && !/https?:\/\//.test(t)) largos.push({ cpl, linhas: n, fs: parseFloat(getComputedStyle(p).fontSize), texto: t.slice(0, 60) })
  }
  res.textosAcimaDe75 = largos.slice(0, 12)
  return res
}

const browser = await chromium.launch({ channel: "chrome" })
const out = []
for (const w of [390, 1440]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w === 390 ? 844 : 900 }, reducedMotion: "reduce" })
  for (const rota of ROTAS) {
    const p = await ctx.newPage()
    const erros = []
    p.on("console", (m) => m.type() === "error" && erros.push(m.text().slice(0, 200)))
    p.on("pageerror", (e) => erros.push("pageerror: " + e.message.slice(0, 200)))
    let status = 0
    try {
      const r = await p.goto(BASE + rota, { waitUntil: "networkidle", timeout: 120000 })
      status = r?.status() ?? 0
    } catch (e) {
      erros.push("goto " + e.message.slice(0, 100))
    }
    await p.waitForTimeout(700)
    await p.screenshot({ path: path.join(DIR, `${nome(rota)}-${w}.png`) })
    const m = await p.evaluate(medir).catch((e) => ({ erro: e.message }))
    const nav = await p.evaluate(() => {
      const n = document.querySelector("nav[aria-label='Admin']")
      if (!n) return null
      const itens = [...n.querySelectorAll("a")].map((a) => ({ rotulo: a.textContent.trim(), href: a.getAttribute("href"), atual: a.getAttribute("aria-current") }))
      return { itens, painel1toque: itens.some((i) => i.href === "/admin") }
    })
    out.push({ largura: w, rota, status, final: p.url().replace(BASE, ""), erros, nav, ...m })
    await p.close()
  }
  await ctx.close()
}
await browser.close()
fs.writeFileSync(path.join(DIR, "admin-layout.json"), JSON.stringify({ data: new Date().toISOString(), rodada: "R6 revisor R3 r1", out }, null, 1))
for (const o of out) {
  console.log(`${o.largura} ${o.rota} [${o.status}] -> ${o.final} rolH=${o.rolagemHorizontal} h1=${JSON.stringify(o.h1?.map((h) => `${h.texto}|${h.familia}|${h.peso}|${h.tamanho}`))} niveis=${JSON.stringify(o.niveis)} sub2=${JSON.stringify(o.secoesCom2NiveisDeSub)}`)
  console.log(`   topo=${JSON.stringify(o.espacosTopo?.map((e) => e.px))} antesH2=${JSON.stringify(o.espacoAntesDeH2?.map((e) => e.h2.slice(0, 18) + ":" + e.px))}`)
  console.log(`   linhas=${JSON.stringify(o.linhas)} cpl75=${JSON.stringify(o.textosAcimaDe75?.map((t) => t.cpl + "/" + t.fs + ":" + t.texto.slice(0, 30)))}`)
  console.log(`   nav=${JSON.stringify(o.nav?.itens?.map((i) => i.rotulo + (i.atual ? "*" : "")))} erros=${o.erros.length ? JSON.stringify(o.erros.slice(0, 2)) : 0}`)
}
