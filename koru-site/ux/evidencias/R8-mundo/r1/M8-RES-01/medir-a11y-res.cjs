/*
 * R8 · revisão rodada 1 · lente a11y_responsivo
 * Mede M8-RES-01, M8-RES-02, M8-A11Y-01..04 na /mundo ao vivo (http://localhost:3210).
 * Uso: node medir-a11y-res.cjs [ID ...]   (sem argumentos roda tudo)
 * Saídas: ../<ID>/resultado.json e capturas.
 */
const path = require("path")
const fs = require("fs")
const VIEWER = path.resolve(__dirname, "../../../../../koru-viewer")
const { chromium } = require(path.join(VIEWER, "node_modules/playwright"))
const AXE = fs.readFileSync(path.join(VIEWER, "node_modules/axe-core/axe.min.js"), "utf8")
const BASE = "http://localhost:3210"
const R1 = path.resolve(__dirname, "..")
const HOME = JSON.parse(fs.readFileSync(path.resolve(R1, "../base/card-home.json"), "utf8"))
const DATA = new Date().toISOString()
const out = (id, nome) => path.join(R1, id, nome)
const salvar = (id, obj) => fs.writeFileSync(out(id, "resultado.json"), JSON.stringify({ data: DATA, rodada: 1, ...obj }, null, 2))
const TRILHOS = ["#biblia", "#bloco-personagens", "#bloco-livro"]

async function abrir(browser, w, h, extra = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, locale: "pt-BR", ...extra })
  const page = await ctx.newPage()
  const erros = []
  page.on("console", (m) => m.type() === "error" && erros.push(m.text()))
  page.on("pageerror", (e) => erros.push(String(e)))
  await page.goto(BASE + "/mundo", { waitUntil: "networkidle" })
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(400)
  return { ctx, page, erros }
}

