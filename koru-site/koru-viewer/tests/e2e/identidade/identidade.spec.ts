import fs from "node:fs"
import path from "node:path"
import { expect, test, type ElementHandle, type Page } from "@playwright/test"

import { textosForaDaEscala } from "../_helpers/measure"

/*
 * Identidade (IDV-02 e IDV-07), medida nos projetos 390 e 1440.
 * IDV-02: todo texto visível a ±1px de um degrau da escala de app/globals.css,
 *   ≥12px, sem itálico, ≤4 famílias carregadas e 0 cortes com text-spacing
 *   (WCAG 1.4.12) aplicado.
 * IDV-07: hover em cada link/botão visível (só desktop): 0px de deslocamento
 *   dos vizinhos (posição de layout, offset*: o translate do card é transform
 *   e não empurra ninguém), CLS de hover = 0, durações só 0/150/200/300ms e nenhuma
 *   regra :hover fora de @media (hover: hover).
 * Grava o resumo em ../ux/evidencias/IDV-02 e IDV-07.
 */

const PAGINAS = ["/", "/contos/amara", "/livro/01", "/biblia/parte-03", "/mundo"]
// Degraus da escala (px): caption 12, ui 15, nav 18, read 18, obra 20,
// nav-sheet 22, read-lg 25, title 38, section 48, caps 56, title-lg 63,
// caps-lg 64, section-lg 68, frase de fim 24 → 28 (05 §rodapé da história)
// (+ 14 e 16 do admin/formulários, 32 do 404).
// Exceção documentada (IDV-02, decisão da autora, Figma 55:150): o "Korú" do
// hero da home usa o token --text-hero (clamp 88→160px), marca e não título
// de obra. Só ele sai da escala; o teste confere que é o token e nada mais.
const ESCALA = [12, 14, 15, 16, 18, 20, 22, 24, 25, 28, 32, 38, 48, 56, 63, 64, 68]
const evid = (id: string) => path.resolve(__dirname, "../../../../ux/evidencias", id)

function gravar(id: string, nome: string, dados: unknown) {
  fs.mkdirSync(evid(id), { recursive: true })
  fs.writeFileSync(path.join(evid(id), nome), JSON.stringify(dados, null, 2))
}

async function tamanhosForaDaEscala(page: Page) {
  return page.evaluate((escala) => {
    const fora = new Set<string>()
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    let no: Node | null
    while ((no = walker.nextNode())) {
      const pai = no.parentElement
      if (!(no.textContent ?? "").trim() || !pai || pai.closest(".sr-only, script, style, svg")) continue
      if (pai.matches("h1.text-hero") && (no.textContent ?? "").trim() === "Korú") continue
      const r = pai.getBoundingClientRect()
      if (!r.width || !r.height) continue
      const px = parseFloat(getComputedStyle(pai).fontSize)
      if (!escala.some((e) => Math.abs(e - px) <= 1)) fora.add(`${px}px "${(no.textContent ?? "").trim().slice(0, 30)}"`)
    }
    return [...fora]
  }, ESCALA)
}

