// R6 · Revisor R3 (rodada 1): HEU-13 e HEU-14 (e insumos de HEU-11/12) em todas as rotas do leitor e do admin.
// - ícones sozinhos: nome acessível e dica (title, tooltip Radix ou texto visível)
// - item de navegação atual marcado (aria-current)
// - título da obra visível ou a 1 toque depois de rolar até o meio
// - fim de texto indica o próximo
// - todas as strings visíveis (botões, links, rótulos) para revisão de linguagem; busca de jargão
// Uso: BASE=http://localhost:3000 node scripts/r6/revisor-r3-heuristicas.mjs
import { chromium } from "playwright"
import fs from "node:fs"
import path from "node:path"

const BASE = process.env.BASE ?? "http://localhost:3000"
const DIR = path.resolve(process.cwd(), "../ux/evidencias/R6/R3-revisor")
fs.mkdirSync(DIR, { recursive: true })
const LEITOR = [
  "/", "/livro/01", "/livro/08", "/livro/epilogo", "/contos/amara", "/contos/orike", "/biblia/manifesto", "/biblia/parte-01", "/biblia/parte-06", "/biblia/parte-08",
  "/mundo", "/personagens/temiku", "/perguntas-ao-mundo", "/perguntas-ao-mundo/exemplo-luz", "/entrar", "/manutencao", "/nao-existe-r3",
]
const ADMIN = [
  "/admin", "/admin/texto/novo", "/admin/texto/contos/amara", "/admin/texto/contos/amara?parte=audio", "/admin/texto/contos/amara?parte=divulgar",
  "/admin/leitoras", "/admin/leitoras/contos/amara", "/admin/conexoes", "/admin/arquivo", "/admin/arquivo/ao-vivo",
  "/admin/arquivo/configuracoes", "/admin/arquivo/conversas", "/admin/arquivo/cadastros",
]
const JARGAO = /\b(API|token|webhook|RSS|UTM|utm_\w*|slug|MDX|markdown|frontmatter|SEO|OG|og:|cache|deploy|RPC|Supabase|bucket|upload|preview|draft|status|keepalive|endpoint|OAuth|login|logout|dashboard|feed|story|stories|post|link|bio|template|layout|banner|banners|hero|slot|alt|offline|online|admin|backend|frontend|query|ID|id|URL|url|PNG|JPEG|HTML|CSV|e-mail|email|online|Gerar|Ok|OK)\b/g

function coletar() {
  const vis = (el) => {
    const r = el.getBoundingClientRect()
    if (r.width < 2 || r.height < 2) return false
    const cs = getComputedStyle(el)
    if (cs.visibility === "hidden" || cs.display === "none" || Number(cs.opacity) === 0) return false
    if (el.closest("[inert],[hidden],.sr-only,[aria-hidden='true']")) return false
    const d = el.closest("details")
    if (d && !d.open && !el.closest("summary")) return false
    return true
  }
  const nomeAcessivel = (el) => {
    const lb = el.getAttribute("aria-labelledby")
    if (lb) return lb.split(/\s+/).map((id) => document.getElementById(id)?.textContent ?? "").join(" ").trim()
    return (el.getAttribute("aria-label") || el.textContent || el.getAttribute("title") || "").trim().replace(/\s+/g, " ")
  }
  const interativos = [...document.querySelectorAll("a[href], button, [role='button'], [role='tab'], [role='radio'], [role='menuitem'], summary, input, select, textarea")].filter(vis)
  const icones = []
  const rotulos = []
  for (const el of interativos) {
    const visivel = [...el.childNodes].map((n) => (n.nodeType === 3 ? n.textContent : n.nodeType === 1 && !n.matches(".sr-only,svg,[aria-hidden='true']") ? n.innerText ?? "" : "")).join("").trim()
    const nome = nomeAcessivel(el)
    const tag = el.tagName.toLowerCase()
    if (!visivel && el.querySelector("svg") && !["input", "select", "textarea"].includes(tag)) {
      const dica = el.getAttribute("title") || (el.getAttribute("data-slot") === "tooltip-trigger" || el.closest("[data-slot='tooltip-trigger']") ? "tooltip" : "") || (el.getAttribute("data-state") && el.hasAttribute("aria-describedby") ? "tooltip?" : "")
      icones.push({ nome, dica: dica || null, aria: el.getAttribute("aria-label") })
    }
    if (["button", "a", "summary"].includes(tag) || el.getAttribute("role")) rotulos.push((visivel || nome).replace(/\s+/g, " ").slice(0, 70))
  }
  const nav = [...document.querySelectorAll("nav")].filter(vis).map((n) => ({
    rotulo: n.getAttribute("aria-label"),
    atual: [...n.querySelectorAll("[aria-current]")].map((a) => a.textContent.trim().slice(0, 30)),
    itens: [...n.querySelectorAll("a")].filter(vis).length,
  }))
  const texto = (document.querySelector("main") ?? document.body).innerText
  return { icones, rotulos: [...new Set(rotulos)], nav, texto, h1: document.querySelector("h1")?.textContent.trim().slice(0, 60) ?? null }
}

