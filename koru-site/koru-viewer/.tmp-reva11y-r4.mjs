import { chromium } from "@playwright/test"
import fs from "fs"
const axeSrc = fs.readFileSync("node_modules/axe-core/axe.min.js", "utf8")
const B = "http://localhost:3200"
const OUT = "../ux/evidencias"
const LEITOR = ["/", "/livro/01", "/livro/epilogo", "/contos/amara", "/contos/kairo", "/biblia/parte-01", "/biblia/glossario-de-koru", "/mundo", "/personagens/temiku", "/personagens/oruku", "/perguntas-ao-mundo", "/perguntas-ao-mundo/exemplo-luz", "/entrar", "/manutencao", "/nao-existe"]
const ADMIN = ["/admin", "/admin/texto/novo", "/admin/texto/livro/01", "/admin/leitoras", "/admin/leitoras/contos/amara?periodo=7d", "/admin/arquivo", "/admin/arquivo/imagens/capa", "/admin/arquivo/home", "/admin/arquivo/conversas", "/admin/arquivo/cadastros", "/admin/arquivo/configuracoes"]
const ROTAS = process.argv[3] ? process.argv[3].split(",") : [...LEITOR, ...ADMIN]
const W = Number(process.argv[2] || 390)
const H = W < 800 ? 844 : 900

function lum(c) { const m = c.match(/[\d.]+/g); if (!m) return null; const [r, g, b] = m.slice(0, 3).map(Number).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }); return 0.2126 * r + 0.7152 * g + 0.0722 * b }