test.describe("IDV-02 tipografia", () => {
  for (const url of PAGINAS) {
    test(`escala, famílias e text-spacing em ${url}`, async ({ page }, info) => {
      expect((await page.goto(url))?.ok(), `${url} respondeu erro`).toBe(true)
      await page.evaluate(() => document.fonts.ready)
      const fora = await tamanhosForaDaEscala(page)
      const { pequenos, italicos } = await textosForaDaEscala(page)
      const familias = await page.evaluate(() => {
        const s = new Set<string>()
        // __nextjs-*: fonte do overlay de dev do Next, não vai para produção
        document.fonts.forEach((f) => { if (f.status === "loaded" && !f.family.includes("__nextjs")) s.add(f.family.replace(/["']/g, "").replace(/ Fallback$/, "")) })
        return [...s]
      })
      // WCAG 1.4.12: aplica os quatro espaçamentos e procura texto cortado.
      await page.addStyleTag({
        content: `*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}`,
      })
      const cortes = await page.evaluate(() => {
        const out: string[] = []
        for (const el of Array.from(document.querySelectorAll<HTMLElement>("body *"))) {
          if (!el.childNodes.length || el.closest(".sr-only, svg, [aria-hidden='true']")) continue
          const caixa = el.getBoundingClientRect()
          if (caixa.width <= 1 || caixa.height <= 1) continue // sr-only responsivo
          const temTexto = Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.textContent?.trim())
          if (!temTexto) continue
          const s = getComputedStyle(el)
          const corta = /hidden|clip/.test(s.overflowX + s.overflowY) && s.textOverflow !== "ellipsis" && !/line-clamp/.test(el.className)
          if (corta && (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1)) out.push(`${el.tagName.toLowerCase()} "${el.textContent!.trim().slice(0, 30)}"`)
        }
        return out
      })
      gravar("IDV-02", `${info.project.name}${url.replace(/\//g, "_") || "_"}.json`, { url, fora, pequenos, italicos, familias, cortes })
      expect(fora, "tamanhos fora da escala").toEqual([])
      expect(pequenos).toEqual([])
      expect(italicos).toEqual([])
      expect(familias.length).toBeLessThanOrEqual(4)
      expect(cortes, "texto cortado com text-spacing").toEqual([])
    })
  }
})

test.describe("IDV-07 microinterações", () => {
  test("nenhuma regra :hover fora de @media (hover: hover)", async ({ page }) => {
    await page.goto("/")
    const soltas = await page.evaluate(() => {
      const out: string[] = []
      const ver = (regras: CSSRuleList, dentro: boolean) => {
        for (const r of Array.from(regras)) {
          if (r instanceof CSSMediaRule) ver(r.cssRules, dentro || /hover:\s*hover/.test(r.conditionText))
          // sonner (biblioteca de toast) traz CSS próprio, fora do nosso controle
          else if (r instanceof CSSStyleRule && /:hover/.test(r.selectorText) && !/data-sonner/.test(r.selectorText) && !dentro) out.push(r.selectorText.slice(0, 80))
          else if ("cssRules" in r && (r as CSSGroupingRule).cssRules) ver((r as CSSGroupingRule).cssRules, dentro)
        }
      }
      for (const f of Array.from(document.styleSheets)) {
        try { ver(f.cssRules, false) } catch { /* folha de outra origem */ }
      }
      return out
    })
    gravar("IDV-07", "hover-fora-de-media.json", soltas)
    expect(soltas).toEqual([])
  })

  for (const url of PAGINAS) {
    test(`hover sem salto em ${url}`, async ({ page }, info) => {
      test.skip(info.project.name.endsWith("390"), "hover só existe com ponteiro fino")
      test.setTimeout(180_000) // até 40 alvos × (rolagem + hover + espera)
      expect((await page.goto(url))?.ok(), `${url} respondeu erro`).toBe(true)
      await page.evaluate(() => {
        ;(window as unknown as { __cls: number }).__cls = 0
        new PerformanceObserver((l) => {
          for (const e of l.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) {
            if (e.hadRecentInput) continue
            const w = window as unknown as { __cls: number; __fontes: string[] }
            w.__cls += e.value
            for (const f of (e as unknown as { sources?: { node?: Element }[] }).sources ?? []) {
              const n = f.node
              ;(w.__fontes ??= []).push(n ? `${n.nodeName.toLowerCase()}.${String((n as HTMLElement).className ?? "").slice(0, 60)}` : "?")
            }
          }
        }).observe({ type: "layout-shift", buffered: false })
      })
      // Handles fixos: um hover que esconde/mostra elementos não reordena a lista.
      const alvos = (await page.locator("main a:visible, main button:visible").elementHandles()).slice(0, 40) as ElementHandle<HTMLElement>[]
      const total = alvos.length
      expect(total, "nenhum alvo medido").toBeGreaterThan(0)
      const problemas: string[] = []
      const duracoes = new Set<string>()
      let clsHover = 0
      for (let i = 0; i < Math.min(total, 40); i++) {
        const alvo = alvos[i]
        if (!(await alvo.isVisible())) continue
        await alvo.scrollIntoViewIfNeeded({ timeout: 2000 }).catch(() => null)
        await page.mouse.move(0, 0)
        await page.waitForTimeout(350)
        const antes = await alvo.evaluate((el) => {
          const viz = [el.previousElementSibling, el.nextElementSibling, el.parentElement?.nextElementSibling].filter(Boolean) as Element[]
          return viz.map((v) => { const h = v as HTMLElement; return [h.offsetLeft, h.offsetTop, h.offsetWidth, h.offsetHeight] })
        })
        // CLS medido só na janela do hover (rolagem e scroll-spy ficam de fora)
        const c0 = await page.evaluate(() => (window as unknown as { __cls: number }).__cls)
        await alvo.hover({ timeout: 2000 }).catch(() => null)
        await page.waitForTimeout(350)
        const depois = await alvo.evaluate((el) => {
          const viz = [el.previousElementSibling, el.nextElementSibling, el.parentElement?.nextElementSibling].filter(Boolean) as Element[]
          return {
            viz: viz.map((v) => { const h = v as HTMLElement; return [h.offsetLeft, h.offsetTop, h.offsetWidth, h.offsetHeight] }),
            dur: getComputedStyle(el).transitionDuration,
            nome: (el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 30),
          }
        })
        clsHover += (await page.evaluate(() => (window as unknown as { __cls: number }).__cls)) - c0
        for (const d of depois.dur.split(",")) if (d.trim()) duracoes.add(d.trim()) // "" = nó saiu do DOM
        const mexeu = antes.some((r, k) => depois.viz[k] && r.some((v, j) => Math.abs(v - depois.viz[k][j]) > 0.5))
        if (mexeu) problemas.push(`vizinho mexeu no hover de "${depois.nome}"`)
      }
      await page.mouse.move(0, 0)
      const fontes = await page.evaluate(() => [...new Set((window as unknown as { __fontes?: string[] }).__fontes ?? [])])
      const cls = Number(clsHover.toFixed(4))
      const permitidas = new Set(["0s", "0.15s", "0.2s", "0.3s"])
      const foraDuracao = [...duracoes].filter((d) => !permitidas.has(d))
      gravar("IDV-07", `${info.project.name}${url.replace(/\//g, "_") || "_"}.json`, { url, medidos: Math.min(total, 40), cls, fontesDeShiftNaPagina: fontes, duracoes: [...duracoes], problemas })
      expect(problemas).toEqual([])
      expect(cls).toBe(0)
      expect(foraDuracao).toEqual([])
    })
  }
})

/*
 * IDV-07 por tipo: hover em até 10 títulos de card, 10 linhas de índice e 10
 * itens de sumário; mede o boundingBox dos vizinhos antes/depois, a transição
 * declarada no próprio título (font-variation-settings .3s) e o CLS.
 */
const TIPOS = [
  { tipo: "card", url: "/", sel: "#comece-titulo ~ * .wght-hover, section[aria-labelledby=comece-titulo] .wght-hover" },
  { tipo: "linha-indice", url: "/mundo", sel: "main a.group .wght-hover" },
  { tipo: "sumario", url: "/contos/amara", sel: "aside .wght-hover" },
  { tipo: "sumario-livro", url: "/livro/01", sel: "aside .wght-hover" },
  { tipo: "faq", url: "/perguntas-ao-mundo", sel: "main button .wght-hover" },
  { tipo: "tabela-admin", url: "/admin/leitoras?periodo=7d", sel: "main .md\\:wght-hover" },
  { tipo: "lista-admin", url: "/admin", sel: "main .md\\:wght-hover" },
]
test.describe("IDV-07 por tipo de elemento", () => {
  for (const { tipo, url, sel } of TIPOS) {
    test(`peso acende sem salto: ${tipo}`, async ({ page }, info) => {
      test.skip(info.project.name.endsWith("390"), "hover só existe com ponteiro fino")
      expect((await page.goto(url))?.ok()).toBe(true)
      await page.evaluate(() => {
        const w = window as unknown as { __cls: number }
        w.__cls = 0
        new PerformanceObserver((l) => {
          for (const e of l.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) if (!e.hadRecentInput) w.__cls += e.value
        }).observe({ type: "layout-shift", buffered: false })
      })
      const titulos = (await page.locator(sel).elementHandles()).slice(0, 10) as ElementHandle<HTMLElement>[]
      expect(titulos.length, `nenhum ${tipo}`).toBeGreaterThan(0)
      const medidas: { nome: string; transicao: string; wght: string; deslocamento: number; cls: number }[] = []
      for (const t of titulos) {
        if (!(await t.isVisible())) continue
        await t.scrollIntoViewIfNeeded().catch(() => null)
        await page.mouse.move(0, 0)
        await page.waitForTimeout(350)
        const caixas = () =>
          t.evaluate((el) => {
            const alvo = (el.closest("a, li, button") ?? el) as HTMLElement
            const viz = [alvo.previousElementSibling, alvo.nextElementSibling, el.parentElement?.nextElementSibling, alvo.parentElement?.nextElementSibling].filter(Boolean) as Element[]
            return viz.map((v) => { const r = v.getBoundingClientRect(); return [r.x, r.y, r.width, r.height] })
          })
        const antes = await caixas()
        const c0 = await page.evaluate(() => (window as unknown as { __cls: number }).__cls)
        await t.hover({ timeout: 2000 }).catch(() => null)
        await page.waitForTimeout(400)
        const depois = await caixas()
        const info2 = await t.evaluate((el) => {
          const s = getComputedStyle(el)
          return { nome: (el.textContent ?? "").trim().slice(0, 30), transicao: `${s.transitionProperty} ${s.transitionDuration} ${s.transitionTimingFunction}`, wght: s.fontVariationSettings }
        })
        const deslocamento = Math.max(0, ...antes.flatMap((r, k) => r.map((v, j) => Math.abs(v - (depois[k]?.[j] ?? v)))))
        const cls = (await page.evaluate(() => (window as unknown as { __cls: number }).__cls)) - c0
        medidas.push({ ...info2, deslocamento: Number(deslocamento.toFixed(2)), cls: Number(cls.toFixed(4)) })
      }
      gravar("IDV-07", `${info.project.name}_tipo-${tipo}.json`, { url, medidas })
      for (const m of medidas) {
        expect(m.transicao, m.nome).toContain("font-variation-settings 0.3s ease")
        expect(m.wght, m.nome).toContain("700")
        expect(m.deslocamento, m.nome).toBeLessThanOrEqual(0.5)
        expect(m.cls, m.nome).toBe(0)
      }
    })
  }
})

/*
 * IDV-08: o mesmo componente, recortado, em 3 telas diferentes tem de ser
 * idêntico (< 0,1% de pixels). A primeira tela grava a referência e as
 * outras duas são comparadas contra ela (mesmo nome de snapshot).
 */
const TELAS = ["/", "/mundo", "/personagens"]
test.describe("IDV-08 componente único entre telas", () => {
  for (const tela of TELAS) {
    test(`header e rodapé iguais em ${tela}`, async ({ page }, info) => {
      test.skip(info.project.name.startsWith("webkit"), "referência só no chromium")
      expect((await page.goto(tela))?.ok()).toBe(true)
      await page.mouse.move(0, 0)
      await page.evaluate(() => document.fonts.ready)
      // O selo "N" do next dev (nextjs-portal) flutua sobre o rodapé e muda de
      // estado entre telas; não é parte do site (ausente em produção).
      await page.addStyleTag({ content: "nextjs-portal{display:none!important}" })
      const opcoes = { maxDiffPixelRatio: 0.001, animations: "disabled" as const }
      // O header marca a porta atual; na home (nenhuma porta ativa) e nas outras
      // o recorte compara só a marca e o lado direito, que não mudam por tela.
      await expect(page.locator("header").first().locator("a").first()).toHaveScreenshot(`marca-${info.project.name}.png`, opcoes)
      const rodape = page.locator("footer").last()
      if (await rodape.isVisible()) {
        // A altura de cada página põe o rodapé numa fração de pixel diferente
        // (ex.: 3755,97px na home e 8260,08px no /mundo), o que muda o
        // antisserrilhado do texto sem mudar o componente. Alinha o topo do
        // rodapé ao pixel inteiro antes do recorte e confere o HTML idêntico.
        const html = await rodape.evaluate((el) => {
          const frac = (el.getBoundingClientRect().top + window.scrollY) % 1
          if (frac) (el as HTMLElement).style.transform = `translateY(${-frac}px)`
          return el.outerHTML.replace(/ style="[^"]*"/, "")
        })
        const ref = path.join(__dirname, "../../../../ux/evidencias/IDV-08", `rodape-html-${info.project.name}.txt`)
        if (tela === "/") {
          fs.mkdirSync(path.dirname(ref), { recursive: true })
          fs.writeFileSync(ref, html)
        } else if (fs.existsSync(ref)) expect(html).toBe(fs.readFileSync(ref, "utf8"))
        await rodape.scrollIntoViewIfNeeded()
        // Recorte interno (1px de margem em cima e embaixo): a última linha de
        // pixels mistura o que vem depois do rodapé em cada página.
        const r = (await rodape.boundingBox())!
        const clip = { x: Math.round(r.x), y: Math.ceil(r.y) + 1, width: Math.floor(r.width), height: Math.floor(r.height) - 2 }
        await expect(page).toHaveScreenshot(`rodape-${info.project.name}.png`, { ...opcoes, clip })
      }
    })
  }
})

test.describe("IDV-08 fonte única de cor", () => {
  test("lib/social/cores.ts é gerado do @theme e está em dia", async () => {
    const { execFileSync } = await import("node:child_process")
    const saida = execFileSync(process.execPath, [path.join(process.cwd(), "scripts/gerar-cores.mjs"), "--check"], { encoding: "utf8" })
    expect(saida).toContain("em dia")
  })
})
