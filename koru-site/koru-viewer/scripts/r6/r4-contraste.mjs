// R6 revisor R4 (A11Y-13): espectro de contraste calculado sobre as cores computadas.
// Para cada rota/largura: as 6 menores razões de texto (corpo ≥ 7, demais ≥ 4,5), texto sobre imagem
// (detectado por elementsFromPoint), ícones/limites de campos (≥ 3) e anel de foco (≥ 3 contra o fundo).
// Uso: BASE=http://localhost:3000 node scripts/r6/r4-contraste.mjs [rotas,separadas]
import { chromium } from "playwright"
import { writeFileSync } from "node:fs"
import { ROTAS_LEITOR, ROTAS_ADMIN } from "./r4-medidas-pagina.mjs"
const base = process.env.BASE ?? "http://localhost:3000"
const rotas = process.argv[2] ? process.argv[2].split(",") : [...ROTAS_LEITOR, ...ROTAS_ADMIN]
const b = await chromium.launch({ channel: "chrome" })
const res = []
function medir() {
  const ctx = document.createElement("canvas").getContext("2d")
  const parse = (s) => { ctx.fillStyle = "#000"; ctx.fillStyle = s; const v = ctx.fillStyle; if (v.startsWith("#")) return [parseInt(v.slice(1, 3), 16), parseInt(v.slice(3, 5), 16), parseInt(v.slice(5, 7), 16), 1]; const p = v.match(/\(([^)]+)\)/)[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p[3] ?? 1] }
  const mix = (t, b) => { const a = t[3]; return [t[0] * a + b[0] * (1 - a), t[1] * a + b[1] * (1 - a), t[2] * a + b[2] * (1 - a), 1] }
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]) }
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) }
  const opac = (e) => { let o = 1, n = e; while (n && n.nodeType === 1) { o *= Number(getComputedStyle(n).opacity); n = n.parentElement } return o }
  const fundo = (e) => { const pilha = []; let n = e; while (n && n.nodeType === 1) { const bg = parse(getComputedStyle(n).backgroundColor); if (bg[3] > 0) pilha.push(bg); if (bg[3] >= 1) break; n = n.parentElement } let c = [255, 255, 255, 1]; for (let i = pilha.length - 1; i >= 0; i--) c = mix(pilha[i], c); return c }
  const sobreImagem = (e) => {
    const r = e.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2
    if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return null
    const pilha = document.elementsFromPoint(x, y); const i = pilha.indexOf(e); if (i < 0) return null
    for (const el of pilha.slice(i)) { const c = getComputedStyle(el); if (["IMG", "VIDEO", "CANVAS", "PICTURE"].includes(el.tagName) || (c.backgroundImage !== "none" && !c.backgroundImage.includes("gradient"))) return el.tagName; if (parse(c.backgroundColor)[3] >= 1) return null }
    return null
  }
  const vis = (e) => { const r = e.getBoundingClientRect(); if (r.width <= 1 || r.height <= 1) return false; if (e.checkVisibility && !e.checkVisibility({ contentVisibilityAuto: true, opacityProperty: true, visibilityProperty: true })) return false; if (e.closest(".sr-only, nextjs-portal")) return false; const d = e.closest("details:not([open])"); if (d && !e.closest("summary")) return false; return true }
  const textos = []
  const imagem = []
  for (const e of document.querySelectorAll("body *")) {
    if (["SCRIPT", "STYLE", "NOSCRIPT", "TITLE"].includes(e.tagName)) continue
    if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue
    if (!vis(e)) continue
    const cs = getComputedStyle(e)
    let cor = parse(cs.color); cor = [cor[0], cor[1], cor[2], cor[3] * opac(e)]
    const bg = fundo(e); const rz = ratio(mix(cor, bg), bg)
    const fs = parseFloat(cs.fontSize)
    const corpo = !!e.closest("main, article") && /^(P|LI|BLOCKQUOTE|DD|TD)$/.test(e.tagName) && fs >= 16 && !e.closest("nav, header, footer, button, a, aside, [role=dialog]")
    const t = e.textContent.trim().replace(/\s+/g, " ").slice(0, 36)
    textos.push({ t, tag: e.tagName, rz: +rz.toFixed(2), corpo, fs, cor: cs.color, bg: `rgb(${bg.slice(0, 3).map(Math.round)})` })
    const si = sobreImagem(e); if (si) imagem.push({ t, sobre: si, cor: cs.color, sombra: cs.textShadow })
  }
  const falhaCorpo = textos.filter((x) => x.corpo && x.rz < 7)
  const falhaDemais = textos.filter((x) => !x.corpo && x.rz < 4.5)
  const menores = [...textos].sort((a, b) => a.rz - b.rz).slice(0, 6)
  const corpoMin = Math.min(...textos.filter((x) => x.corpo).map((x) => x.rz))
  // ícones e campos
  const nt = []
  for (const s of document.querySelectorAll("button svg, a svg, [role=button] svg")) {
    if (!vis(s)) continue
    const cs = getComputedStyle(s); let c = parse(cs.fill && cs.fill !== "none" && !cs.fill.startsWith("url") ? cs.fill : cs.stroke !== "none" ? cs.stroke : cs.color)
    if (c[3] === 0) c = parse(cs.color)
    const bg = fundo(s.parentElement); const rz = ratio(mix([c[0], c[1], c[2], c[3] * opac(s)], bg), bg)
    if (rz < 3) nt.push({ el: "ícone em " + ((s.closest("button,a,[role=button]")?.getAttribute("aria-label") || s.closest("button,a,[role=button]")?.textContent || "").trim().slice(0, 30)), rz: +rz.toFixed(2) })
  }
  for (const f of document.querySelectorAll("input:not([type=hidden]):not([type=file]), select, textarea, [role=switch], [role=checkbox]")) {
    if (!vis(f)) continue
    const cs = getComputedStyle(f); const outer = fundo(f.parentElement)
    const bw = parseFloat(cs.borderBottomWidth)
    const rzB = bw > 0 ? ratio(mix(parse(cs.borderBottomColor), outer), outer) : 0
    const rzF = ratio(mix(parse(cs.backgroundColor), outer), outer)
    if (Math.max(rzB, rzF) < 3) nt.push({ el: `limite do campo ${f.tagName.toLowerCase()} ${f.id || f.name || f.getAttribute("aria-label") || f.placeholder || ""}`.slice(0, 60), rz: +Math.max(rzB, rzF).toFixed(2), borda: cs.borderBottomColor, fundo: cs.backgroundColor })
  }
  return { nTextos: textos.length, corpoMin, falhaCorpo: falhaCorpo.slice(0, 8), nFalhaCorpo: falhaCorpo.length, falhaDemais: falhaDemais.slice(0, 8), nFalhaDemais: falhaDemais.length, menores, imagem: imagem.slice(0, 6), naoTexto: nt.slice(0, 10), nNaoTexto: nt.length }
}
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } })
  for (const r of rotas) {
    await p.goto(base + r, { waitUntil: "load", timeout: 240000 }).catch(() => {})
    await p.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {})
    await p.waitForTimeout(600)
    const m = await p.evaluate(medir).catch((e) => ({ erro: e.message.slice(0, 120) }))
    // anel de foco: foca o primeiro botão/link visível do conteúdo e mede outline contra o fundo
    const anel = await p.evaluate(() => {
      const ctx = document.createElement("canvas").getContext("2d")
      const parse = (s) => { ctx.fillStyle = "#000"; ctx.fillStyle = s; const v = ctx.fillStyle; if (v.startsWith("#")) return [parseInt(v.slice(1, 3), 16), parseInt(v.slice(3, 5), 16), parseInt(v.slice(5, 7), 16)]; return v.match(/\(([^)]+)\)/)[1].split(/[ ,/]+/).map(Number) }
      const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]) }
      const el = [...document.querySelectorAll("main a[href], main button")].find((e) => e.getBoundingClientRect().width > 1)
      if (!el) return null
      el.focus({ focusVisible: true })
      const cs = getComputedStyle(el)
      let n = el.parentElement, bg = [255, 255, 255]; while (n) { const c = getComputedStyle(n).backgroundColor; const p = parse(c); if (!/rgba\(.*,\s*0\)/.test(c) && c !== "transparent") { bg = p; break } n = n.parentElement }
      const oc = parse(cs.outlineColor); const x = lum(oc), y = lum(bg)
      return { el: (el.getAttribute("aria-label") || el.textContent).trim().slice(0, 30), outline: `${cs.outlineStyle} ${cs.outlineWidth} ${cs.outlineColor}`, rz: +((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)).toFixed(2) }
    }).catch(() => null)
    res.push({ vp: w, rota: r, ...m, anel })
    console.log(w, r, "corpoMin", m.corpoMin?.toFixed?.(2), "falhaCorpo", m.nFalhaCorpo, "falhaDemais", m.nFalhaDemais, "naoTexto<3", m.nNaoTexto, "sobreImagem", m.imagem?.length, "menor", m.menores?.[0] ? `${m.menores[0].rz} "${m.menores[0].t}"` : "", "anel", anel?.rz)
  }
  await p.close()
}
await b.close()
writeFileSync("../ux/evidencias/R6/A11Y-13/contraste.json", JSON.stringify({ data: new Date().toISOString(), rodada: "R6 revisor R4", res }, null, 1))
