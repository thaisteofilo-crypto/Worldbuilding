/*
 * R8 · revisão rodada 4 · lente a11y_responsivo (revisor independente)
 * Mede M8-RES-01, M8-RES-02, M8-A11Y-01..04 na /mundo ao vivo (http://localhost:3210).
 * Uso: node medir-a11y-res-r4.cjs
 * Saídas: ./<ID>/resultado.json e capturas.
 */
const path = require("path")
const fs = require("fs")
const VIEWER = path.resolve(__dirname, "../../../../koru-viewer")
const { chromium } = require(path.join(VIEWER, "node_modules/playwright"))
const AXE = fs.readFileSync(path.join(VIEWER, "node_modules/axe-core/axe.min.js"), "utf8")
const BASE = "http://localhost:3210"
const DIR = __dirname
const HOME = JSON.parse(fs.readFileSync(path.resolve(DIR, "../base/card-home.json"), "utf8"))
const DATA = new Date().toISOString()
const salvar = (id, obj) => fs.writeFileSync(path.join(DIR, id, "resultado.json"), JSON.stringify({ data: DATA, rodada: 4, revisor: "a11y_responsivo", ...obj }, null, 2))
const cap = (id, nome) => path.join(DIR, id, nome)

async function abrir(browser, w, h, url = "/mundo", extra = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, locale: "pt-BR", ...extra })
  const page = await ctx.newPage()
  const erros = []
  page.on("console", (m) => m.type() === "error" && erros.push(m.text()))
  page.on("pageerror", (e) => erros.push(String(e)))
  await page.goto(BASE + url, { waitUntil: "load", timeout: 90000 }); await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => null)
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(500)
  return { ctx, page, erros }
}

// Trilhos = sections com ul de cards dentro do main.
const ACHAR_TRILHOS = () =>
  [...document.querySelectorAll("main section[aria-labelledby]")].filter((s) => s.querySelector(":scope > ul > li a[href]"))

