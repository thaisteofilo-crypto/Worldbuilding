// Revisor independente r4 (novos)
import { chromium } from "@playwright/test"
import { writeFileSync, readFileSync, existsSync } from "node:fs"
import { extname, join } from "node:path"
const [modo, larg, saida, red, filtro] = process.argv.slice(2)
const W = Number(larg), H = W < 800 ? 844 : 900
const reduce = red === "reduce"
const ROTAS = ["/", "/livro/01", "/livro/07", "/livro/epilogo", "/contos/amara", "/contos/kairo",
  "/biblia/parte-01", "/biblia/glossario-de-koru", "/mundo", "/personagens/temiku",
  "/personagens/oruku", "/perguntas-ao-mundo", "/perguntas-ao-mundo/exemplo-luz", "/entrar",
  "/manutencao", "/nao-existe", "/admin", "/admin/texto/novo", "/admin/texto/livro/01", "/admin/leitoras",
  "/admin/leitoras/contos/amara?periodo=7d", "/admin/arquivo", "/admin/arquivo/imagens",
  "/admin/arquivo/imagens/capa", "/admin/arquivo/banners", "/admin/arquivo/home",
  "/admin/arquivo/conversas", "/admin/arquivo/cadastros", "/admin/arquivo/configuracoes",
  "/biblia/parte-03", "/contos/temiku"]
let alvos
const SB = modo === "estatico" ? "http://localhost:6199" : "http://localhost:6006"
if (modo === "rotas") alvos = ROTAS.map((r) => ({ id: r, url: "http://localhost:3200" + r }))
else if (modo === "estatico") {
  const idx = JSON.parse(readFileSync("storybook-static/index.json", "utf8"))
  alvos = Object.values(idx.entries).filter((e) => e.type === "story").map((e) => ({ id: e.id, url: SB + "/iframe.html?id=" + e.id + "&viewMode=story", tags: e.tags }))
}
else {
  const idx = await (await fetch("http://localhost:6006/index.json")).json()
  alvos = Object.values(idx.entries).filter((e) => e.type === "story").map((e) => ({ id: e.id, url: `http://localhost:6006/iframe.html?id=${e.id}&viewMode=story` }))
}
if (filtro) alvos = alvos.filter((a) => new RegExp(filtro).test(a.id))
const browser = await chromium.launch()
const ctx = await browser.newContext({ viewport: { width: W, height: H }, reducedMotion: reduce ? "reduce" : "no-preference" })
const page = await ctx.newPage()
const MIME = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2", ".woff": "font/woff", ".avif": "image/avif" }
if (modo === "estatico") await ctx.route("http://localhost:6199/**", (rt) => { const u = new URL(rt.request().url()); let f = join("storybook-static", decodeURIComponent(u.pathname)); if (u.pathname.endsWith("/")) f = join(f, "index.html"); if (!existsSync(f)) return rt.fulfill({ status: 404, body: "" }); rt.fulfill({ status: 200, body: readFileSync(f), headers: { "content-type": MIME[extname(f)] || "application/octet-stream" } }) })
let errosPag = []
page.on("pageerror", (e) => errosPag.push("pageerror " + String(e.message).slice(0, 160)))
page.on("console", (m) => { if (m.type() === "error") errosPag.push("console " + m.text().slice(0, 160)) })
const res = []
const TOK = ["cubic-bezier(0.23, 1, 0.32, 1)", "cubic-bezier(0.77, 0, 0.175, 1)", "cubic-bezier(0.32, 0.72, 0, 1)", "ease"]

