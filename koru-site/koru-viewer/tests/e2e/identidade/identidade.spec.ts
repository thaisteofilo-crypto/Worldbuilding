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