// ---------------- M8-RES-01 ----------------
async function res01(browser) {
  const r = {}
  for (const [w, h] of [[320, 640], [390, 844], [768, 1024], [1024, 768], [1440, 900]]) {
    const { ctx, page } = await abrir(browser, w, h)
    // Abre todos os details também (estado "regras abertas"), mede nos dois.
    const medir = () =>
      page.evaluate((achar) => {
        const trilhos = eval(achar)()
        const de = document.documentElement
        const inter = (a, b) => !(a.right <= b.left + 0.5 || b.right <= a.left + 0.5 || a.bottom <= b.top + 0.5 || b.bottom <= a.top + 0.5)
        const out = { scrollWidth: de.scrollWidth, clientWidth: de.clientWidth, body: document.body.scrollWidth }
        window.scrollTo(400, window.scrollY)
        out.scrollX = window.scrollX
        window.scrollTo(0, window.scrollY)
        // Elementos que passam da borda direita fora de um ul rolável.
        const fora = []
        for (const el of document.querySelectorAll("main *")) {
          const rr = el.getBoundingClientRect()
          if (rr.width === 0) continue
          if (rr.right > de.clientWidth + 0.5 || rr.left < -0.5) {
            let p = el.parentElement, clip = false
            while (p) { const cs = getComputedStyle(p); if (cs.overflowX !== "visible" && p.scrollWidth > p.clientWidth) { clip = true; break } ; if (cs.overflowX === "clip" || cs.overflowX === "hidden") { clip = true; break } p = p.parentElement }
            if (!clip) fora.push(el.tagName + "." + (el.className || "").toString().slice(0, 40))
          }
        }
        out.fora = fora.slice(0, 10)
        out.foraN = fora.length
        out.trilhos = trilhos.map((s) => {
          const ul = s.querySelector(":scope > ul")
          const lis = [...ul.children]
          const sob = []
          for (let i = 0; i < lis.length - 1; i++) if (inter(lis[i].getBoundingClientRect(), lis[i + 1].getBoundingClientRect())) sob.push(i)
          const cab = [...s.querySelectorAll("h2, button, input")].filter((e) => { const b = e.getBoundingClientRect(); return b.width > 0 && getComputedStyle(e).visibility !== "hidden" && !e.closest("[class*=invisible]") })
          const sobCab = []
          for (let i = 0; i < cab.length; i++) for (let j = i + 1; j < cab.length; j++) {
            if (cab[i].contains(cab[j]) || cab[j].contains(cab[i])) continue
            if (inter(cab[i].getBoundingClientRect(), cab[j].getBoundingClientRect())) sobCab.push([cab[i].tagName, cab[j].tagName])
          }
          const cabSobreUl = cab.filter((e) => inter(e.getBoundingClientRect(), ul.getBoundingClientRect())).map((e) => e.tagName)
          // Texto cortado: h3 e p dentro de cada li.
          const cortados = []
          lis.forEach((li, i) => {
            const lb = li.getBoundingClientRect()
            for (const t of li.querySelectorAll("h3, p, h3 span, p span")) {
              const b = t.getBoundingClientRect()
              if (t.scrollWidth > t.clientWidth + 1 && getComputedStyle(t).overflow !== "visible") cortados.push({ i, tag: t.tagName, motivo: "scroll" })
              if (b.right > lb.right + 1 || b.left < lb.left - 1) cortados.push({ i, tag: t.tagName, motivo: "fora-do-li", txt: t.textContent.slice(0, 30), bR: b.right, liR: lb.right })
              const cs = getComputedStyle(t)
              if (cs.textOverflow === "ellipsis" || cs.webkitLineClamp !== "none" && cs.webkitLineClamp) cortados.push({ i, tag: t.tagName, motivo: "clamp/ellipsis" })
            }
          })
          return { id: s.getAttribute("aria-labelledby"), n: lis.length, ulSW: ul.scrollWidth, ulCW: ul.clientWidth, ovX: getComputedStyle(ul).overflowX, sob, sobCab, cabSobreUl, cortados }
        })
        return out
      }, ACHAR_TRILHOS.toString())
    const fechado = await medir()
    await page.screenshot({ path: cap("M8-RES-01", `mundo-${w}.png`), fullPage: true })
    await page.evaluate(() => document.querySelectorAll("main details").forEach((d) => (d.open = true)))
    await page.waitForTimeout(200)
    const aberto = await medir()
    const ok = (m) => m.scrollWidth <= m.clientWidth && m.scrollX === 0 && m.foraN === 0 && m.trilhos.every((t) => !t.sob.length && !t.sobCab.length && !t.cabSobreUl.length && !t.cortados.length)
    r[w] = { fechado, aberto, ok: ok(fechado) && ok(aberto) }
    await ctx.close()
  }
  r.ok = [320, 390, 768, 1024, 1440].every((w) => r[w].ok)
  salvar("M8-RES-01", r)
  return r.ok
}