// ---------- M8-RES-01 ----------
async function res01(browser) {
  const r = {}
  for (const [w, h] of [[320, 640], [390, 844], [768, 1024], [1024, 768], [1440, 900]]) {
    const { ctx, page } = await abrir(browser, w, h)
    r[w] = await page.evaluate((TRILHOS) => {
      const de = document.documentElement
      const res = { scrollWidth: de.scrollWidth, clientWidth: de.clientWidth, bodyScrollWidth: document.body.scrollWidth }
      // Tenta rolar a página para a direita.
      window.scrollTo(500, window.scrollY)
      res.scrollXDepois = window.scrollX
      window.scrollTo(0, 0)
      const inter = (a, b) => !(a.right <= b.left + 0.5 || b.right <= a.left + 0.5 || a.bottom <= b.top + 0.5 || b.bottom <= a.top + 0.5)
      res.trilhos = []
      for (const sel of TRILHOS) {
        const bloco = document.querySelector(sel)
        if (!bloco) { res.trilhos.push({ sel, ausente: true }); continue }
        const ul = bloco.querySelector("ul")
        const lis = [...ul.children]
        const sobreposCards = []
        for (let i = 0; i < lis.length - 1; i++) if (inter(lis[i].getBoundingClientRect(), lis[i + 1].getBoundingClientRect())) sobreposCards.push(i)
        // Cabeçalho: h2, busca, setas não podem se sobrepor.
        const sec = bloco.querySelector("section")
        const h2 = sec.querySelector("h2")
        const cab = [h2, ...sec.querySelectorAll("button, input, [role=combobox]")].filter((e) => e && e.getBoundingClientRect().width > 0 && getComputedStyle(e).visibility !== "hidden")
        const sobreposCab = []
        for (let i = 0; i < cab.length; i++) for (let j = i + 1; j < cab.length; j++) {
          if (cab[i].contains(cab[j]) || cab[j].contains(cab[i])) continue
          if (inter(cab[i].getBoundingClientRect(), cab[j].getBoundingClientRect())) sobreposCab.push([cab[i].outerHTML.slice(0, 80), cab[j].outerHTML.slice(0, 80)])
        }
        // Cabeçalho x 1º card
        const ulR = ul.getBoundingClientRect()
        const cabSobreUl = cab.filter((e) => inter(e.getBoundingClientRect(), ulR)).map((e) => e.outerHTML.slice(0, 80))
        // Texto cortado nos cards
        const cortados = []
        for (const li of lis) for (const t of li.querySelectorAll("h3, h3 span, p, p span")) {
          if (t.scrollWidth > t.clientWidth + 1 && getComputedStyle(t).overflow !== "visible") cortados.push(t.textContent)
          const tr = t.getBoundingClientRect(), lr = li.getBoundingClientRect()
          if (tr.right > lr.right + 1 || tr.left < lr.left - 1) cortados.push("fora: " + t.textContent)
        }
        res.trilhos.push({ sel, n: lis.length, ulScrollWidth: ul.scrollWidth, ulClientWidth: ul.clientWidth, overflowX: getComputedStyle(ul).overflowX, sobreposCards, sobreposCab, cabSobreUl, cortados: [...new Set(cortados)] })
      }
      // Qualquer elemento (fora dos trilhos) que passe da borda direita
      const fora = []
      for (const el of document.querySelectorAll("main *, header *, footer *")) {
        if (el.closest("ul.snap-x")) continue
        const b = el.getBoundingClientRect()
        if (b.width > 0 && b.right > de.clientWidth + 1) {
          let clip = false
          for (let p = el.parentElement; p; p = p.parentElement) { const s = getComputedStyle(p); if (s.overflowX !== "visible") { clip = true; break } }
          if (!clip) fora.push({ tag: el.tagName, cls: String(el.className).slice(0, 60), right: Math.round(b.right) })
        }
      }
      res.foraDaBorda = fora.slice(0, 10)
      res.foraDaBordaN = fora.length
      return res
    }, TRILHOS)
    await page.screenshot({ path: out("M8-RES-01", `mundo-${w}.png`), fullPage: true })
    await ctx.close()
  }
  const ok = Object.values(r).every((v) => v.scrollWidth <= v.clientWidth && v.scrollXDepois === 0 && v.trilhos.every((t) => !t.ausente && !t.sobreposCards.length && !t.sobreposCab.length && !t.cabSobreUl.length && !t.cortados.length))
  salvar("M8-RES-01", { ok, larguras: r })
  return ok
}