for (const a of alvos) {
  const r = { id: a.id, tags: a.tags }
  errosPag = []
  try {
    await page.goto(a.url, { waitUntil: "load", timeout: 180000 })
    if (modo !== "rotas") await page.waitForFunction(() => !document.body.classList.contains("sb-show-preparing-story") && (document.body.classList.contains("sb-show-main") || document.body.classList.contains("sb-show-errordisplay")), null, { timeout: 60000 })
    await page.waitForTimeout(1200)
    r.sbErro = await page.evaluate(() => document.body.classList.contains("sb-show-errordisplay"))
    // estático
    Object.assign(r, await page.evaluate(({ TOK, sb }) => {
      const out = { fontes: [], fontesDoc: [], cantos: [], mov: [], reduce: [], ux: {} }
      const root = (sb && document.querySelector("#storybook-root")) || document.body
      const all = sb ? [...document.body.querySelectorAll("*")].filter((e) => !e.closest("[class*=sb-]:not(body)") && !e.closest("#storybook-docs")) : [...document.body.querySelectorAll("*")]
      const vis = (el) => { const cs = getComputedStyle(el), b = el.getBoundingClientRect(); return b.width > 0 && b.height > 0 && cs.visibility !== "hidden" && cs.display !== "none" && el.checkVisibility({ checkOpacity: true }) }
      const nome = (el) => `${el.tagName.toLowerCase()}${el.dataset.slot ? "[" + el.dataset.slot + "]" : ""}.${(el.getAttribute("class") || "").slice(0, 90)}`
      const tr = (c) => c === "rgba(0, 0, 0, 0)" || c === "transparent"
      // fontes
      document.fonts.forEach((f) => { if (f.status === "loaded" && !/nextjs/i.test(f.family)) out.fontesDoc.push(f.family) })
      out.fontesDoc = [...new Set(out.fontesDoc)]
      const fs = new Set()
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
      while (w.nextNode()) { const n = w.currentNode, p = n.parentElement; if (!n.textContent.trim() || !p || p.closest("script,style,noscript,template,[class*=sb-]:not(body),#storybook-docs")) continue; if (!p.checkVisibility()) continue; const f = getComputedStyle(p).fontFamily; if (!/^["']?(__)?inter|^["']?__Inter|^["']?Inter/i.test(f.split(",")[0].trim()) && !/inter/i.test(f.split(",")[0])) fs.add(f.split(",")[0] + " @ " + nome(p)) }
      // svg text
      document.querySelectorAll("svg text").forEach((t) => { const f = getComputedStyle(t).fontFamily; if (!/inter/i.test(f.split(",")[0])) fs.add("svg:" + f) })
      out.fontes = [...fs].slice(0, 30)
      // cantos (estrito: sem descontar recorte do pai, mas desconta canto que coincide com o canto arredondado do pai recortador)
      const raios = (cs) => ["TopLeft", "TopRight", "BottomRight", "BottomLeft"].map((c) => parseFloat(cs["border" + c + "Radius"]) || 0)
      const fundoPai = (el) => { for (let p = el.parentElement; p; p = p.parentElement) { const c = getComputedStyle(p).backgroundColor; if (!tr(c)) return c } return "rgb(255, 255, 255)" }
      const caixa = (el, cs) => { const borda = ["Top", "Right", "Bottom", "Left"].some((l) => parseFloat(cs["border" + l + "Width"]) > 0 && cs["border" + l + "Style"] !== "none" && !tr(cs["border" + l + "Color"])); const fundo = !tr(cs.backgroundColor) && cs.backgroundColor !== fundoPai(el); return { borda, fundo, todasBordas: ["Top", "Right", "Bottom", "Left"].every((l) => parseFloat(cs["border" + l + "Width"]) > 0 && cs["border" + l + "Style"] !== "none") } }
      for (const el of all) {
        if (el.closest("svg")) continue
        const cs = getComputedStyle(el), b = el.getBoundingClientRect()
        if (!vis(el) || b.width < 20 || b.height < 20 || cs.display === "inline") continue
        const c = caixa(el, cs)
        // borda só de um lado (separador) não é caixa
        if (!(c.fundo || c.todasBordas || el.tagName === "IMG")) continue
        if (b.width >= innerWidth - 1) continue
        const rr = raios(cs)
        const livre = [!(b.left <= 1 || b.top <= 1), !(b.right >= innerWidth - 1 || b.top <= 1), !(b.right >= innerWidth - 1 || b.bottom >= innerHeight - 1), !(b.left <= 1 || b.bottom >= innerHeight - 1)]
        const ruins = rr.map((v, i) => livre[i] && v === 0)
        if (!ruins.some(Boolean)) continue
        // canto escondido por pai recortado e arredondado no mesmo canto?
        let clipado = false
        for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) { const pc = getComputedStyle(p); if (pc.overflow !== "visible" || pc.overflowX !== "visible") { const pb = p.getBoundingClientRect(); const pr = raios(pc); const coinc = [Math.abs(b.left - pb.left) < 2 && Math.abs(b.top - pb.top) < 2, Math.abs(b.right - pb.right) < 2 && Math.abs(b.top - pb.top) < 2, Math.abs(b.right - pb.right) < 2 && Math.abs(b.bottom - pb.bottom) < 2, Math.abs(b.left - pb.left) < 2 && Math.abs(b.bottom - pb.bottom) < 2]; if (ruins.every((x, i) => !x || (coinc[i] && pr[i] > 0))) clipado = true; break } }
        if (clipado) continue
        out.cantos.push(`${nome(el)} ${Math.round(b.width)}x${Math.round(b.height)} raio ${rr.join("/")}`)
      }
      // mov: interativos
      const ms = (s) => s.split(",").map((x) => (x.trim().endsWith("ms") ? parseFloat(x) : parseFloat(x) * 1000))
      const cur = (s) => s.split(/,(?![^(]*\))/).map((x) => x.trim())
      const sel = "a,button,input,textarea,select,summary,[role=button],[role=tab],[role=menuitem],[role=radio],[tabindex]:not([tabindex='-1'])"
      const inter = all.filter((e) => e.matches(sel) && vis(e))
      for (const el of inter) {
        const cs = getComputedStyle(el), d = ms(cs.transitionDuration), t = cur(cs.transitionTimingFunction), p = cs.transitionProperty
        if (!d.some((x) => x > 0)) continue
        const pr = []
        if (/\ball\b/.test(p)) pr.push("all")
        const f = [...new Set(t.filter((x) => !TOK.includes(x)))]; if (f.length) pr.push("curva " + f.join("|"))
        const fd = d.filter((x) => x > 0 && ![150, 200, 300].includes(Math.round(x))); if (fd.length) pr.push("dur " + cs.transitionDuration)
        if (/(^|,\s*)(width|height|top|left|right|bottom|margin|padding)/.test(p)) pr.push("layout " + p)
        if (pr.length) out.mov.push(nome(el) + " -> " + pr.join("; "))
      }
      // reduce: todo elemento com transição de movimento ou >150ms, animações rodando
      for (const el of all) {
        const cs = getComputedStyle(el); if (!vis(el)) continue
        const props = cs.transitionProperty.split(",").map((x) => x.trim()), d = ms(cs.transitionDuration)
        props.forEach((pp, i) => { const dd = d[i % d.length]; if (dd > 0 && /transform|translate|scale|rotate|^all$/.test(pp)) out.reduce.push("trans-mov " + pp + " " + nome(el)); if (dd > 150) out.reduce.push("trans>150 " + pp + " " + dd + " " + nome(el)) })
      }
      out.anims = document.getAnimations().filter((x) => x.playState === "running").map((x) => { const kf = x.effect?.getKeyframes?.() ?? []; return `${x.animationName || x.transitionProperty || "waapi"} ${x.effect?.getTiming?.().duration} it=${x.effect?.getTiming?.().iterations} kf=${[...new Set(kf.flatMap((k) => Object.keys(k).filter((q) => !["offset", "easing", "composite", "computedOffset"].includes(q))))].join("/")} @ ${nome(x.effect?.target ?? document.body)}` })
      // UX dobra
      const dobra = (el) => { const b = el.getBoundingClientRect(); return b.top < innerHeight && b.bottom > 0 }
      const btns = all.filter((e) => e.matches("button,[role=button],input[type=submit],a[data-slot=button],a[class*=rounded-full]") && vis(e) && dobra(e))
      out.ux.botoes = btns.length
      out.ux.pretas = btns.filter((e) => { const cs = getComputedStyle(e); return cs.backgroundColor === "rgb(0, 0, 0)" }).map((e) => (e.textContent || e.getAttribute("aria-label") || "").trim().slice(0, 40))
      const nums = []
      const w2 = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
      while (w2.nextNode()) { const n = w2.currentNode, p = n.parentElement; if (!p || !/\d/.test(n.textContent) || p.closest("script,style,svg")) continue; if (!p.checkVisibility()) continue; const b = p.getBoundingClientRect(); if (b.top < innerHeight && b.bottom > 0) nums.push(n.textContent.trim().slice(0, 30)) }
      out.ux.numeros = nums.length; out.ux.numerosAmostra = nums.slice(0, 12)
      const destr = all.filter((e) => e.matches("button,[role=button],a") && vis(e) && /excluir|apagar|remover|deletar|arquivar/i.test((e.textContent || "") + (e.getAttribute("aria-label") || "")))
      out.ux.destrutivas = destr.length
      // IDV-02/IDV-03
      out.pequenos = []; out.italico = []; out.opac = []; out.corFora = []
      const OK = ["rgb(0, 0, 0)", "rgb(249, 249, 247)", "rgb(255, 255, 255)"]
      const w3 = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
      while (w3.nextNode()) { const n = w3.currentNode, p = n.parentElement; if (!n.textContent.trim() || !p || p.closest("script,style,noscript,template,[class*=sb-]:not(body),#storybook-docs,nextjs-portal,[data-nextjs-toast]")) continue; if (!p.checkVisibility()) continue; const cs = getComputedStyle(p)
        if (parseFloat(cs.fontSize) < 12) out.pequenos.push(cs.fontSize + " " + nome(p) + " «" + n.textContent.trim().slice(0, 20) + "»")
        if (cs.fontStyle !== "normal") out.italico.push(nome(p))
        if (!OK.includes(cs.color)) out.corFora.push(cs.color + " " + nome(p) + " «" + n.textContent.trim().slice(0, 20) + "»")
        for (let q = p; q && q !== document.documentElement; q = q.parentElement) { const o = parseFloat(getComputedStyle(q).opacity); if (o < 1) { out.opac.push(o + " " + nome(q) + " «" + n.textContent.trim().slice(0, 20) + "»"); break } } }
      document.querySelectorAll("svg").forEach((sv) => { if (sv.closest("[class*=sb-]:not(body),#storybook-docs,nextjs-portal") || !sv.checkVisibility() || sv.getAttribute("aria-hidden") === "true" && !sv.closest("button,a")) return; const b = sv.getBoundingClientRect(); if (b.width > 40 || b.width < 8) return; for (let q = sv; q && q !== document.documentElement; q = q.parentElement) { const o = parseFloat(getComputedStyle(q).opacity); if (o < 1) { out.opac.push("icone " + o + " " + nome(q)); break } } })
      for (const k of ["pequenos", "italico", "opac", "corFora"]) out[k] = [...new Set(out[k])].slice(0, 25)
      // IDV-04 tuplas + alturas
      const tup = {}; out.baixos = []
      all.filter((e) => e.matches("button,[role=button],input[type=submit],a[data-slot=button],a[class*=rounded-full]") && vis(e)).forEach((e) => { const cs = getComputedStyle(e), b = e.getBoundingClientRect(); if (cs.display === "inline") return; const tr2 = (c) => c === "rgba(0, 0, 0, 0)" || c === "transparent"; const bw = parseFloat(cs.borderTopWidth); const forma = !tr2(cs.backgroundColor) || bw > 0; if (!forma) return; const circ = Math.abs(b.width - b.height) < 2; const k = [cs.backgroundColor, bw > 0 ? bw + "px " + cs.borderTopStyle + " " + cs.borderTopColor : "-", circ ? "circulo" : "pilula", cs.fontSize].join(" | "); (tup[k] ||= []).push((e.textContent || e.getAttribute("aria-label") || "").trim().slice(0, 24)); if (b.height < 44) out.baixos.push(Math.round(b.height) + " " + nome(e).slice(0, 70) + " «" + (e.textContent || e.getAttribute("aria-label") || "").trim().slice(0, 20) + "»") })
      out.tuplas = Object.fromEntries(Object.entries(tup).map(([k, v]) => [k, v.slice(0, 6)]))
      out.baixos = [...new Set(out.baixos)].slice(0, 20)
      // IDV-01
      const hd = document.querySelector("header")
      const bcs = getComputedStyle(document.body)
      out.idv01 = { body: bcs.backgroundColor + " / " + bcs.color, header: hd ? { h: Math.round(hd.getBoundingClientRect().height), bb: getComputedStyle(hd).borderBottomWidth, bg: getComputedStyle(hd).backgroundColor } : null, mainPad: document.querySelector("main") ? getComputedStyle(document.querySelector("main")).paddingLeft : null }
      return out
    }, { TOK, sb: modo !== "rotas" }))
    // estados de botão
    const handles = await page.$$("button, [role=button], input[type=submit], input[type=button], a")
    const bt = []
    let n = 0
    for (const h of handles) {
      if (n >= (reduce ? 0 : (modo === "rotas" ? 25 : 8))) break
      const info0 = await h.evaluate((el) => {
        if (el.getRootNode() !== document || el.closest("[class*=sb-]:not(body),#storybook-docs")) return null
        const b = el.getBoundingClientRect(), cs = getComputedStyle(el)
        if (!(b.width >= 16 && b.height >= 16 && b.top >= 0 && b.bottom <= innerHeight && el.checkVisibility({ checkOpacity: true }) && cs.display !== "inline")) return null
        return { disabled: el.disabled || el.getAttribute("aria-disabled") === "true", tag: el.tagName }
      }).catch(() => null)
      if (!info0) continue
      n++
      const lerEstado = (est) => h.evaluate((el, est) => {
        const cs = getComputedStyle(el), b = el.getBoundingClientRect(), tr = (c) => c === "rgba(0, 0, 0, 0)" || c === "transparent"
        let pf = "rgb(249, 249, 247)"; for (let p = el.parentElement; p; p = p.parentElement) { const c = getComputedStyle(p).backgroundColor; if (!tr(c)) { pf = c; break } }
        const borda = ["Top", "Right", "Bottom", "Left"].every((l) => parseFloat(cs["border" + l + "Width"]) > 0 && cs["border" + l + "Style"] !== "none" && !tr(cs["border" + l + "Color"]))
        const fundo = !tr(cs.backgroundColor) && cs.backgroundColor !== pf
        const sombra = cs.boxShadow !== "none"
        const rr = ["TopLeft", "TopRight", "BottomRight", "BottomLeft"].map((c) => parseFloat(cs["border" + c + "Radius"]) || 0)
        const min = Math.min(b.width, b.height) / 2 - 1
        return { est, forma: borda || fundo || sombra, ok: rr.every((v) => v >= min), rr: rr.join("/"), wh: Math.round(b.width) + "x" + Math.round(b.height), bg: cs.backgroundColor, cor: cs.color, bc: cs.borderTopColor, tp: cs.transitionProperty, td: cs.transitionDuration, scale: cs.scale, transform: cs.transform, nome: el.tagName.toLowerCase() + "." + (el.getAttribute("class") || "").slice(0, 80) + " «" + (el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 30) + "»" }
      }, est).catch(() => null)
      const rep = { estados: [] }
      rep.estados.push(await lerEstado("repouso"))
      try {
        await h.hover({ timeout: 1500, force: true }); await page.waitForTimeout(330); rep.estados.push(await lerEstado("hover"))
        await page.keyboard.press("Shift"); await h.evaluate((el) => el.focus()); await page.waitForTimeout(330); rep.estados.push(await lerEstado("foco"))
        const bb = await h.boundingBox()
        if (bb && !info0.disabled) {
          await page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await page.mouse.down(); await page.waitForTimeout(160)
          rep.estados.push(await lerEstado("press"))
          await page.mouse.move(1, H - 2); await page.mouse.up(); await page.keyboard.press("Escape").catch(() => {})
        }
        await page.mouse.move(1, H - 2); await h.evaluate((el) => el.blur()).catch(() => {})
      } catch {}
      if (page.url() !== a.url && !page.url().startsWith(a.url.split("?")[0])) { await page.goto(a.url, { waitUntil: "load" }); await page.waitForTimeout(800); break }
      const e = rep.estados.filter(Boolean)
      if (!e.length) continue
      const r0 = e[0]
      const formaFora = e.filter((s) => s.forma && !s.ok).map((s) => s.est)
      const press = e.find((s) => s.est === "press")
      const semPress = press && !info0.disabled && press.scale === "none" && press.transform === "none"
      // troca de estado sem transição
      const duro = []
      for (const s of e.slice(1)) for (const [k, prop] of [["bg", "background-color"], ["cor", "color"], ["bc", "border-color"]]) if (s[k] !== r0[k]) { const props = r0.tp.split(",").map((x) => x.trim()); const ds = r0.td.split(",").map((x) => parseFloat(x)); const i = props.findIndex((p) => p === "all" || p === prop || (prop === "border-color" && p.startsWith("border"))); if (i < 0 || !(ds[i % ds.length] > 0)) duro.push(s.est + ":" + prop) }
      bt.push({ nome: r0.nome, wh: r0.wh, rr: r0.rr, formaFora, semPress: !!semPress, pressScale: press?.scale, duro: [...new Set(duro)], disabled: info0.disabled, temForma: e.some((s) => s.forma) })
    }
    r.botoes = bt.filter((b) => b.temForma)
    r.erros = [...new Set(errosPag)].slice(0, 10)
  } catch (err) { r.erro = String(err.message).slice(0, 200) }
  res.push(r)
  writeFileSync(saida, JSON.stringify(res, null, 1))
  process.stdout.write(".")
}
await browser.close()
writeFileSync(saida, JSON.stringify(res, null, 1))
const sum = (f) => res.reduce((s, x) => s + f(x), 0)
console.log(`\n${modo} ${W} reduce=${reduce}: alvos=${res.length} erros=${sum((x) => (x.erro ? 1 : 0))} fontes=${sum((x) => x.fontes?.length || 0)} fontesDoc>1=${sum((x) => ((x.fontesDoc?.length || 0) > 1 ? 1 : 0))} cantos=${sum((x) => x.cantos?.length || 0)} mov=${sum((x) => x.mov?.length || 0)} botoesForma=${sum((x) => x.botoes?.length || 0)} botoesFora=${sum((x) => x.botoes?.filter((b) => b.formaFora.length).length || 0)} semPress=${sum((x) => x.botoes?.filter((b) => b.semPress).length || 0)} duro=${sum((x) => x.botoes?.filter((b) => b.duro.length).length || 0)} reduce=${sum((x) => x.reduce?.length || 0)}`)
