import { expect, test, type Page } from "@playwright/test"

import { countTaps } from "../_helpers/count-taps"
import { excessoHorizontal } from "../_helpers/measure"
import { ehMobile } from "../_helpers/viewports"

/*
 * R8 · /mundo em carrosséis iguais aos da home (ux/CRITERIOS-MUNDO-R8.md):
 * Partes da Bíblia → Personagens → Livro, depois as 13 regras. Substitui os
 * testes de BibliaCards de r7-cards.spec.ts. Cobre M8-PAR-01, M8-PAR-02,
 * M8-CAR-01 e M8-A11Y-02 no que dá para medir por teste. Rodada 2: M8-ENT-01
 * (1 rótulo de entrada), M8-CAR-06 (setas por página, fim a ≤ 3 cliques),
 * M8-PAR-04 (0 áudio, 0 dígito no nome) e M8-BUS-01 (busca única e fluxo).
 */

const TRILHOS = { biblia: "#biblia", personagens: "#bloco-personagens", livro: "#bloco-livro" }

function trilho(page: Page, nome: keyof typeof TRILHOS) {
  return page.locator(TRILHOS[nome]).first().locator("ul").first()
}

async function hrefs(page: Page, nome: keyof typeof TRILHOS) {
  return page.locator(TRILHOS[nome]).locator("ul li a").evaluateAll((as) => as.map((a) => a.getAttribute("href") ?? ""))
}