// ---------- M8-RES-02 ----------
async function res02(browser) {
  const r = { larguras: {} }
  for (const w of [390, 576, 768, 992, 1200, 1440]) {
    const { ctx, page } = await abrir(browser, w, 900)
    const m = await page.evaluate((TRILHOS) => TRILHOS.map((sel) => {
      const ul = document.querySelector(sel + " ul")
      const li = ul.querySelector("li").getBoundingClientRect()
      return { sel, liW: +li.width.toFixed(2), x: +li.left.toFixed(2), porTela: +(innerWidth / (li.width + 10)).toFixed(2), ulCW: ul.clientWidth }
    }), TRILHOS)
    const home = HOME.larguras[w]
    r.larguras[w] = { home: home ? home.liW : null, mundo: m, difMax: home ? Math.max(...m.map((x) => Math.abs(x.liW - home.liW))) : null }
    await ctx.close()
  }
  // Zoom 200%: 1280 → 640 CSS px
  {
    const { ctx, page } = await abrir(browser, 640, 400, { deviceScaleFactor: 2 })
    r.zoom200 = await page.evaluate((TRILHOS) => {
      const de = document.documentElement
      const t = TRILHOS.map((sel) => {
        const ul = document.querySelector(sel + " ul")
        return { sel, n: ul.children.length, links: ul.querySelectorAll("a[href]").length, liW: ul.querySelector("li").getBoundingClientRect().width }
      })
      return { scrollWidth: de.scrollWidth, clientWidth: de.clientWidth, trilhos: t, busca: !!document.querySelector("main input, main [role=combobox], main button[aria-haspopup]"), summaries: document.querySelectorAll("main summary").length }
    }, TRILHOS)
    // Função: End no trilho da Bíblia leva ao último
    await page.locator("#biblia ul li a").first().focus()
    await page.keyboard.press("End")
    await page.waitForTimeout(300)
    r.zoom200.endOk = await page.evaluate(() => { const a = document.activeElement; const ls = [...document.querySelectorAll("#biblia ul li a")]; const b = a.getBoundingClientRect(); return ls.indexOf(a) === ls.length - 1 && b.left >= 0 && b.right <= innerWidth })
    await page.screenshot({ path: out("M8-RES-02", "zoom200-640.png"), fullPage: true })
    await ctx.close()
  }
  // Movimento reduzido
  for (const w of [390, 1440]) {
    const { ctx, page } = await abrir(browser, w, 900, { reducedMotion: "reduce" })
    const rm = await page.evaluate(() => {
      const ul = document.querySelector("#bloco-personagens ul")
      const a = ul.querySelector("a")
      return { htmlScrollBehavior: getComputedStyle(document.documentElement).scrollBehavior, ulScrollBehavior: getComputedStyle(ul).scrollBehavior, aTransition: getComputedStyle(a).transitionProperty + " " + getComputedStyle(a).transitionDuration, img: (() => { const i = ul.querySelector("img"); return i ? getComputedStyle(i).transitionProperty + " " + getComputedStyle(i).transitionDuration + " " + getComputedStyle(i).transform : null })() }
    })
    // Hover: transform animado?
    const card = page.locator("#bloco-personagens ul li a").first()
    await card.hover()
    await page.waitForTimeout(50)
    rm.transformsNoHover = await page.evaluate(() => [...document.querySelectorAll("#bloco-personagens ul li:first-child *")].map((e) => getComputedStyle(e)).filter((s) => s.transform !== "none" && parseFloat(s.transitionDuration) > 0).length)
    // Seta (desktop): rola sem smooth = salto imediato
    if (w >= 992) {
      const seta = page.locator("#bloco-personagens section button:not([disabled])").last()
      const antes = await page.evaluate(() => document.querySelector("#bloco-personagens ul").scrollLeft)
      if (await seta.isVisible()) {
        await seta.click()
        rm.scrollLeft16ms = await page.evaluate(() => new Promise((res) => requestAnimationFrame(() => res(document.querySelector("#bloco-personagens ul").scrollLeft))))
        await page.waitForTimeout(800)
        rm.scrollLeftFinal = await page.evaluate(() => document.querySelector("#bloco-personagens ul").scrollLeft)
        rm.setaSaltoImediato = rm.scrollLeft16ms === rm.scrollLeftFinal && rm.scrollLeftFinal !== antes
      } else rm.setaVisivel = false
    }
    // Foco por teclado: rola sem smooth
    await page.locator("#biblia ul li a").first().focus()
    await page.keyboard.press("End")
    rm.focoScroll16ms = await page.evaluate(() => new Promise((res) => requestAnimationFrame(() => res(document.querySelector("#biblia ul").scrollLeft))))
    await page.waitForTimeout(800)
    rm.focoScrollFinal = await page.evaluate(() => document.querySelector("#biblia ul").scrollLeft)
    rm.focoSaltoImediato = Math.abs(rm.focoScroll16ms - rm.focoScrollFinal) < 2
    r["reducedMotion" + w] = rm
    await ctx.close()
  }
  salvar("M8-RES-02", r)
}