const br = await chromium.launch()
const ctx = await br.newContext({ viewport: { width: W, height: H }, hasTouch: W < 800, isMobile: false })
const p = await ctx.newPage()
const res = []
for (const r of ROTAS) {
  const o = { r, w: W }
  try {
    const resp = await p.goto(B + r, { waitUntil: "domcontentloaded", timeout: 120000 })
    o.status = resp.status()
    await p.waitForLoadState("load",{timeout:20000}).catch(()=>{}); await p.waitForTimeout(1500)
    // semântica + alvos
    Object.assign(o, await p.evaluate(() => {
      const vis = e => { const s = getComputedStyle(e); if (s.visibility === "hidden" || s.display === "none") return false; if (e.closest("[inert],[aria-hidden=true]")) return false; const b = e.getBoundingClientRect(); return b.width > 2 && b.height > 2 }
      const sel = "a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=link],[role=tab],[role=menuitem],[role=checkbox],[role=switch],[tabindex]:not([tabindex='-1'])"
      const els = [...document.querySelectorAll(sel)].filter(vis)
      const boxes = []
      const small = []
      for (const e of els) {
        const s = getComputedStyle(e)
        if (e.tagName === "A" && s.display === "inline" && e.closest("p,li,blockquote,dd,figcaption")) continue
        if (e.matches("[contenteditable], .ProseMirror")) continue
        const b = e.getBoundingClientRect()
        let w = b.width, h = b.height, L = b.left, T = b.top
        for (const ps of ["::before", "::after"]) { const q = getComputedStyle(e, ps); if (q.content !== "none" && q.position === "absolute") { const pw = parseFloat(q.width) || 0, ph = parseFloat(q.height) || 0; if (pw > w) { L -= (pw - w) / 2; w = pw } if (ph > h) { T -= (ph - h) / 2; h = ph } } }
        // input checkbox/radio: o label pode ser o alvo
        if ((e.type === "checkbox" || e.type === "radio") && e.labels && e.labels[0]) { const lb = e.labels[0].getBoundingClientRect(); if (lb.width * lb.height > w * h) { w = lb.width; h = lb.height; L = lb.left; T = lb.top } }
        const nome = (e.getAttribute("aria-label") || e.textContent || e.name || e.id || "").trim().replace(/\s+/g, " ").slice(0, 30)
        boxes.push({ e, L, T, w, h, nome })
        if (w < 43.5 || h < 43.5) small.push(`${e.tagName}${e.className && typeof e.className === "string" ? "" : ""} "${nome}" ${Math.round(w)}x${Math.round(h)}`)
      }
      let sobre = []
      for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i], b = boxes[j]
        if (a.e.contains(b.e) || b.e.contains(a.e)) continue
        const ox = Math.min(a.L + a.w, b.L + b.w) - Math.max(a.L, b.L), oy = Math.min(a.T + a.h, b.T + b.h) - Math.max(a.T, b.T)
        if (ox > 0.5 && oy > 0.5) sobre.push(`"${a.nome}" x "${b.nome}" ${Math.round(ox)}x${Math.round(oy)}`)
      }
      const h1 = document.querySelectorAll("h1").length
      const hs = [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].filter(h => !h.closest("[hidden]")).map(h => +h.tagName[1])
      let salto = 0; for (let i = 1; i < hs.length; i++) if (hs[i] - hs[i - 1] > 1) salto++
      const foc = [...document.querySelectorAll("a[href],button,input,select,textarea,[tabindex]")].filter(e => e.tabIndex >= 0 && vis(e) && !e.disabled)
      const primeiro = foc[0] ? (foc[0].textContent || foc[0].getAttribute("aria-label") || "").trim().slice(0, 40) : null
      // clicáveis sem foco: elementos com cursor pointer não focáveis e sem ancestral focável
      const clic = [...document.querySelectorAll("div,span,li,img,svg,p")].filter(e => vis(e) && getComputedStyle(e).cursor === "pointer" && e.tabIndex < 0 && !e.closest("a,button,label,summary,[role=button],[tabindex],input,select,textarea,[contenteditable]")).map(e => e.tagName + "." + String(e.className).slice(0, 40))
      const campos = [...document.querySelectorAll("input:not([type=hidden]):not([type=checkbox]):not([type=radio]),textarea,select")].filter(vis).map(e => ({ n: e.name || e.id || e.type, fs: parseFloat(getComputedStyle(e).fontSize) }))
      const progresso = [...document.querySelectorAll("[role=progressbar],[aria-live]")].map(e => e.tagName + "[" + (e.getAttribute("role") || "") + " live=" + e.getAttribute("aria-live") + " hidden=" + e.closest("[aria-hidden=true]") + "]")
      return { title: document.title, lang: document.documentElement.lang, h1, saltos: salto, alvos: boxes.length, small, sobre: sobre.slice(0, 10), nSobre: sobre.length, primeiroFoc: primeiro, clicSemFoco: clic.slice(0, 8), campos, lives: progresso }
    }))
    // axe
    await p.evaluate(axeSrc + ";0")
    o.axe = await p.evaluate(async () => { const r = await axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] } }); return r.violations.map(v => ({ id: v.id, imp: v.impact, n: v.nodes.length, ex: v.nodes.slice(0, 3).map(n => n.target.join(" ") + " :: " + (n.failureSummary || "").slice(0, 160)) })) })
    o.aaa = await p.evaluate(async () => { const r = await axe.run(document, { runOnly: ["color-contrast-enhanced"] }); return r.violations.flatMap(v => v.nodes.map(n => n.target.join(" ") + " :: " + (n.any[0]?.message || "").slice(0, 120))) })
    // foco: Tab
    await p.evaluate(() => { window.scrollTo(0, 0); document.activeElement?.blur?.() })
    const focos = []
    for (let i = 0; i < 70; i++) {
      await p.keyboard.press("Tab")
      await p.waitForTimeout(60)
      const f = await p.evaluate(() => {
        const e = document.activeElement; if (!e || e === document.body) return null
        const s = getComputedStyle(e)
        let ow = s.outlineStyle !== "none" ? parseFloat(s.outlineWidth) : 0
        let ring = /0px 0px 0px [2-9]/.test(s.boxShadow) || /inset 0px 0px 0px [2-9]/.test(s.boxShadow)
        // fundo atrás
        let bg = null, x = e.parentElement; while (x) { const c = getComputedStyle(x).backgroundColor; if (c && c !== "rgba(0, 0, 0, 0)" && c !== "transparent") { bg = c; break } x = x.parentElement } bg = bg || "rgb(249, 249, 247)"
        const b = e.getBoundingClientRect()
        const pts = [[b.left + 2, b.top + 2], [b.right - 2, b.top + 2], [b.left + 2, b.bottom - 2], [b.right - 2, b.bottom - 2], [(b.left + b.right) / 2, (b.top + b.bottom) / 2]]
        let cob = 0, fora = 0, por = null
        for (const [px, py] of pts) { if (px < 0 || py < 0 || px > innerWidth || py > innerHeight) { fora++; continue } const h = document.elementFromPoint(px, py); if (h && !(e.contains(h) || h.contains(e))) { cob++; por = h.tagName + "." + String(h.className).slice(0, 30) } }
        const nome = (e.getAttribute("aria-label") || e.textContent || e.tagName).trim().replace(/\s+/g, " ").slice(0, 30)
        return { nome, tag: e.tagName, ow, oc: s.outlineColor, bg, ring, cob, fora, por, key: e.tagName + nome + Math.round(b.top + scrollY) }
      })
      if (!f) continue
      if (focos.length && focos[0].key === f.key) break
      focos.push(f)
    }
    const L = c => lum(c)
    o.focos = focos.length
    o.focoRuim = focos.filter(f => {
      if (f.tag === "MAIN") return false
      const c1 = L(f.oc), c2 = L(f.bg); const cr = c1 != null && c2 != null ? (Math.max(c1, c2) + 0.05) / (Math.min(c1, c2) + 0.05) : 0
      f.cr = Math.round(cr * 10) / 10
      return !((f.ow >= 2 && cr >= 3) || f.ring)
    }).map(f => `${f.tag} "${f.nome}" ow=${f.ow} cr=${f.cr} oc=${f.oc} bg=${f.bg}`)
    o.focoCoberto = focos.filter(f => f.cob >= 5 - f.fora && f.fora < 5 && f.cob > 0).map(f => `"${f.nome}" por ${f.por}`)
    o.focoParcial = focos.filter(f => f.cob > 0 && f.cob < 5 - f.fora).map(f => `"${f.nome}" ${f.cob}pt por ${f.por}`)
  } catch (e) { o.err = String(e).slice(0, 200) }
  res.push(o)
  console.log(JSON.stringify({ r, w: W, st: o.status, h1: o.h1, small: o.small?.length, sobre: o.nSobre, axe: o.axe?.map(a => a.id + ":" + a.imp + "x" + a.n).join(","), aaa: o.aaa?.length, foco: o.focos, ruim: o.focoRuim?.length, cob: o.focoCoberto?.length, parc: o.focoParcial?.length, err: o.err }))
}
fs.mkdirSync(OUT + "/A11Y-10", { recursive: true })
fs.writeFileSync(`${OUT}/A11Y-10/2026-11-04-r4-varredura-${W}.json`, JSON.stringify(res, null, 1))
await br.close()
