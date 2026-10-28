import fs from "node:fs"
import path from "node:path"

import { expect, test } from "@playwright/test"

import { countTaps } from "../_helpers/count-taps"

/*
 * IDV-06 (admin): a autora troca a imagem de um espaço `slot-*` em ≤3 toques
 * a partir de Arquivo · Imagens (aba Home → espaço → arquivo) e edita o alt
 * do espaço no mesmo cartão. Offline (KORU_OFFLINE=1): grava só na memória.
 * Grava o resumo em ../ux/evidencias/IDV-06/admin-slot.json.
 */

const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64"
)

test("IDV-06 troca do slot em ≤3 toques e alt editável", async ({ page }, info) => {
  test.setTimeout(120_000)
  await page.goto("/admin/arquivo/imagens", { timeout: 90_000 })
  const { toques } = await countTaps(page, async (t) => {
    await t.tocar(page.getByRole("link", { name: "Home do site" }).first())
    await expect(page.locator('label[for="img-home-slot-livro"]')).toBeVisible({ timeout: 90_000 })
    const escolha = page.waitForEvent("filechooser")
    await t.tocar(page.locator('label[for="img-home-slot-livro"]'))
    // Escolher o arquivo no seletor do sistema conta como o 3º toque.
    ;(await escolha).setFiles({ name: "slot.png", mimeType: "image/png", buffer: PNG })
  })
  const total = toques + 1
  await expect(page.getByText("Imagem trocada.")).toBeVisible({ timeout: 30_000 })

  const campo = page.locator('[data-slot="alt-slot"]').first()
  await expect(campo).toBeVisible()
  const espacos = await page.locator('[data-slot="alt-slot"]').count()
  await campo.fill("Faixa de luz dourada vinda do teto do Akwu")
  await campo.press("Enter")
  await expect(page.getByText("Descrição salva.")).toBeVisible({ timeout: 30_000 })
  await page.reload()
  await expect(page.locator('[data-slot="alt-slot"]').first()).toHaveValue("Faixa de luz dourada vinda do teto do Akwu")

  const dir = path.resolve(__dirname, "../../../../ux/evidencias/IDV-06")
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(
    path.join(dir, `${info.project.name}_admin-slot.json`),
    JSON.stringify({ toques: total, espacosComAlt: espacos, altPersistido: true }, null, 2)
  )
  expect(total).toBeLessThanOrEqual(3)
  expect(espacos).toBe(8)
})