// ---------- M8-A11Y-01 ----------
async function a11y01(browser) {
  const r = {}
  for (const [w, h] of [[390, 844], [1440, 900]]) {
    const { ctx, page } = await abrir(browser, w, h)
    await page.addScriptTag({ content: AXE })
    const rodar = () => page.evaluate(async () => {
      const res = await window.axe.run(document, { resultTypes: ["violations"] })
      return res.violations.map((v) => ({ id: v.id, impact: v.impact, n: v.nodes.length, alvos: v.nodes.slice(0, 5).map((n) => n.target.join(" ")), help: v.help }))
    })
    const fechado = await rodar()
    await page.evaluate(() => document.querySelectorAll("main details").forEach((d) => (d.open = true)))
    await page.waitForTimeout(200)
    const aberto = await rodar()
    await page.evaluate(() => document.querySelectorAll("main details").forEach((d) => (d.open = false)))
    await page.locator("#bloco-personagens ul li a").first().focus()
    await page.keyboard.press("ArrowRight")
    await page.waitForTimeout(400)
    const foco = await rodar()
    const grave = (l) => l.filter((v) => v.impact === "serious" || v.impact === "critical")
    r[w] = { fechado, aberto, focoNoTrilho: foco, graves: grave(fechado).length + grave(aberto).length + grave(foco).length }
    await ctx.close()
  }
  salvar("M8-A11Y-01", { ok: r[390].graves === 0 && r[1440].graves === 0, ...r })
}

// ---------- M8-A11Y-02 ----------
function lum(c) {
  const m = c.match(/[\d.]+/g).map(Number)
  const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }
  return 0.2126 * f(m[0]) + 0.7152 * f(m[1]) + 0.0722 * f(m[2])
}
const contraste = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return +((x + 0.05) / (y + 0.05)).toFixed(2) }

