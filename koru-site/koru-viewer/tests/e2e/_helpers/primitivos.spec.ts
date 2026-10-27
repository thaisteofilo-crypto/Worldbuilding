import { expect, test } from "@playwright/test"

import { alvosPequenos, estiloComputado, excessoHorizontal, textosForaDaEscala } from "./measure"
import { varrerAxe } from "./axe"

/*
 * Storybook mínimo da P0: fotografa a vitrine /dev/primitivos em cada
 * projeto (390 e 1440, Chromium e WebKit) e confere o núcleo da identidade.
 * Só roda contra `next dev` (a vitrine é 404 em produção).
 */

test.skip(Boolean(process.env.E2E_BASE_URL), "a vitrine só existe em desenvolvimento")

test("primitivos na identidade switch-lit", async ({ page }, info) => {
  await page.goto("/dev/primitivos")
  await expect(page.getByRole("heading", { name: "Primitivos" })).toBeVisible()

  const body = await estiloComputado(page.locator("body"), ["backgroundColor", "color"])
  expect(body.backgroundColor).toBe("rgb(249, 249, 247)")
  expect(body.color).toBe("rgb(0, 0, 0)")

  expect(await excessoHorizontal(page)).toBe(0)

  const { pequenos, italicos } = await textosForaDaEscala(page)
  expect(pequenos).toEqual([])
  expect(italicos).toEqual([])

  const botoes = await alvosPequenos(page)
  expect(botoes).toEqual([])

  const contraste = await varrerAxe(page, { regras: ["color-contrast", "label", "aria-dialog-name"] })
  expect(contraste.map((v) => v.id)).toEqual([])

  await page.screenshot({ path: `test-results/primitivos/${info.project.name}.png`, fullPage: true })
})

test("sheet: foco preso, Esc fecha e devolve o foco", async ({ page }) => {
  await page.goto("/dev/primitivos")
  const gatilho = page.getByRole("button", { name: "Abrir sumário" })
  await gatilho.focus()
  await page.keyboard.press("Enter")
  const dialogo = page.getByRole("dialog", { name: "Sumário" })
  await expect(dialogo).toBeVisible()
  expect(await dialogo.evaluate((d) => d.contains(document.activeElement))).toBe(true)
  for (let i = 0; i < 20; i++) await page.keyboard.press("Tab")
  expect(await dialogo.evaluate((d) => d.contains(document.activeElement))).toBe(true)
  await page.keyboard.press("Escape")
  await expect(dialogo).toBeHidden()
  await expect(gatilho).toBeFocused()
})