test.describe("R8 · carrosséis da /mundo", () => {
  test("PAR-01: o 1º card da Bíblia é a 1ª parte, à vista sem rolar, a 1 toque", async ({ page }) => {
    await page.goto("/mundo")
    const primeiro = trilho(page, "biblia").locator("li a").first()
    await expect(primeiro).toHaveAttribute("href", "/biblia/manifesto")
    await expect(primeiro).toContainText(/Comece aqui/i)
    // Exatamente 1 rótulo de entrada na página.
    await expect(page.locator("main li p", { hasText: /^Comece aqui$/i })).toHaveCount(1)
    // M8-ENT-01: o rótulo acima do h1 não repete a entrada.
    await expect(page.getByText(/Comece por aqui/i)).toHaveCount(0)
    const alto = await page.evaluate(() => innerHeight)
    if (ehMobile(page)) {
      const img = await primeiro.locator(".aspect-square").boundingBox()
      expect(img!.y).toBeLessThanOrEqual(0.75 * alto)
    } else {
      const caixa = await primeiro.boundingBox()
      expect(caixa!.y + caixa!.height).toBeLessThanOrEqual(alto)
    }
    const { toques } = await countTaps(page, async (t) => {
      await t.tocar(primeiro)
    })
    // M8-BP-02: sob carga o `next dev` compila o destino na 1ª visita; a navegação tem folga.
    await expect(page).toHaveURL(/\/biblia\/manifesto$/, { timeout: 30_000 })
    expect(toques).toBe(1)
  })

  test("PAR-02: Livro começa no capítulo 01 e termina no epílogo; um card por obra", async ({ page }) => {
    // M8-BP-02: os 34 destinos são conferidos em paralelo (status 200), sem navegar card a card.
    test.setTimeout(120_000)
    await page.goto("/mundo")
    const livro = await hrefs(page, "livro")
    expect(livro[0]).toBe("/livro/01")
    expect(livro.at(-1)).toBe("/livro/epilogo")
    const todos = [...(await hrefs(page, "biblia")), ...(await hrefs(page, "personagens")), ...livro]
    expect(new Set(todos).size).toBe(todos.length)
    // Cada card leva direto ao destino final, respondendo 200.
    for (const href of todos) expect(href).toMatch(/^\/(biblia|personagens|livro)\/[\w-]+$/)
    const status = await Promise.all(todos.map(async (href) => [href, (await page.request.get(href, { maxRedirects: 0 })).status()] as const))
    for (const [href, s] of status) expect(s, href).toBe(200)
  })

  test("PAR-02: capítulo 01 e um personagem a 1 toque, sem página intermediária", async ({ page }) => {
    await page.goto("/mundo")
    const { toques } = await countTaps(page, async (t) => {
      await t.tocar(trilho(page, "livro").locator("li a").first())
    })
    await expect(page).toHaveURL(/\/livro\/01$/, { timeout: 30_000 })
    expect(toques).toBe(1)

    await page.goto("/mundo", { waitUntil: "networkidle" })
    const p = trilho(page, "personagens").locator("li a").first()
    const destino = await p.getAttribute("href")
    await p.click()
    await expect(page).toHaveURL(new RegExp(`${destino}$`), { timeout: 30_000 })
  })

  test("CAR-06: cada clique na seta avança uma página; o fim de cada trilho a ≤ 3 cliques", async ({ page }) => {
    test.skip(ehMobile(page), "M8-CAR-06 mede o alcance por seta em 1440; em 390 vale o snap e o End")
    await page.goto("/mundo", { waitUntil: "networkidle" })
    for (const nome of ["biblia", "personagens", "livro"] as const) {
      const bloco = page.locator(TRILHOS[nome]).first()
      const ul = trilho(page, nome)
      const proxima = bloco.locator("button", { hasText: "Próximos" })
      if (!(await proxima.isVisible())) continue // o trilho não rola nesta largura
      // Cards inteiros à vista antes do clique: a 1ª página.
      const visiveis = () =>
        ul.evaluate((el) => {
          const r = el.getBoundingClientRect()
          return Array.from(el.children).filter((li) => {
            const c = li.getBoundingClientRect()
            return c.left >= r.left - 1 && c.right <= r.right + 1
          }).length
        })
      const porPagina = await visiveis()
      let cliques = 0
      while (await proxima.isEnabled()) {
        const antes = await ul.evaluate((el) => el.scrollLeft)
        await proxima.click()
        cliques++
        await expect.poll(() => ul.evaluate((el) => el.scrollLeft)).toBeGreaterThan(antes)
        // Espera a rolagem suave e o snap terminarem antes do próximo clique.
        await ul.evaluate(
          (el) =>
            new Promise<void>((pronto) => {
              let ultimo = -1
              const t = setInterval(() => {
                if (el.scrollLeft === ultimo) {
                  clearInterval(t)
                  pronto()
                }
                ultimo = el.scrollLeft
              }, 200)
            }),
        )
        if (cliques > 10) break
      }
      const total = await ul.locator(":scope > li").count()
      expect(cliques, nome).toBeLessThanOrEqual(Math.max(1, Math.ceil((total - porPagina) / Math.max(1, porPagina))))
      expect(cliques, nome).toBeLessThanOrEqual(3)
      // O último card fica inteiro à vista no fim.
      const ultimoDentro = await ul.evaluate((el) => {
        const r = el.getBoundingClientRect()
        const c = el.lastElementChild!.getBoundingClientRect()
        return c.right <= r.right + 1
      })
      expect(ultimoDentro, nome).toBe(true)
    }
  })

  test("PAR-04: 0 controle de áudio na /mundo e 0 dígito no nome dos cards", async ({ page }) => {
    await page.goto("/mundo")
    await expect(page.locator('[data-slot="controles-leitura"]')).toBeVisible()
    await expect(page.locator("main").getByRole("button", { name: /ouvir|áudio|play|pausar/i })).toHaveCount(0)
    await expect(page.locator("main audio")).toHaveCount(0)
    const nomes = await page.locator("#biblia ul li h3, #bloco-personagens ul li h3, #bloco-livro ul li h3").allTextContents()
    expect(nomes.length).toBeGreaterThan(0)
    expect(nomes.filter((n) => /\d/.test(n))).toEqual([])
  })

  test("BUS-01: 1 campo de busca, antes do trilho da Bíblia; digitar, ver e abrir em 1 toque", async ({ page }) => {
    test.setTimeout(120_000)
    await page.goto("/mundo")
    const campos = page.locator("main").getByRole("combobox")
    await expect(campos).toHaveCount(1)
    // Posição no DOM: a busca vem antes do ul do trilho da Bíblia.
    const antes = await page.evaluate(() => {
      const busca = document.querySelector("main [role=combobox]")!
      const ul = document.querySelector("#biblia ul")!
      return Boolean(busca.compareDocumentPosition(ul) & Node.DOCUMENT_POSITION_FOLLOWING)
    })
    expect(antes).toBe(true)
    await campos.first().click()
    await campos.first().fill("amara")
    const opcao = page.getByRole("option", { name: /Amara/ }).first()
    await expect(opcao).toBeVisible({ timeout: 30_000 })
    const { toques } = await countTaps(page, async (t) => {
      await t.tocar(opcao)
    })
    expect(toques).toBe(1)
    await expect(page).not.toHaveURL(/\/mundo$/, { timeout: 60_000 })
  })

  test("CAR-01: o 1º card de cada trilho tem a geometria do card da home", async ({ page }) => {
    const medir = (sel: string) =>
      page.locator(sel).first().evaluate((li) => {
        const img = li.querySelector(".aspect-square")!.getBoundingClientRect()
        const h3 = li.querySelector("h3")!
        const p = li.querySelector("p")!
        const r3 = h3.getBoundingClientRect()
        const rp = p.getBoundingClientRect()
        const e3 = getComputedStyle(h3)
        const ep = getComputedStyle(p)
        return {
          w: Math.round(li.getBoundingClientRect().width),
          razao: +(img.width / img.height).toFixed(2),
          imgH3: Math.round(r3.top - img.bottom),
          h3P: Math.round(rp.top - r3.bottom),
          h3: [e3.fontFamily, e3.fontSize, e3.lineHeight].join("|"),
          p: [ep.fontFamily, ep.fontSize, ep.fontWeight, ep.textTransform, ep.letterSpacing].join("|"),
        }
      })
    await page.goto("/")
    const home = await medir("#personagens ul li")
    await page.goto("/mundo")
    for (const nome of ["biblia", "personagens", "livro"] as const) {
      const card = await medir(`${TRILHOS[nome]} ul li`)
      expect(Math.abs(card.w - home.w), nome).toBeLessThanOrEqual(1)
      expect(card.razao, nome).toBe(1)
      expect(card.imgH3, nome).toBe(home.imgH3)
      expect(card.h3P, nome).toBe(home.h3P)
      expect(card.h3, nome).toBe(home.h3)
      expect(card.p, nome).toBe(home.p)
    }
    expect(await excessoHorizontal(page)).toBe(0)
  })

  test("A11Y-02: cada trilho é 1 parada de Tab; ← → Home End movem e o card fica à vista", async ({ page }) => {
    test.skip(ehMobile(page), "teclado: só no desktop")
    await page.goto("/mundo")
    for (const nome of ["biblia", "personagens", "livro"] as const) {
      const links = trilho(page, nome).locator("li a")
      const zeros = await links.evaluateAll((as) => as.filter((a) => (a as HTMLElement).tabIndex === 0).length)
      expect(zeros, nome).toBe(1)
      await links.first().focus()
      const dentro = async () =>
        page.evaluate(() => {
          const r = document.activeElement!.getBoundingClientRect()
          return r.left >= 0 && r.right <= innerWidth
        })
      await page.keyboard.press("ArrowRight")
      await expect(links.nth(1)).toBeFocused()
      await expect.poll(dentro).toBe(true)
      await page.keyboard.press("End")
      await expect(links.last()).toBeFocused()
      await expect.poll(dentro).toBe(true)
      await page.keyboard.press("Home")
      await expect(links.first()).toBeFocused()
      await expect.poll(dentro).toBe(true)
    }
  })
})