async function a11y02(browser) {
  const r = {}
  for (const [w, h] of [[390, 844], [1440, 900]]) {
    const { ctx, page } = await abrir(browser, w, h)
    const res = { trilhos: {} }
    // Ordem de Tab: do topo até sair do main, registrando paradas.
    await page.keyboard.press("Tab")
    const paradas = []
    for (let i = 0; i < 60; i++) {
      const info = await page.evaluate(() => {
        const a = document.activeElement
        const main = document.querySelector("main")
        const li = a.closest("li")
        const trilho = a.closest("#biblia, #bloco-personagens, #bloco-livro")
        const b = a.getBoundingClientRect()
        return { noMain: main.contains(a), tag: a.tagName, txt: (a.getAttribute("aria-label") || a.textContent || "").trim().slice(0, 40), trilho: trilho ? trilho.id : null, y: Math.round(b.top + scrollY), x: Math.round(b.left) }
      })
      paradas.push(info)
      if (paradas.length > 1 && paradas.at(-2).noMain && !info.noMain) break
      await page.keyboard.press("Tab")
    }
    const noMain = paradas.filter((p) => p.noMain)
    res.paradasMain = noMain
    res.paradasPorTrilho = Object.fromEntries(["biblia", "bloco-personagens", "bloco-livro"].map((t) => [t, noMain.filter((p) => p.trilho === t).length]))
    // Ordem de foco = ordem visual (y crescente no main, tolerando a mesma linha)
    res.ordemVisualOk = noMain.every((p, i) => i === 0 || p.y >= noMain[i - 1].y - 2)
    const papel = await page.evaluate(() => getComputedStyle(document.body).backgroundColor)
    for (const sel of TRILHOS) {
      const t = { passos: [] }
      const links = page.locator(sel + " ul li a")
      const n = await links.count()
      await links.first().focus()
      // focar via teclado para :focus-visible: Shift+Tab e Tab
      await page.keyboard.press("Shift+Tab")
      await page.keyboard.press("Tab")
      const estado = async (tecla) => {
        await page.waitForTimeout(650)
        return page.evaluate(([sel, tecla]) => {
          const a = document.activeElement
          const ls = [...document.querySelectorAll(sel + " ul li a")]
          const b = a.getBoundingClientRect()
          const s = getComputedStyle(a)
          return { tecla, i: ls.indexOf(a), dentro: b.left >= -0.5 && b.right <= innerWidth + 0.5 && b.top >= -0.5 && b.bottom <= innerHeight + 0.5, left: Math.round(b.left), right: Math.round(b.right), top: Math.round(b.top), bottom: Math.round(b.bottom), outline: s.outlineStyle + " " + s.outlineWidth + " " + s.outlineColor, offset: s.outlineOffset, fv: a.matches(":focus-visible"), tabZero: ls.filter((l) => l.tabIndex === 0).length }
        }, [sel, tecla])
      }
      t.passos.push(await estado("inicio"))
      for (let k = 0; k < Math.min(n - 1, 3); k++) { await page.keyboard.press("ArrowRight"); t.passos.push(await estado("ArrowRight")) }
      await page.keyboard.press("ArrowLeft"); t.passos.push(await estado("ArrowLeft"))
      await page.keyboard.press("End"); t.passos.push(await estado("End"))
      if (sel === "#biblia") await page.screenshot({ path: out("M8-A11Y-02", `foco-ultimo-biblia-${w}.png`) })
      await page.keyboard.press("ArrowRight"); t.passos.push(await estado("ArrowRight-na-ponta"))
      await page.keyboard.press("Home"); t.passos.push(await estado("Home"))
      await page.screenshot({ path: out("M8-A11Y-02", `foco-primeiro-${sel.slice(1)}-${w}.png`) })
      t.n = n
      t.esperado = (() => { const e = [0]; for (let k = 0; k < Math.min(n - 1, 3); k++) e.push(k + 1); e.push(Math.min(n - 1, 3) - 1, n - 1, n - 1, 0); return e })()
      t.indicesOk = JSON.stringify(t.passos.map((p) => p.i)) === JSON.stringify(t.esperado)
      t.sempreDentro = t.passos.every((p) => p.dentro)
      t.foraDoViewport = t.passos.filter((p) => !p.dentro)
      const oc = t.passos[0].outline.match(/rgba?\([^)]+\)/)
      t.contrasteContorno = oc ? contraste(oc[0], papel) : null
      // Enter abre o destino
      const href = await page.evaluate(() => document.activeElement.getAttribute("href"))
      await Promise.all([page.waitForURL("**" + href), page.keyboard.press("Enter")])
      t.enterAbre = page.url().endsWith(href)
      await page.goBack({ waitUntil: "networkidle" })
      await page.waitForTimeout(300)
      res.trilhos[sel] = t
    }
    // ← → fora do trilho não agem na página nem nos trilhos
    await page.evaluate(() => { document.activeElement && document.activeElement.blur(); window.scrollTo(0, 0) })
    await page.locator("main h1").click()
    const antes = await page.evaluate((T) => ({ sx: scrollX, sy: scrollY, uls: T.map((s) => document.querySelector(s + " ul").scrollLeft) }), TRILHOS)
    await page.keyboard.press("ArrowRight"); await page.keyboard.press("ArrowRight"); await page.waitForTimeout(400)
    const depois = await page.evaluate((T) => ({ sx: scrollX, sy: scrollY, uls: T.map((s) => document.querySelector(s + " ul").scrollLeft) }), TRILHOS)
    res.setasForaDoTrilho = { antes, depois, ok: JSON.stringify(antes.uls) === JSON.stringify(depois.uls) && antes.sx === depois.sx }
    res.papel = papel
    r[w] = res
    await ctx.close()
  }
  salvar("M8-A11Y-02", r)
}

