/*
 * Núcleo dos verificadores de identidade (Emenda 5, 2026-11-03).
 * Abre cada alvo (story do Storybook ou rota do site) com o próprio Chromium
 * do @playwright/test e roda as checagens pedidas numa só carga:
 *
 *   erros   SB-01    pageerror, console.error e "render failed" do Storybook
 *   cantos  FORM-02  borda ou fundo sem raio num canto livre
 *   botoes  FORM-01  botão que não é pílula nem círculo
 *   fonte   TIP-01   nó de texto cuja 1ª família não é Inter, ou é Inter
 *                    mas não há face dela com status "loaded" em
 *                    document.fonts (o nome certo com o .woff2 descartado)
 *   mov     MOV-01   transição `all`, `linear`, curva fora dos tokens,
 *                    duração fora de 150/200/300ms, hover sem transição
 *   reduce  MOV-03   sob prefers-reduced-motion: transform/escala em
 *                    transição ou animação, duração acima de 150ms, loop
 *
 * Opções:
 *   --base=<url>        padrão http://localhost:6006 (Storybook)
 *   --rotas             alvos = 31 rotas do site (base padrão vira :3200)
 *   --filtro=<regex>    só ids de story / rotas que casam
 *   --larguras=390,1440 viewports (padrão 1440; com --rotas, 390 e 1440)
 *   --saida=<pasta>     grava <checa>-<stories|rotas>.json com o que achou
 *   --espera=<ms>       espera depois do load (padrão 700)
 *   --grafismos=<json>  grava os SVGs /grafismo/* pedidos (a lista que o build
 *                       estático do Storybook emite, ver .storybook/main.ts)
 */
import { mkdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { chromium } from "@playwright/test"

export const ROTAS = [
  "/", "/livro/01", "/livro/07", "/livro/epilogo", "/contos/amara", "/contos/kairo",
  "/biblia/parte-01", "/biblia/glossario-de-koru", "/mundo", "/personagens/temiku",
  "/personagens/oruku", "/perguntas-ao-mundo", "/perguntas-ao-mundo/exemplo-luz", "/entrar",
  "/manutencao", "/nao-existe",
  "/admin", "/admin/texto/novo", "/admin/texto/livro/01", "/admin/leitoras",
  "/admin/leitoras/contos/amara?periodo=7d", "/admin/arquivo", "/admin/arquivo/imagens",
  "/admin/arquivo/imagens/capa", "/admin/arquivo/banners", "/admin/arquivo/home",
  "/admin/arquivo/conversas", "/admin/arquivo/cadastros", "/admin/arquivo/configuracoes",
  "/biblia/parte-03", "/contos/temiku",
]

export function opcoes(argv = process.argv.slice(2)) {
  const o = Object.fromEntries(
    argv
      .filter((a) => a.startsWith("--"))
      .map((a) => {
        const [k, ...v] = a.slice(2).split("=")
        return [k, v.length ? v.join("=") : true]
      }),
  )
  const rotas = Boolean(o.rotas)
  return {
    rotas,
    base: String(o.base || (rotas ? "http://localhost:3200" : "http://localhost:6006")).replace(/\/$/, ""),
    filtro: o.filtro ? new RegExp(o.filtro) : null,
    larguras: String(o.larguras || (rotas ? "390,1440" : "1440")).split(",").map(Number),
    saida: o.saida || null,
    espera: Number(o.espera || 700),
    grafismos: o.grafismos || null,
  }
}

async function alvos(op) {
  if (op.rotas) return ROTAS.filter((r) => !op.filtro || op.filtro.test(r)).map((r) => ({ id: r, url: op.base + r }))
  const idx = await (await fetch(op.base + "/index.json")).json()
  return Object.values(idx.entries)
    .filter((e) => e.type === "story" && (!op.filtro || op.filtro.test(e.id)))
    .map((e) => ({ id: e.id, url: `${op.base}/iframe.html?id=${e.id}&viewMode=story`, erroEsperado: (e.tags ?? []).includes("erro-esperado") }))
}

/* Roda no navegador. Devolve { cantos, botoes, fonte, mov, reduce } (só os pedidos). */
function medir({ checa, storybook }) {
  const out = {}
  const raiz = (storybook && document.querySelector("#storybook-root")) || document.body
  const W = innerWidth
  const H = innerHeight
  const visivel = (cs, r) =>
    r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none" && parseFloat(cs.opacity) > 0.01
  // Portais (sheet, diálogo, toast) ficam fora do #storybook-root; a moldura do próprio Storybook (.sb-*) não conta.
  const FORA_SB = "body > *:not(#storybook-root):not(script):not([class*=sb-]):not(#storybook-docs)"
  const extras = storybook ? [...document.querySelectorAll(FORA_SB + " *")] : []
  const todos = [...new Set([...raiz.querySelectorAll("*"), ...extras])]
  const nome = (el) =>
    `${el.tagName.toLowerCase()}${el.getAttribute("data-slot") ? `[${el.getAttribute("data-slot")}]` : ""}${el.id ? "#" + el.id : ""} .${(el.getAttribute("class") ?? "").slice(0, 120)}`
  const transparente = (c) => c === "rgba(0, 0, 0, 0)" || c === "transparent"
  const fundoDoPai = (el) => {
    for (let p = el.parentElement; p; p = p.parentElement) {
      const c = getComputedStyle(p).backgroundColor
      if (!transparente(c)) return c
    }
    return "rgb(255, 255, 255)"
  }
  const recortado = (el) => {
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      const pc = getComputedStyle(p)
      if (pc.overflow !== "visible" && parseFloat(pc.borderTopLeftRadius) > 0) return true
    }
    return false
  }
  const raios = (cs) => ["TopLeft", "TopRight", "BottomRight", "BottomLeft"].map((c) => parseFloat(cs[`border${c}Radius`]) || 0)
  const temCaixa = (cs, el) => {
    const borda = ["Top", "Right", "Bottom", "Left"].every(
      (l) => parseFloat(cs[`border${l}Width`]) > 0 && cs[`border${l}Style`] !== "none" && !transparente(cs[`border${l}Color`]),
    )
    const fundo = !transparente(cs.backgroundColor) && cs.backgroundColor !== fundoDoPai(el)
    return borda || fundo || el.tagName === "IMG"
  }

  if (checa.includes("cantos")) {
    const r = []
    for (const el of todos) {
      const cs = getComputedStyle(el)
      const b = el.getBoundingClientRect()
      if (!visivel(cs, b) || b.width < 20 || b.height < 20 || cs.display === "inline" || el.closest("svg")) continue
      if (!temCaixa(cs, el)) continue
      if (b.width >= W - 1) continue // faixa de largura total
      const [tl, tr, br, bl] = raios(cs)
      // Canto preso à borda da janela (sheet) não é livre.
      const esq = b.left <= 1
      const dir = b.right >= W - 1
      const topo = b.top <= 1
      const base = b.bottom >= H - 1
      const livres = [
        [tl, !(esq || topo)],
        [tr, !(dir || topo)],
        [br, !(dir || base)],
        [bl, !(esq || base)],
      ]
      if (livres.every(([v, livre]) => !livre || v > 0)) continue
      if (recortado(el)) continue
      r.push(nome(el))
    }
    out.cantos = r
  }
  if (checa.includes("botoes")) {
    const r = []
    const sel = "button, [role=button], input[type=submit], input[type=button], a"
    for (const el of new Set([...raiz.querySelectorAll(sel), ...extras.filter((e) => e.matches(sel))])) {
      const cs = getComputedStyle(el)
      const b = el.getBoundingClientRect()
      if (!visivel(cs, b) || cs.display === "inline" || b.width < 16 || b.height < 16) continue
      if (!temCaixa(cs, el)) continue // sem forma visível (link de texto, botão só ícone)
      if (el.tagName === "A" && el.classList.contains("press-grande")) continue // card ou linha inteira (FORM-02, não FORM-01)
      const min = Math.min(b.width, b.height) / 2 - 1
      if (raios(cs).every((v) => v >= min)) continue
      if (recortado(el)) continue
      r.push(`${nome(el)} (${Math.round(b.width)}x${Math.round(b.height)}, raio ${raios(cs).join("/")})`)
    }
    out.botoes = r
  }
  if (checa.includes("fonte")) {
    const r = new Set()
    const carregadas = new Set([...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family.replace(/["']/g, "").trim().toLowerCase()))
    for (const base of [raiz, ...(storybook ? [...document.querySelectorAll(FORA_SB)] : [])]) {
      const w = document.createTreeWalker(base, NodeFilter.SHOW_TEXT)
      while (w.nextNode()) {
        const n = w.currentNode
        const pai = n.parentElement
        if (!n.textContent.trim() || !pai || pai.closest("svg, script, style, noscript, template")) continue
        const cs = getComputedStyle(pai)
        if (!pai.checkVisibility({ checkOpacity: true, visibilityProperty: true })) continue
        const primeira = cs.fontFamily.split(",")[0].replace(/["']/g, "").trim()
        if (!/inter/i.test(primeira)) r.add(`${primeira} em ${nome(pai)}`)
        else if (!carregadas.has(primeira.toLowerCase())) r.add(`${primeira} sem face carregada (document.fonts) em ${nome(pai)}`)
      }
    }
    out.fonte = [...r]
  }
  const TOKENS = ["cubic-bezier(0.23, 1, 0.32, 1)", "cubic-bezier(0.77, 0, 0.175, 1)", "cubic-bezier(0.32, 0.72, 0, 1)", "ease"]
  const ms = (s) => s.split(",").map((x) => (x.trim().endsWith("ms") ? parseFloat(x) : parseFloat(x) * 1000))
  const curvas = (s) => s.split(/,(?![^(]*\))/).map((x) => x.trim())
  if (checa.includes("mov")) {
    const r = []
    const sel = "a, button, input, textarea, select, summary, [role=button], [role=tab], [role=menuitem], [tabindex]:not([tabindex='-1'])"
    for (const el of new Set([...raiz.querySelectorAll(sel), ...extras.filter((e) => e.matches(sel))])) {
      const cs = getComputedStyle(el)
      const b = el.getBoundingClientRect()
      if (!visivel(cs, b)) continue
      const dur = ms(cs.transitionDuration)
      const tf = curvas(cs.transitionTimingFunction)
      const ativo = dur.some((d) => d > 0)
      const prob = []
      if (ativo && /\ball\b/.test(cs.transitionProperty)) prob.push("transition all")
      if (ativo && tf.some((t) => t === "linear" || t === "ease-in" || t === "cubic-bezier(0.42, 0, 1, 1)")) prob.push("curva linear/ease-in")
      const fora = [...new Set(tf.filter((t) => !TOKENS.includes(t) && t !== "linear" && t !== "ease-in"))]
      if (ativo && fora.length) prob.push("curva fora dos tokens: " + fora.join(" | "))
      if (dur.some((d) => d > 0 && ![150, 200, 300].includes(Math.round(d)))) prob.push("duração " + cs.transitionDuration)
      if (!ativo && /(^|\s)(hover|focus-visible|active):(bg|text|border|shadow|ring|opacity|underline|decoration)/.test(el.getAttribute("class") ?? ""))
        prob.push("hover/foco sem transição")
      if (prob.length) r.push(`${nome(el)} → ${prob.join("; ")}`)
    }
    out.mov = r
  }
  if (checa.includes("reduce")) {
    const r = []
    const movem = /transform|translate|scale|rotate|\ball\b|^top$|^left$|^width$|^height$/
    for (const el of todos) {
      const cs = getComputedStyle(el)
      const b = el.getBoundingClientRect()
      if (!visivel(cs, b)) continue
      const dur = ms(cs.transitionDuration)
      cs.transitionProperty.split(",").map((x) => x.trim()).forEach((p, i) => {
        const d = dur[i % dur.length]
        if (d > 0 && movem.test(p)) r.push(`${nome(el)} → transição de ${p} sob reduce`)
        else if (d > 150) r.push(`${nome(el)} → ${p} em ${d}ms sob reduce`)
      })
    }
    for (const a of document.getAnimations()) {
      const alvo = a.effect?.target
      if (!alvo || a.playState !== "running") continue
      const kf = a.effect.getKeyframes?.() ?? []
      if (kf.some((k) => (k.transform && k.transform !== "none") || k.translate || k.scale || k.rotate))
        r.push(`${nome(alvo)} → animação com transform sob reduce (${a.animationName ?? "WAAPI"})`)
      const t = a.effect.getTiming?.()
      const soOpacidade = kf.every((k) => Object.keys(k).every((p) => ["offset", "easing", "composite", "opacity", "computedOffset"].includes(p)))
      if (t && t.iterations === Infinity && !soOpacidade) r.push(`${nome(alvo)} → loop sob reduce (${a.animationName ?? "WAAPI"})`)
    }
    out.reduce = r
  }
  return out
}

export async function rodar(checa, rotulo) {
  const op = opcoes()
  const lista = await alvos(op)
  const browser = await chromium.launch()
  const grafismos = new Set()
  const achados = Object.fromEntries(checa.map((c) => [c, new Map()]))
  const anota = (c, item, onde) => {
    if (!achados[c].has(item)) achados[c].set(item, new Set())
    achados[c].get(item).add(onde)
  }
  const passes = [{ reduce: false, checa: checa.filter((c) => c !== "reduce") }]
  if (checa.includes("reduce")) passes.push({ reduce: true, checa: ["reduce"] })
  for (const largura of op.larguras) {
    for (const passe of passes) {
      if (!passe.checa.length) continue
      const ctx = await browser.newContext({ viewport: { width: largura, height: 900 }, reducedMotion: passe.reduce ? "reduce" : "no-preference" })
      const page = await ctx.newPage()
      if (op.grafismos) page.on("request", (q) => { const u = new URL(q.url()); if (u.pathname.startsWith("/grafismo/")) grafismos.add(decodeURIComponent(u.pathname)) })
      for (const alvo of lista) {
        const onde = `${alvo.id}@${largura}`
        const erros = []
        const h = (m) => {
          if (alvo.erroEsperado) return // story de estado de erro: o console.error é o comportamento (tag "erro-esperado")
          if (m.type() === "error" && !/favicon|Failed to load resource|\/api\/|ERR_NAME_NOT_RESOLVED|supabase/i.test(m.text())) erros.push(m.text().slice(0, 200))
        }
        const pe = (e) => erros.push("pageerror: " + String(e.message).slice(0, 200))
        page.on("console", h)
        page.on("pageerror", pe)
        try {
          await page.goto(alvo.url, { waitUntil: "load", timeout: 30000 })
        } catch (e) {
          erros.push("goto: " + e.message.slice(0, 120))
        }
        await page.waitForTimeout(op.espera)
        if (op.grafismos) {
          // Capas com loading="lazy" só pedem o SVG quando entram na tela: rola até o fim.
          await page.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)) } scrollTo(0, 0) }).catch(() => {})
          await page.waitForTimeout(300)
          // Também pelo DOM: imagem servida do cache do navegador não gera "request".
          const srcs = await page.evaluate(() => [...document.querySelectorAll("img[src*='/grafismo/'], source[srcset*='/grafismo/']")].flatMap((e) => (e.getAttribute("src") ?? e.getAttribute("srcset") ?? "").split(",").map((s) => s.trim().split(" ")[0]))).catch(() => [])
          for (const s of srcs) { const u = new URL(s, alvo.url); if (u.pathname.startsWith("/grafismo/")) grafismos.add(decodeURIComponent(u.pathname)) }
        }
        if (passe.checa.includes("erros") && !op.rotas) {
          const sb = await page
            .evaluate(() => (document.body.classList.contains("sb-show-errordisplay") ? document.querySelector("#error-message")?.textContent || "render failed" : null))
            .catch(() => null)
          if (sb) erros.unshift("render failed: " + sb.slice(0, 200))
        }
        if (passe.checa.includes("erros")) {
          // Capa Faixas vazia (SVG de /grafismo/ que não carregou), também no build estático.
          const vazias = await page
            .evaluate(() => [...document.querySelectorAll("img[src*='/grafismo/']")].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.getAttribute("src")))
            .catch(() => [])
          for (const v of vazias) erros.push("capa vazia: " + v)
        }
        page.off("console", h)
        page.off("pageerror", pe)
        if (passe.checa.includes("erros")) for (const e of new Set(erros)) anota("erros", e, onde)
        const medidas = passe.checa.filter((c) => c !== "erros")
        if (medidas.length) {
          // TIP-01: a story pode ainda não ter pintado texto quando o load dispara (face "unloaded",
          // document.fonts.ready resolve na hora). Pede a carga de toda face Inter declarada: com a
          // url() descartada (o bug do @storybook/nextjs-vite) ela vai para "error" e a checagem reprova.
          if (medidas.includes("fonte"))
            await page
              .evaluate(async () => {
                await Promise.allSettled([...document.fonts].filter((f) => /inter/i.test(f.family)).map((f) => f.load()))
                await document.fonts.ready
              })
              .catch(() => {})
          const r = await page.evaluate(medir, { checa: medidas, storybook: !op.rotas }).catch((e) => ({ [medidas[0]]: ["falha ao medir: " + String(e.message).slice(0, 120)] }))
          for (const [c, itens] of Object.entries(r)) for (const it of itens) anota(c, it, onde)
        }
      }
      await ctx.close()
    }
  }
  await browser.close()
  const relatorio = {}
  console.log(`${rotulo}: ${lista.length} ${op.rotas ? "rotas" : "stories"} × ${op.larguras.join("/")}px em ${op.base}`)
  let total = 0
  for (const c of checa) {
    const m = achados[c]
    relatorio[c] = [...m].map(([item, onde]) => ({ item, onde: [...onde] }))
    total += m.size
    console.log(`\n[${c}] ${m.size} ocorrência(s) distintas`)
    for (const [item, onde] of m) console.log(`- ${item}\n    em: ${[...onde].slice(0, 3).join(", ")}${onde.size > 3 ? ` (+${onde.size - 3})` : ""}`)
  }
  if (op.grafismos) {
    writeFileSync(op.grafismos, JSON.stringify([...grafismos].sort(), null, 2) + "\n")
    console.log(`\n${grafismos.size} SVGs de grafismo gravados em ${op.grafismos}`)
  }
  if (op.saida) {
    mkdirSync(op.saida, { recursive: true })
    const arq = join(op.saida, `${checa.join("-")}-${op.rotas ? "rotas" : "stories"}.json`)
    writeFileSync(arq, JSON.stringify({ quando: new Date().toISOString(), base: op.base, larguras: op.larguras, alvos: lista.length, relatorio }, null, 2))
  }
  process.exitCode = total ? 1 : 0
}
