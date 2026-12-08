import { expect, test } from "@playwright/test"

import { countTaps } from "../_helpers/count-taps"
import { esperarSemViolacoes } from "../_helpers/axe"
import { excessoHorizontal } from "../_helpers/measure"

/*
 * R7 · /mundo em cards (ux/CRITERIOS-MUNDO-R7.md): as 13 regras como cards.
 * (As partes da Bíblia saíram para r8-carrosseis.spec.ts.) Antes: partes e
 * regras como cards (components/mundo/biblia-cards.tsx e regras-cards.tsx).
 * Cobre M7-PAR-01/02/04/05, M7-CBI-01..03, M7-CRE-01..03, M7-A11Y-01/02 e
 * M7-UI-01/03 no que dá para medir por teste.
 */

const REGRA = "#regras li[id^=regra-]"

// Dez/26 (pedido da autora): as 13 regras saíram do meio da /mundo e ficam só
// no card "Regras · Os Acordos" (Parte 6). Sem a seção #regras, este arquivo fica parado.
test.skip(true, "seção #regras removida da /mundo (dez/26)")

// R8: os testes das partes da Bíblia em cards (BibliaCards) foram para
// r8-carrosseis.spec.ts, com a /mundo em carrosséis iguais aos da home.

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
    // R8: a parte 06 tem 1 link na página (o card do trilho da Bíblia); as
    // regras (13 cards) e os cards dos carrosséis seguem sem sombra.
    await expect(page.locator('main a[href="/biblia/parte-06"]')).toHaveCount(1)
    const sombras = await page
      .locator("#regras [data-slot=card], #biblia li a, #bloco-personagens li a, #bloco-livro li a")
      .evaluateAll((cs) => cs.map((c) => getComputedStyle(c).boxShadow))
    expect(sombras.length).toBeGreaterThanOrEqual(13 + 12 + 9 + 13)
    expect(sombras.every((s) => s === "none")).toBe(true)
    expect(await excessoHorizontal(page)).toBe(0)
  })
})
