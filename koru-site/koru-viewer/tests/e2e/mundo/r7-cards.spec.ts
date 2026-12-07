import { expect, test } from "@playwright/test"

import { countTaps } from "../_helpers/count-taps"
import { esperarSemViolacoes } from "../_helpers/axe"
import { excessoHorizontal } from "../_helpers/measure"
import { DESCRICOES_BIBLIA } from "../../../lib/biblia-descricoes"

/*
 * R7 · /mundo em cards (ux/CRITERIOS-MUNDO-R7.md): partes da Bíblia e as 13
 * regras como cards (components/mundo/biblia-cards.tsx e regras-cards.tsx).
 * Cobre M7-PAR-01/02/04/05, M7-CBI-01..03, M7-CRE-01..03, M7-A11Y-01/02 e
 * M7-UI-01/03 no que dá para medir por teste.
 */

const CARD_PARTE = "[data-slot=biblia-cards] [data-slot=card]"
const REGRA = "#regras li[id^=regra-]"

test.describe("R7 · partes da Bíblia em cards", () => {
  test("PAR-01/CBI-03: Manifesto é o único 'Comece aqui', inteiro na 1ª tela, a 1 toque", async ({ page }) => {
    await page.goto("/mundo")
    const destaques = page.locator("[data-slot=biblia-cards] [data-destaque]")
    await expect(destaques).toHaveCount(1)
    await expect(destaques).toContainText("Comece aqui")
    await expect(destaques.getByRole("link")).toHaveAttribute("href", "/biblia/manifesto")
    const caixa = await destaques.boundingBox()
    expect(caixa).not.toBeNull()
    expect(caixa!.y + caixa!.height).toBeLessThanOrEqual(await page.evaluate(() => innerHeight))
    // PAR-04: o botão antigo saiu (1 destino, 1 caminho).
    await expect(page.getByRole("link", { name: /^Começar/ })).toHaveCount(0)
    const { toques } = await countTaps(page, async (t) => {
      await t.tocar(destaques.getByRole("link"))
    })
    await expect(page).toHaveURL(/\/biblia\/manifesto$/)
    expect(toques).toBe(1)
  })

  test("CBI-01/02: 1 link por card, título sem ponto, descrição da fonte única", async ({ page }) => {
    await page.goto("/mundo")
    const cards = page.locator(CARD_PARTE)
    const n = await cards.count()
    expect(n).toBeGreaterThan(0)
    for (let i = 0; i < n; i++) {
      const card = cards.nth(i)
      await expect(card.locator("a")).toHaveCount(1)
      await expect(card.locator("button, input, summary")).toHaveCount(0)
      const link = card.locator("h3 a")
      const titulo = ((await link.textContent()) ?? "").trim()
      expect(titulo).not.toMatch(/\.$/)
      expect(titulo.length).toBeLessThanOrEqual(60)
      const slug = ((await link.getAttribute("href")) ?? "").replace(/^\//, "")
      const descricao = DESCRICOES_BIBLIA[slug]
      expect(descricao, `descrição de ${slug}`).toBeTruthy()
      expect(descricao.length).toBeGreaterThanOrEqual(40)
      expect(descricao.length).toBeLessThanOrEqual(120)
      expect(descricao).toMatch(/\.$/)
      await expect(card.locator("[data-slot=card-description]")).toHaveText(descricao)
      // PAR-05: nada de metadado (minutos, palavras, "Parte NN de", %).
      expect((await card.textContent()) ?? "").not.toMatch(/\d+\s*(min|palavras|%)|Parte \d+ de/i)
    }
  })

  test("CBI-02: o card inteiro é a área de clique (4 cantos e centro)", async ({ page }) => {
    await page.goto("/mundo")
    const card = page.locator(CARD_PARTE).nth(1)
    const href = (await card.locator("a").getAttribute("href")) ?? ""
    const caixa = (await card.boundingBox())!
    const pontos = [
      [8, 8],
      [caixa.width - 8, 8],
      [8, caixa.height - 8],
      [caixa.width - 8, caixa.height - 8],
      [caixa.width / 2, caixa.height / 2],
    ]
    for (const [x, y] of pontos) {
      await page.locator(CARD_PARTE).nth(1).click({ position: { x, y } })
      await expect(page).toHaveURL(new RegExp(`${href}$`))
      await page.goBack()
      await expect(page).toHaveURL(/\/mundo$/)
    }
  })

  test("HIE-02/BUS-01: grupos rotulados, orientação 1 vez, busca antes dos grupos", async ({ page }) => {
    await page.goto("/mundo")
    const rotulos = await page.locator("[data-slot=biblia-cards] p[id^=grupo-]").allTextContents()
    expect(rotulos).toEqual(["Fundamentos", "O mundo e quem o habita", "Como se vive", "Para consultar"])
    const corpo = (await page.locator("[data-slot=leitura-corpo]").textContent()) ?? ""
    expect(corpo.match(/Depois do Manifesto, qualquer ordem/g)?.length).toBe(1)
    expect(corpo).not.toContain("Outras partes")
    // 1 campo de busca só, antes do 1º grupo.
    await expect(page.locator("#biblia [data-slot=busca-campo]")).toHaveCount(1)
    const antes = await page.evaluate(() => {
      const busca = document.querySelector("#biblia [data-slot=busca-campo]")!
      const grupos = document.querySelector("[data-slot=biblia-cards]")!
      return Boolean(busca.compareDocumentPosition(grupos) & Node.DOCUMENT_POSITION_FOLLOWING)
    })
    expect(antes).toBe(true)
  })
})

test.describe("R7 · as 13 regras em cards", () => {
  test("CRE-01/A11Y-02: 13 cards em lista ordenada, número e título à vista, detalhe fechado", async ({ page }) => {
    await page.goto("/mundo")
    await expect(page.locator("#regras ol[role=list] > li")).toHaveCount(13)
    const regras = page.locator(REGRA)
    for (let i = 0; i < 13; i++) {
      const nn = String(i + 1).padStart(2, "0")
      const li = regras.nth(i)
      await expect(li).toHaveAttribute("id", `regra-${nn}`)
      await expect(li.locator("[aria-hidden=true]").first()).toHaveText(nn)
      const h3 = li.locator("h3")
      await expect(h3).toBeVisible()
      // Leitor de tela: "Regra N, título".
      await expect(h3).toHaveAccessibleName(new RegExp(`^Regra ${i + 1}, \\S`))
      expect(((await h3.textContent()) ?? "").trim()).not.toMatch(/\.$/)
      expect(await li.locator("details").evaluate((d) => (d as HTMLDetailsElement).open)).toBe(false)
      const resumo = li.locator("h3 + p")
      if (await resumo.count()) {
        const t = ((await resumo.textContent()) ?? "").trim()
        expect(t.length).toBeLessThanOrEqual(140)
        expect(t).toMatch(/[.!?]$/)
      }
    }
  })

  test("CRE-02: detalhe abre com 1 toque e com o teclado, sem trocar de página", async ({ page }) => {
    await page.goto("/mundo")
    const url = page.url()
    const li = page.locator("#regra-03")
    const { toques } = await countTaps(page, async (t) => {
      await t.tocar(li.locator("summary"))
    })
    expect(toques).toBe(1)
    await expect(li.locator("dt").first()).toHaveText("Fundamento")
    await expect(li.locator("dd").first()).toBeVisible()
    expect(page.url()).toBe(url)
    // Teclado: Enter abre a regra 04.
    const summary = page.locator("#regra-04 summary")
    await summary.focus()
    await page.keyboard.press("Enter")
    expect(await page.locator("#regra-04 details").evaluate((d) => (d as HTMLDetailsElement).open)).toBe(true)
    await esperarSemViolacoes(page, { excluir: ["[data-slot=ilustracao]"] })
  })

  test("CRE-03: /mundo#regra-07 chega com o detalhe aberto e o topo abaixo do header", async ({ page }) => {
    await page.goto("/mundo#regra-07")
    const li = page.locator("#regra-07")
    await expect.poll(() => li.locator("details").evaluate((d) => (d as HTMLDetailsElement).open)).toBe(true)
    const topo = await li.evaluate((el) => el.getBoundingClientRect().top)
    const header = await page.evaluate(() => document.querySelector("header")?.getBoundingClientRect().bottom ?? 0)
    expect(topo).toBeGreaterThanOrEqual(header - 1)
  })

  test("PAR-04/UI-01: sem link repetido para a parte 06 e cards sem sombra", async ({ page }) => {
    await page.goto("/mundo")
    await expect(page.locator('[data-slot=leitura-corpo] a[href="/biblia/parte-06"]')).toHaveCount(1)
    const sombras = await page
      .locator("[data-slot=leitura-corpo] [data-slot=card]")
      .evaluateAll((cs) => cs.map((c) => getComputedStyle(c).boxShadow))
    expect(sombras.length).toBe(25)
    expect(sombras.every((s) => s === "none")).toBe(true)
    expect(await excessoHorizontal(page)).toBe(0)
  })
})