// ---------------- M8-RES-02 ----------------
async function res02(browser) {
  const r = { larguras: {} }
  for (const w of [320, 390, 576, 768, 992, 1200, 1440]) {
    const { ctx, page } = await abrir(browser, w, 900)
    const m = await page.evaluate((achar) => eval(achar)().map((s) => {
      const ul = s.querySelector(":scope > ul"); const li = ul.querySelector("li"); const b = li.getBoundingClientRect()
      return { id: s.getAttribute("aria-labelledby"), liW: +b.width.toFixed(2), x: +b.left.toFixed(2), porTela: +(ul.clientWidth / (b.width + 10)).toFixed(2) }
    }), ACHAR_TRILHOS.toString())
    await ctx.close()
    const h = await abrir(browser, w, 900, "/")
    const homeW = await h.page.evaluate(() => { const s = document.querySelector("section[aria-labelledby=secao-personagens]"); const li = s.querySelector("ul > li"); return +li.getBoundingClientRect().width.toFixed(2) })
    await h.ctx.close()
    r.larguras[w] = { home: homeW, mundo: m, difMax: Math.max(...m.map((x) => Math.abs(x.liW - homeW))) }
  }
  // Zoom 200%: 1280 → 640 CSS px.
  {
    const { ctx, page } = await abrir(browser, 640, 400, "/mundo", { deviceScaleFactor: 2 })
    const z = await page.evaluate((achar) => {
      const t = eval(achar)()
      return {
        scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth,
        trilhos: t.map((s) => ({ id: s.getAttribute("aria-labelledby"), n: s.querySelectorAll("ul > li").length, ulSW: s.querySelector("ul").scrollWidth, ulCW: s.querySelector("ul").clientWidth })),
        busca: !!document.querySelector("main input, main [role=combobox], main button[aria-haspopup]"),
        summaries: document.querySelectorAll("main summary").length,
      }
    }, ACHAR_TRILHOS.toString())
    // Função: fim do trilho alcançável por teclado (End) a 640px.
    await page.keyboard.press("Tab")
    const ok = []
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press("Tab")
      const em = await page.evaluate(() => !!document.activeElement.closest("main section ul"))
      if (em) {
        await page.keyboard.press("End")
        await page.waitForTimeout(400)
        ok.push(await page.evaluate(() => { const a = document.activeElement; const ul = a.closest("ul"); const r = a.closest("li").getBoundingClientRect(); return { ultimo: a.closest("li") === ul.lastElementChild, dentro: r.left >= -1 && r.right <= innerWidth + 1 } }))
        if (ok.length === 3) break
        // sai do trilho
      }
    }
    z.endPorTrilho = ok
    await page.screenshot({ path: cap("M8-RES-02", "zoom200-640.png"), fullPage: true })
    r.zoom200 = z
    await ctx.close()
  }
  // Reduced motion.
  {
    const { ctx, page } = await abrir(browser, 1440, 900, "/mundo", { reducedMotion: "reduce" })
    const rm = await page.evaluate((achar) => {
      const t = eval(achar)()
      const ul = t[0].querySelector("ul")
      const a = ul.querySelector("a"), img = ul.querySelector("img"), wh = ul.querySelector(".wght-hover")
      return {
        htmlScrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
        ulScrollBehavior: getComputedStyle(ul).scrollBehavior,
        aTransition: getComputedStyle(a).transitionProperty + " " + getComputedStyle(a).transitionDuration,
        imgTransition: img ? getComputedStyle(img).transitionProperty + " " + getComputedStyle(img).transitionDuration : null,
        imgTransform: img ? getComputedStyle(img).transform : null,
        wghtTransition: wh ? getComputedStyle(wh).transitionProperty + " " + getComputedStyle(wh).transitionDuration : null,
      }
    }, ACHAR_TRILHOS.toString())
    // Hover num card: transform deve continuar none.
    const card = page.locator("main section ul > li a").first()
    await card.hover()
    await page.waitForTimeout(100)
    rm.transformsNoHover = await page.evaluate(() => { const a = document.querySelector("main section ul > li a"); return [a, ...a.querySelectorAll("*")].map((e) => getComputedStyle(e).transform).filter((t) => t !== "none") })
    // Seta: rolagem instantânea (scrollLeft final em ≤ 50ms).
    const sec = page.locator("main section[aria-labelledby]").first()
    const setaProx = sec.locator("button:has(span.sr-only:text('Próximos'))")
    const vis = await setaProx.isVisible().catch(() => false)
    if (vis) {
      await setaProx.click({ force: true })
      const s1 = await page.evaluate(() => document.querySelector("main section ul").scrollLeft)
      await page.waitForTimeout(800)
      const s2 = await page.evaluate(() => document.querySelector("main section ul").scrollLeft)
      rm.seta = { logo: s1, depois800ms: s2, instantaneo: s1 > 0 && Math.abs(s1 - s2) < 1 }
    }
    r.reducedMotion = rm
    await ctx.close()
  }
  r.colunasOk = Object.values(r.larguras).every((x) => x.difMax <= 1)
  salvar("M8-RES-02", r)
}