const browser = await chromium.launch({ channel: "chrome" })
const out = []
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce" })
  for (const rota of [...LEITOR, ...ADMIN]) {
    const p = await ctx.newPage()
    const erros = []
    p.on("pageerror", (e) => erros.push(e.message.slice(0, 150)))
    let status = 0
    try {
      const r = await p.goto(BASE + rota, { waitUntil: "networkidle", timeout: 120000 })
      status = r?.status() ?? 0
    } catch (e) {
      erros.push("goto " + e.message.slice(0, 80))
    }
    await p.waitForTimeout(500)
    const c = await p.evaluate(coletar)
    const r = { largura: w, rota, status, erros, ...c }
    // jargão nas strings visíveis
    r.jargao = [...new Set((c.texto + "\n" + c.rotulos.join("\n")).match(JARGAO) ?? [])]
    // leitura: rola até o meio e vê se há título/rótulo da obra visível ou um gatilho de sumário a 1 toque
    if (/^\/(livro|contos|biblia|mundo)/.test(rota)) {
      await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight / 2))
      await p.waitForTimeout(500)
      r.noMeio = await p.evaluate(() => {
        const vis = (el) => { const b = el.getBoundingClientRect(); return b.width > 2 && b.height > 2 && b.bottom > 0 && b.top < innerHeight && getComputedStyle(el).visibility !== "hidden" && !el.closest("[inert],[aria-hidden='true']") }
        const fixos = [...document.querySelectorAll("header, [data-slot], button, a")].filter(vis).filter((el) => { let n = el; while (n && n !== document.body) { const pos = getComputedStyle(n).position; if (pos === "fixed" || pos === "sticky") return true; n = n.parentElement } return false })
        const textos = [...new Set(fixos.map((f) => (f.getAttribute("aria-label") || f.innerText || "").trim().replace(/\s+/g, " ").slice(0, 60)).filter(Boolean))]
        return { fixosVisiveis: textos.slice(0, 12) }
      })
      // fim de texto
      await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
      await p.waitForTimeout(600)
      r.fim = await p.evaluate(() => {
        const f = document.querySelector("[data-slot='fim-de-texto'], [data-slot='proximo-link'], footer [rel='next'], a[rel='next']")
        const prox = [...document.querySelectorAll("a")].filter((a) => /próxim|seguir|continuar|ler o|começar|ir para/i.test(a.innerText) || a.getAttribute("rel") === "next").map((a) => a.innerText.trim().replace(/\s+/g, " ").slice(0, 80) + " -> " + a.getAttribute("href"))
        return { bloco: f ? f.innerText.replace(/\s+/g, " ").slice(0, 200) : null, proximos: prox.slice(0, 6) }
      })
    }
    delete r.texto
    out.push(r)
    await p.close()
  }
  await ctx.close()
}
await browser.close()
fs.writeFileSync(path.join(DIR, "heuristicas.json"), JSON.stringify({ data: new Date().toISOString(), rodada: "R6 revisor R3 r1", out }, null, 1))
for (const r of out) {
  console.log(`${r.largura} ${r.rota} [${r.status}] h1=${r.h1} erros=${r.erros.length}`)
  const semDica = r.icones.filter((i) => !i.dica)
  const semNome = r.icones.filter((i) => !i.nome)
  console.log(`   icones=${r.icones.length} semNome=${semNome.length} semDica=${JSON.stringify(semDica.map((i) => i.nome).slice(0, 14))}`)
  console.log(`   nav=${JSON.stringify(r.nav.map((n) => `${n.rotulo}:${n.atual.join("/") || "-"}(${n.itens})`))} jargao=${JSON.stringify(r.jargao)}`)
  if (r.noMeio) console.log(`   meio=${JSON.stringify(r.noMeio.fixosVisiveis)}`)
  if (r.fim) console.log(`   fim=${JSON.stringify(r.fim)}`)
}