// ---------- M8-A11Y-03 ----------
async function a11y03(browser) {
  const r = {}
  for (const [w, h] of [[390, 844], [1440, 900]]) {
    const { ctx, page } = await abrir(browser, w, h)
    const dom = await page.evaluate((TRILHOS) => {
      const ids = {}
      document.querySelectorAll("[id]").forEach((e) => (ids[e.id] = (ids[e.id] || 0) + 1))
      const dup = Object.entries(ids).filter(([, n]) => n > 1)
      const heads = [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].filter((h) => h.getClientRects().length).map((h) => +h.tagName[1])
      const pulos = heads.filter((l, i) => i > 0 && l > heads[i - 1] + 1).length
      const trilhos = TRILHOS.map((sel) => {
        const sec = document.querySelector(sel + " section")
        const lb = sec?.getAttribute("aria-labelledby")
        const h2 = lb && document.getElementById(lb)
        const ul = sec?.querySelector("ul")
        const setas = [...sec.querySelectorAll("button")].map((b) => ({ ocultaLeitor: !!b.closest("[aria-hidden=true]"), nome: b.textContent.trim() }))
        return { sel, section: sec?.tagName, labelledby: lb, h2Tag: h2?.tagName, h2Texto: h2?.textContent.trim(), ulRole: ul && getComputedStyle(ul).listStyleType, li: ul?.children.length, liNaoLi: ul ? [...ul.children].filter((c) => c.tagName !== "LI").length : null, h3: ul?.querySelectorAll("li h3").length, setas }
      })
      return { dup, heads, pulos, trilhos }
    }, TRILHOS)
    // Árvore de acessibilidade (CDP)
    const cdp = await ctx.newCDPSession(page)
    const { nodes } = await cdp.send("Accessibility.getFullAXTree")
    const byId = new Map(nodes.map((n) => [n.nodeId, n]))
    const listas = nodes.filter((n) => n.role?.value === "list").map((l) => ({ nome: l.name?.value, itens: (l.childIds || []).map((c) => byId.get(c)).filter((c) => c?.role?.value === "listitem").length }))
    const links = []
    for (const sel of TRILHOS) {
      const hs = await page.locator(sel + " ul li a").elementHandles()
      for (const hnd of hs) {
        const { node } = await cdp.send("DOM.describeNode", { objectId: hnd._guid ? undefined : undefined }).catch(() => ({ node: null }))
        void node
      }
    }
    // Nome acessível via CDP por backendNodeId
    const linkNodes = nodes.filter((n) => n.role?.value === "link")
    const doc = await cdp.send("DOM.getDocument", { depth: -1, pierce: true })
    const hrefPorBackend = new Map()
    const andar = (n) => { if (n.nodeName === "A" && n.attributes) { const i = n.attributes.indexOf("href"); hrefPorBackend.set(n.backendNodeId, i >= 0 ? n.attributes[i + 1] : null) } (n.children || []).forEach(andar) }
    andar(doc.root)
    const trilhoHrefs = await page.evaluate((T) => Object.fromEntries(T.map((s) => [s, [...document.querySelectorAll(s + " ul li a")].map((a) => ({ href: a.getAttribute("href"), titulo: a.querySelector("h3").textContent.trim(), alt: a.querySelector("img")?.getAttribute("alt") ?? "(sem img)" }))])), TRILHOS)
    for (const [sel, arr] of Object.entries(trilhoHrefs)) for (const c of arr) {
      const ln = linkNodes.find((n) => hrefPorBackend.get(n.backendDOMNodeId) === c.href)
      const nome = ln?.name?.value ?? null
      const tituloNorm = c.titulo.replace(/ /g, " ")
      const nomeNorm = (nome || "").replace(/ /g, " ")
      const ocorr = nomeNorm.split(tituloNorm).length - 1
      links.push({ trilho: sel, href: c.href, titulo: tituloNorm, alt: c.alt, nome: nomeNorm, len: nomeNorm.length, comecaPeloNome: nomeNorm.startsWith(tituloNorm), repeteNome: ocorr > 1, ok: nomeNorm.startsWith(tituloNorm) && nomeNorm.length <= 80 && ocorr <= 1 })
    }
    let aria = ""
    try { aria = await page.locator("main").ariaSnapshot() } catch (e) { aria = String(e) }
    fs.writeFileSync(out("M8-A11Y-03", `aria-${w}.yml`), aria)
    r[w] = { ...dom, listasAX: listas, links, linksFalhos: links.filter((l) => !l.ok) }
    await ctx.close()
  }
  salvar("M8-A11Y-03", r)
}