// ---------------- M8-A11Y-01 ----------------
async function a11y01(browser) {
  const r = {}
  for (const [w, h] of [[390, 844], [1440, 900]]) {
    const { ctx, page } = await abrir(browser, w, h)
    await page.addScriptTag({ content: AXE })
    const rodar = () => page.evaluate(async () => {
      const res = await axe.run(document, { resultTypes: ["violations"] })
      return res.violations.map((v) => ({ id: v.id, impact: v.impact, n: v.nodes.length, alvo: v.nodes.slice(0, 3).map((n) => n.target.join(" ")) }))
    })
    const fechado = await rodar()
    await page.evaluate(() => document.querySelectorAll("main details").forEach((d) => (d.open = true)))
    await page.waitForTimeout(200)
    const aberto = await rodar()
    await page.evaluate(() => document.querySelectorAll("main details").forEach((d) => (d.open = false)))
    // Foco dentro de um trilho via teclado.
    await page.locator("main section ul > li a[tabindex='0']").nth(1).focus()
    await page.keyboard.press("ArrowRight")
    await page.waitForTimeout(400)
    const focoNoTrilho = await rodar()
    const todas = [...fechado, ...aberto, ...focoNoTrilho]
    r[w] = { fechado, aberto, focoNoTrilho, graves: todas.filter((v) => v.impact === "serious" || v.impact === "critical").length, menores: todas.filter((v) => !(v.impact === "serious" || v.impact === "critical")).length }
    await ctx.close()
  }
  r.ok = r[390].graves === 0 && r[1440].graves === 0
  salvar("M8-A11Y-01", r)
}

// ---------------- M8-A11Y-02 ----------------
function lum(rgb) {
  const m = rgb.match(/[\d.]+/g).map(Number)
  const c = m.slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4) })
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}
const contraste = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return +((x + 0.05) / (y + 0.05)).toFixed(2) }

