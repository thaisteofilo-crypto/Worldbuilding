import { readFileSync } from "node:fs"

import { expect, test } from "@playwright/test"

import { esperarSemViolacoes } from "../_helpers/axe"
import { countTaps } from "../_helpers/count-taps"
import { ehMobile } from "../_helpers/viewports"
import { dimensoes } from "./_png"

/*
 * SOC-02 · "Gerar post" em ≤ 2 toques, preenchido, com origem rastreada.
 * Roda na bancada /og/previa (só em desenvolvimento) até a P5 montar o
 * componente na página do documento do admin; o componente é o mesmo.
 */

test.describe.configure({ mode: "serial" })
test.use({ trace: "off" })

const PREVIA = "/og/previa?obra=contos/amara"

test("≤ 2 toques até a prévia dos 3 formatos, já preenchida, 0 campos obrigatórios", async ({ page }) => {
  await page.goto(PREVIA)
  const { toques, campos } = await countTaps(page, async (t) => {
    await t.tocar(page.getByRole("button", { name: "Gerar post" }))
  })
  const dialogo = page.getByRole("dialog", { name: "Gerar post" })
  await expect(dialogo).toBeVisible()
  const previas = dialogo.getByRole("img", { name: /Prévia do formato/ })
  await expect(previas).toHaveCount(3)
  for (const img of await previas.all()) {
    await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true)
  }
  expect(toques).toBeLessThanOrEqual(2)
  expect(campos).toBe(0)
  // frase vem do texto, sem campo obrigatório
  const frase = dialogo.getByLabel("Frase (opcional)")
  await expect(frase).not.toHaveValue("")
  await expect(dialogo.locator("[required], [aria-required=true]")).toHaveCount(0)
  await page.screenshot({ path: `test-results/social-previa-${ehMobile(page) ? 390 : 1440}.png` })
  await esperarSemViolacoes(page, { incluir: "[role=dialog]" })
})

test("1 toque por formato: baixa o PNG nas dimensões certas", async ({ page }, info) => {
  test.skip(info.project.name.startsWith("webkit"), "download por blob: medido no Chromium")
  await page.goto(PREVIA)
  await page.getByRole("button", { name: "Gerar post" }).click()
  const dialogo = page.getByRole("dialog", { name: "Gerar post" })
  await expect(dialogo.getByLabel("Frase (opcional)")).toBeEnabled()
  const esperado = { Feed: [1080, 1350], Story: [1080, 1920], Link: [1200, 630] } as const
  for (const [nome, [w, h]] of Object.entries(esperado)) {
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      dialogo.getByRole("button", { name: `Baixar ${nome}` }).click(),
    ])
    expect(download.suggestedFilename()).toMatch(/^koru-contos-amara-(feed|story|og)\.png$/)
    expect(dimensoes(readFileSync((await download.path())!))).toEqual({ largura: w, altura: h })
  }
})

test("1 toque para os três (computador)", async ({ page }, info) => {
  test.skip(!info.project.name.startsWith("chromium-1440"), "baixar os três: computador")
  await page.goto(PREVIA)
  await page.getByRole("button", { name: "Gerar post" }).click()
  const nomes: string[] = []
  page.on("download", (d) => nomes.push(d.suggestedFilename()))
  await page.getByRole("button", { name: "Baixar os três" }).click()
  await expect.poll(() => nomes.length, { timeout: 20_000 }).toBe(3)
  expect(nomes.sort()).toEqual(["koru-contos-amara-feed.png", "koru-contos-amara-og.png", "koru-contos-amara-story.png"])
})

test("copiar link: UTM completo + texto alternativo sugerido juntos", async ({ page, context }, info) => {
  test.skip(info.project.name.startsWith("webkit"), "leitura da área de transferência: Chromium")
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  await page.goto(PREVIA)
  await page.getByRole("button", { name: "Gerar post" }).click()
  await expect(page.getByLabel("Frase (opcional)")).toBeEnabled()
  await page.getByRole("button", { name: "Copiar link" }).click()
  await expect(page.getByText("Link e texto alternativo copiados.")).toBeVisible()
  const copiado = await page.evaluate(() => navigator.clipboard.readText())
  const [linha] = copiado.split("\n")
  const url = new URL(linha)
  expect(url.pathname).toBe("/contos/amara")
  expect(url.searchParams.get("utm_source")).toBe("instagram")
  expect(url.searchParams.get("utm_medium")).toBe("social")
  expect(url.searchParams.get("utm_campaign")).toBe("contos-amara")
  expect(url.searchParams.get("utm_content")).toBe("post")
  expect(copiado).toMatch(/Texto alternativo: Korú, conto de origem: “.+”, com Amara\./)
})

test("editar a frase atualiza as prévias", async ({ page }) => {
  await page.goto(PREVIA)
  await page.getByRole("button", { name: "Gerar post" }).click()
  const campo = page.getByLabel("Frase (opcional)")
  await expect(campo).toBeEnabled()
  await campo.fill("Uma frase nova.")
  await expect(page.getByRole("img", { name: "Prévia do formato Feed" })).toHaveAttribute(
    "src",
    /frase=Uma%20frase%20nova\./
  )
})