// ---------- M8-A11Y-04 ----------
async function a11y04(browser) {
  const r = {}
  for (const [w, h] of [[390, 844], [1440, 900]]) {
    const { ctx, page } = await abrir(browser, w, h)
    const m = await page.evaluate(() => {
      const vis = (e) => { const s = getComputedStyle(e); const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 && s.visibility !== "hidden" && !e.closest("[aria-hidden=true]") || (e.tagName === "BUTTON" && b.width > 0 && s.visibility !== "hidden" && !e.closest(".invisible")) }
      const focaveis = [...document.querySelectorAll("main a[href], main button, main input, main summary, main [tabindex]:not([tabindex='-1']), main select, main textarea")]
      const alvos = focaveis.filter((e) => { const b = e.getBoundingClientRect(); const s = getComputedStyle(e); return b.width > 0 && s.visibility !== "hidden" && !e.closest(".invisible") }).map((e) => {
        const b = e.getBoundingClientRect()
        return { tag: e.tagName, txt: (e.getAttribute("aria-label") || e.textContent || e.getAttribute("placeholder") || "").trim().replace(/\s+/g, " ").slice(0, 50), w: +b.width.toFixed(1), h: +b.height.toFixed(1), noTrilho: !!e.closest("ul.snap-x"), ok: b.width >= 44 - 0.01 && b.height >= 44 - 0.01 }
      })
      void vis
      const papel = getComputedStyle(document.body).backgroundColor
      const cores = [...document.querySelectorAll("main ul.snap-x li")].map((li) => {
        const h3 = li.querySelector("h3"), p = li.querySelector("p"), dot = p.querySelector("span, svg")
        const bgDe = (el) => { for (let e = el; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; if (c !== "rgba(0, 0, 0, 0)" && c !== "transparent") return c } return papel }
        const dotEl = p.firstElementChild
        const ds = getComputedStyle(dotEl)
        return { titulo: h3.textContent.trim(), h3: getComputedStyle(h3).color, h3bg: bgDe(h3), rot: getComputedStyle(p).color, rotbg: bgDe(p), dot: ds.backgroundColor !== "rgba(0, 0, 0, 0)" ? ds.backgroundColor : ds.color, dotBorda: ds.borderColor + " " + ds.borderWidth, rotTexto: p.textContent.trim() }
      })
      return { alvos, papel, cores }
    })
    const lum = (c) => { const v = c.match(/[\d.]+/g).map(Number); const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4 }; return 0.2126 * f(v[0]) + 0.7152 * f(v[1]) + 0.0722 * f(v[2]) }
    const cr = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return +((x + 0.05) / (y + 0.05)).toFixed(2) }
    m.cores = m.cores.map((c) => ({ ...c, crH3: cr(c.h3, c.h3bg), crRot: cr(c.rot, c.rotbg), crDot: /rgb/.test(c.dot) ? cr(c.dot, c.rotbg) : null, comTexto: c.rotTexto.length > 0 }))
    m.alvosFalhos = m.alvos.filter((a) => !a.ok)
    m.textoAbaixo45 = m.cores.filter((c) => c.crH3 < 4.5 || c.crRot < 4.5)
    m.dotAbaixo3SemTexto = m.cores.filter((c) => c.crDot !== null && c.crDot < 3 && !c.comTexto)
    m.dotAbaixo3 = m.cores.filter((c) => c.crDot !== null && c.crDot < 3).map((c) => ({ titulo: c.titulo, dot: c.dot, crDot: c.crDot, rot: c.rotTexto }))
    r[w] = m
    await ctx.close()
  }
  salvar("M8-A11Y-04", r)
}

;(async () => {
  const ids = process.argv.slice(2)
  const quer = (id) => !ids.length || ids.includes(id)
  const browser = await chromium.launch()
  try {
    if (quer("M8-RES-01")) { await res01(browser); console.log("RES-01 ok") }
    if (quer("M8-RES-02")) { await res02(browser); console.log("RES-02 ok") }
    if (quer("M8-A11Y-01")) { await a11y01(browser); console.log("A11Y-01 ok") }
    if (quer("M8-A11Y-02")) { await a11y02(browser); console.log("A11Y-02 ok") }
    if (quer("M8-A11Y-03")) { await a11y03(browser); console.log("A11Y-03 ok") }
    if (quer("M8-A11Y-04")) { await a11y04(browser); console.log("A11Y-04 ok") }
  } finally { await browser.close() }
})().catch((e) => { console.error(e); process.exit(1) })
