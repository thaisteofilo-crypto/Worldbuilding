import { expect, test, type Locator, type Page } from "@playwright/test"

/*
 * IDV-09 · traços do switch-lit que viraram ✗ no ciclo 1 (checklist-ciclo1.md).
 * Roda no projeto mobile (390×844) e no desktop (1440×900); cada teste pula
 * a largura que não é a dele.
 *   E2E_BASE_URL=http://localhost:3200 npx playwright test tests/e2e/grafismo/idv09-paridade.spec.ts --project=chromium-390
 */

const mobile = (page: Page) => (page.viewportSize()?.width ?? 0) < 992

/** Cor de fundo da bolinha (o <span> interno do CharacterDot). */
async function fundoDaBolinha(dot: Locator) {
  return dot.locator("span").first().evaluate((el) => getComputedStyle(el).backgroundColor)
}

async function corPapel(page: Page) {
  return page.evaluate(() => {
    const s = document.createElement("span")
    s.style.backgroundColor = "var(--color-paper)"
    document.body.append(s)
    const c = getComputedStyle(s).backgroundColor
    s.remove()
    return c
  })
}

test("leitura mobile: Sumário é retângulo com rótulo e bolinha da obra", async ({ page }) => {
  test.skip(!mobile(page), "só mobile")
  await page.goto("/contos/amara")
  await page.evaluate(() => window.scrollTo(0, 1200))
  const botao = page.locator('[data-slot="abrir-sumario"]:visible').first()
  await expect(botao).toBeVisible()
  await expect(botao).toHaveAccessibleName("Sumário")
  await expect(botao).toContainText("Sumário")
  const raio = await botao.evaluate((el) => parseFloat(getComputedStyle(el).borderTopLeftRadius))
  const caixa = await botao.boundingBox()
  expect(raio).toBeLessThanOrEqual(8) // retângulo (radius-sm), não pílula nem círculo
  expect(caixa!.width).toBeGreaterThan(caixa!.height * 1.5)
  expect(caixa!.height).toBeGreaterThanOrEqual(44)
  const dot = botao.locator('[data-slot="character-dot"]')
  await expect(dot).toHaveCount(1)
  expect(await fundoDaBolinha(dot)).not.toBe(await corPapel(page))
})

test("sumário mobile: a seção atual tem a bolinha cheia na cor da obra", async ({ page }) => {
  test.skip(!mobile(page), "só mobile")
  await page.goto("/contos/amara")
  await page.evaluate(() => window.scrollTo(0, 600))
  await page.locator('[data-slot="abrir-sumario"]:visible').first().click()
  const dialogo = page.getByRole("dialog", { name: /Sumário/ })
  await expect(dialogo).toBeVisible()
  const atual = dialogo.locator('[aria-current="location"]').first()
  await expect(atual).toBeVisible()
  const dot = atual.locator('[data-slot="character-dot"]')
  await expect(dot).toHaveCount(1)
  expect(await fundoDaBolinha(dot)).not.toBe(await corPapel(page))
})

test("menu mobile: bolinha na página atual", async ({ page }) => {
  test.skip(!mobile(page), "só mobile")
  await page.goto("/contos/amara")
  await page.getByRole("button", { name: /menu/i }).first().click()
  const nav = page.getByRole("dialog").getByRole("navigation", { name: "Menu" })
  const atual = nav.locator('[aria-current="page"]')
  await expect(atual).toHaveText("Contos")
  const bolinha = atual.locator("xpath=preceding-sibling::span[@aria-hidden='true']")
  await expect(bolinha).toBeVisible()
})

test("home: cada linha do índice tem bolinhas de cor", async ({ page }) => {
  await page.goto("/")
  const linhas = page.locator('section[aria-labelledby="comece-titulo"] ol > li')
  await expect(linhas).toHaveCount(4)
  for (const li of await linhas.all()) {
    const dots = li.locator('[data-slot="character-dot"]')
    expect(await dots.count()).toBeGreaterThanOrEqual(1)
    await expect(dots.first()).toBeVisible()
  }
})