async function a11y02(browser) {
  const r = {}
  for (const [w, h] of [[390, 844], [1440, 900]]) {
    const { ctx, page } = await abrir(browser, w, h)
    // Parte do topo; Tab até sair do main, registrando paradas e ordem visual.
    await page.evaluate(() => document.activeElement?.blur())
    const paradas = []
    let dentroMain = false
    for (let i = 0; i < 80; i++) {
      await page.keyboard.press("Tab")
      const p = await page.evaluate(() => {
        const a = document.activeElement
        const b = a.getBoundingClientRect()
        const sec = a.closest("main section[aria-labelledby]")
        return { tag: a.tagName, txt: (a.getAttribute("aria-label") || a.textContent || "").trim().slice(0, 40), main: !!a.closest("main"), trilho: a.closest("main section > ul") ? sec.getAttribute("aria-labelledby") : null, y: b.top + scrollY, x: b.left }
      })
      if (p.main) { dentroMain = true; paradas.push(p) } else if (dentroMain) break
    }
    const porTrilho = {}
    paradas.filter((p) => p.trilho).forEach((p) => (porTrilho[p.trilho] = (porTrilho[p.trilho] || 0) + 1))
    // Ordem visual: y não decresce além de 2px entre paradas consecutivas (exceto mesma linha).
    const foraDeOrdem = []
    for (let i = 1; i < paradas.length; i++) if (paradas[i].y < paradas[i - 1].y - 2) foraDeOrdem.push([paradas[i - 1].txt, paradas[i].txt])

    // Teclas dentro de cada trilho.
    const trilhos = await page.evaluate((achar) => eval(achar)().map((s) => s.getAttribute("aria-labelledby")), ACHAR_TRILHOS.toString())
    const porT = {}
    for (const id of trilhos) {
      const sel = `main section[aria-labelledby="${id}"] > ul`
      const n = await page.locator(`${sel} > li`).count()
      await page.locator(`${sel} > li a`).first().scrollIntoViewIfNeeded()
      // Foca com teclado: foca o elemento anterior ao trilho e dá Tab.
      await page.evaluate((s) => { const ul = document.querySelector(s); ul.querySelectorAll("a").forEach((a, i) => (a.tabIndex = i === 0 ? 0 : -1)); const all = [...document.querySelectorAll("a[href],button:not([tabindex='-1']),input,summary,[tabindex='0']")].filter((e) => !e.disabled && e.getBoundingClientRect().width > 0); const first = ul.querySelector("a"); const idx = all.indexOf(first); all[idx - 1].focus() }, sel)
      await page.keyboard.press("Tab")
      const passos = []
      const reg = async (tecla) => {
        await page.waitForTimeout(450)
        passos.push(await page.evaluate(({ s, tecla }) => {
          const a = document.activeElement
          const ul = document.querySelector(s)
          const li = a.closest("li")
          const i = [...ul.children].indexOf(li)
          const b = li.getBoundingClientRect()
          const cs = getComputedStyle(a)
          return { tecla, i, dentro: b.left >= -0.5 && b.right <= innerWidth + 0.5 && b.top >= -0.5 && b.bottom <= innerHeight + 0.5, l: Math.round(b.left), r: Math.round(b.right), t: Math.round(b.top), bt: Math.round(b.bottom), outline: `${cs.outlineStyle} ${cs.outlineWidth} ${cs.outlineColor}`, fv: a.matches(":focus-visible"), tabZero: ul.querySelectorAll("a[tabindex='0']").length }
        }, { s: sel, tecla }))
      }
      await reg("Tab")
      for (const k of ["ArrowRight", "ArrowRight", "ArrowLeft", "End", "Home", "ArrowLeft"]) { await page.keyboard.press(k); await reg(k) }
      // meio
      await page.keyboard.press("End"); await reg("End")
      await page.screenshot({ path: cap("M8-A11Y-02", `foco-ultimo-${id}-${w}.png`) })
      await page.keyboard.press("Home"); await reg("Home")
      await page.screenshot({ path: cap("M8-A11Y-02", `foco-primeiro-${id}-${w}.png`) })
      // ← → fora do trilho não mexem no trilho
      const antes = await page.evaluate((s) => document.querySelector(s).scrollLeft, sel)
      await page.evaluate(() => { document.activeElement.blur(); document.body.focus() })
      await page.keyboard.press("ArrowRight")
      await page.waitForTimeout(300)
      const depois = await page.evaluate((s) => document.querySelector(s).scrollLeft, sel)
      // Enter abre o destino (1º card)
      await page.evaluate((s) => document.querySelector(s).querySelector("a").focus(), sel)
      const href = await page.evaluate(() => document.activeElement.getAttribute("href"))
      await Promise.all([page.waitForURL((u) => u.pathname === href, { timeout: 15000 }).catch(() => null), page.keyboard.press("Enter")])
      const url = new URL(page.url()).pathname
      await page.goto(BASE + "/mundo", { waitUntil: "domcontentloaded", timeout: 90000 }); await page.waitForLoadState("load", { timeout: 15000 }).catch(() => null); await page.waitForTimeout(1500)
      await page.waitForTimeout(400)
      const expEnd = n - 1
      porT[id] = {
        n, passos,
        setasOk: passos[1].i === 1 && passos[2].i === 2 && passos[3].i === 1,
        endOk: passos[4].i === expEnd, homeOk: passos[5].i === 0,
        todosDentro: passos.every((p) => p.dentro), umTabZero: passos.every((p) => p.tabZero === 1),
        foraDoTrilhoNaoRola: antes === depois, enter: { href, url, ok: url === href },
      }
    }
    // Contraste do contorno de foco sobre o papel.
    const fundo = await page.evaluate(() => getComputedStyle(document.body).backgroundColor)
    const outlineCor = porT[trilhos[0]].passos[0].outline.match(/rgba?\([^)]*\)/)?.[0]
    r[w] = { paradasMain: paradas.length, paradas, porTrilho, foraDeOrdem, trilhos: porT, foco: { outline: porT[trilhos[0]].passos[0].outline, fundo, contraste: outlineCor ? contraste(outlineCor, fundo) : null } }
    await ctx.close()
  }
  const ok = (x) => Object.values(x.trilhos).every((t) => t.setasOk && t.endOk && t.homeOk && t.todosDentro && t.umTabZero && t.foraDoTrilhoNaoRola && t.enter.ok) && Object.values(x.porTrilho).every((n) => n === 1) && x.foco.contraste >= 3
  r.ok = ok(r[390]) && ok(r[1440])
  salvar("M8-A11Y-02", r)
}

// ---------------- M8-A11Y-03 ----------------
async function a11y03(browser) {
  const r = {}
  for (const [w, h] of [[390, 844], [1440, 900]]) {
    const { ctx, page } = await abrir(browser, w, h)
    const dom = await page.evaluate((achar) => {
      const ids = {}
      document.querySelectorAll("[id]").forEach((e) => (ids[e.id] = (ids[e.id] || 0) + 1))
      const dup = Object.entries(ids).filter(([, n]) => n > 1)
      const heads = [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].filter((h) => h.getClientRects().length).map((h) => +h.tagName[1])
      let pulos = 0
      for (let i = 1; i < heads.length; i++) if (heads[i] > heads[i - 1] + 1) pulos++
      const trilhos = eval(achar)().map((s) => {
        const id = s.getAttribute("aria-labelledby")
        const alvo = document.getElementById(id)
        const ul = s.querySelector(":scope > ul")
        return {
          id, tag: s.tagName, alvoTag: alvo?.tagName, alvoTexto: alvo?.textContent.trim(), alvoDentro: s.contains(alvo),
          ulRoleAttr: ul.getAttribute("role"), listStyle: getComputedStyle(ul).listStyleType,
          li: ul.children.length, liNaoLi: [...ul.children].filter((c) => c.tagName !== "LI").length, h3: ul.querySelectorAll("li h3").length,
          setas: [...s.querySelectorAll("button")].map((b) => ({ nome: b.textContent.trim(), ocultaLeitor: !!b.closest("[aria-hidden=true]"), tabindex: b.getAttribute("tabindex") })),
          imgs: [...ul.querySelectorAll("img")].map((i) => i.getAttribute("alt")),
        }
      })
      return { dup, heads, pulos, trilhos }
    }, ACHAR_TRILHOS.toString())
    // Árvore de acessibilidade via CDP: role e filhos das listas; nome dos links.
    const cdp = await ctx.newCDPSession(page)
    const { nodes } = await cdp.send("Accessibility.getFullAXTree")
    const byId = new Map(nodes.map((n) => [n.nodeId, n]))
    const listas = nodes.filter((n) => n.role?.value === "list").map((n) => ({ n: (n.childIds || []).map((c) => byId.get(c)).filter((c) => c?.role?.value === "listitem").length }))
    const links = []
    for (const id of dom.trilhos.map((t) => t.id)) {
      const ls = page.locator(`main section[aria-labelledby="${id}"] > ul > li a`)
      const n = await ls.count()
      for (let i = 0; i < n; i++) {
        const el = ls.nth(i)
        const h3 = (await el.locator("h3").innerText()).replace(/\s+/g, " ").trim()
        const snap = await el.ariaSnapshot()
        const nome = ((/link "([^"]*)"/.exec(snap) || [])[1] || "").replace(/\s+/g, " ")
        const ocorr = nome.split(h3).length - 1
        links.push({ trilho: id, h3, nome, len: nome.length, comeca: nome.startsWith(h3), repete: ocorr > 1, ok: nome.startsWith(h3) && nome.length <= 80 && ocorr === 1 })
      }
    }
    const snapMain = await page.locator("main").ariaSnapshot()
    fs.writeFileSync(cap("M8-A11Y-03", `aria-${w}.yml`), snapMain)
    // Contagem de listitems por lista dos trilhos a partir do snapshot da section.
    const listaCont = []
    for (const t of dom.trilhos) {
      const s = await page.locator(`main section[aria-labelledby="${t.id}"] > ul`).ariaSnapshot()
      listaCont.push({ id: t.id, listaRole: /^- list/.test(s.trim()), listitems: (s.match(/^\s+- listitem/gm) || []).length, li: t.li })
    }
    r[w] = { ...dom, listasAX: listas, listaCont, links, linksFalhos: links.filter((l) => !l.ok) }
    await ctx.close()
  }
  salvar("M8-A11Y-03", r)
}

// ---------------- M8-A11Y-04 ----------------
async function a11y04(browser) {
  const r = {}
  for (const [w, h] of [[390, 844], [1440, 900]]) {
    const { ctx, page } = await abrir(browser, w, h)
    const m = await page.evaluate(() => {
      const foc = [...document.querySelectorAll("main a[href], main button, main input, main summary, main select, main textarea, main [tabindex]")]
        .filter((e) => { const b = e.getBoundingClientRect(); const cs = getComputedStyle(e); return b.width > 0 && b.height > 0 && cs.visibility !== "hidden" && !e.closest(".invisible") })
      const alvos = foc.map((e) => { const b = e.getBoundingClientRect(); return { tag: e.tagName, txt: (e.getAttribute("aria-label") || e.textContent || e.getAttribute("placeholder") || "").trim().replace(/\s+/g, " ").slice(0, 40), w: +b.width.toFixed(1), h: +b.height.toFixed(1), ok: b.width >= 44 - 0.01 && b.height >= 44 - 0.01, inline: getComputedStyle(e).display === "inline" } })
      const fundoDe = (el) => { let p = el; while (p) { const c = getComputedStyle(p).backgroundColor; if (c && c !== "rgba(0, 0, 0, 0)" && c !== "transparent") return c; p = p.parentElement } return getComputedStyle(document.body).backgroundColor }
      const textos = []
      document.querySelectorAll("main section ul > li").forEach((li) => {
        const h3 = li.querySelector("h3 .wght-hover") || li.querySelector("h3"), p = li.querySelector("p > span:last-child") || li.querySelector("p")
        for (const t of [h3, p]) if (t) textos.push({ tipo: t.closest("h3") ? "nome" : "rotulo", txt: t.textContent.trim().slice(0, 30), cor: getComputedStyle(t).color, fundo: fundoDe(t) })
      })
      const bolinhas = [...document.querySelectorAll("main section ul > li p > :first-child")].map((d) => ({ cor: getComputedStyle(d).backgroundColor, fundo: fundoDe(d.parentElement), comTexto: !!d.nextElementSibling?.textContent.trim(), w: d.getBoundingClientRect().width }))
      return { alvos, textos, bolinhas, fundo: getComputedStyle(document.body).backgroundColor }
    })
    m.textos.forEach((t) => (t.contraste = contraste(t.cor, t.fundo)))
    m.bolinhas.forEach((b) => (b.contraste = contraste(b.cor, b.fundo)))
    // Indicador de foco: contorno do card.
    await page.locator("main section ul > li a").first().focus()
    await page.keyboard.press("ArrowRight"); await page.keyboard.press("ArrowLeft")
    const foco = await page.evaluate(() => { const cs = getComputedStyle(document.activeElement); return { cor: cs.outlineColor, w: cs.outlineWidth, estilo: cs.outlineStyle } })
    foco.contraste = contraste(foco.cor, m.fundo)
    r[w] = {
      alvosN: m.alvos.length, alvosFalhos: m.alvos.filter((a) => !a.ok), alvos: m.alvos,
      textosFalhos: m.textos.filter((t) => t.contraste < 4.5), textosMin: Math.min(...m.textos.map((t) => t.contraste)), textosN: m.textos.length,
      bolinhasSemTextoE3: m.bolinhas.filter((b) => b.contraste < 3 && !b.comTexto), bolinhasAbaixo3: m.bolinhas.filter((b) => b.contraste < 3).length, bolinhasN: m.bolinhas.length,
      foco,
    }
    await ctx.close()
  }
  salvar("M8-A11Y-04", r)
}

;(async () => {
  const browser = await chromium.launch()
  const so = process.argv.slice(2)
  const tarefas = { res01, res02, a11y01, a11y02, a11y03, a11y04 }
  for (const [nome, fn] of Object.entries(tarefas)) {
    if (so.length && !so.includes(nome)) continue
    try { console.log(nome, await fn(browser)) } catch (e) { console.log(nome, "ERRO", e.message) }
  }
  await browser.close()
})()
