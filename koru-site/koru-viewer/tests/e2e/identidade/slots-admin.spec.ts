import fs from "node:fs"
import path from "node:path"

import { expect, test } from "@playwright/test"

import { countTaps } from "../_helpers/count-taps"

/*
 * IDV-06 (admin): a autora troca a imagem de um espaço `slot-*` em ≤3 toques
 * a partir de Arquivo (cartão Banners → "Trocar/Enviar imagem" do espaço →
 * arquivo) e edita o alt do espaço no mesmo cartão. Offline (KORU_OFFLINE=1,
 * só em `next dev`): o admin abre sem sessão e grava só na memória, então
 * não precisa de usuário do Supabase.
 * Grava o resumo em ../ux/evidencias/IDV-06/<projeto>_admin-slot.json.
 * Rodar: E2E_BASE_URL=http://localhost:3200 npx playwright test slots-admin --project=chromium-390 --workers=1
 */

const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64"
)

test("IDV-06 troca do slot em ≤3 toques e alt editável", async ({ page }, info) => {
  test.setTimeout(240_000)
  await page.goto("/admin/arquivo", { timeout: 150_000 })
  const cartao = page.locator("li[data-banner='slot-livro']")
  const { toques } = await countTaps(page, async (t) => {
    await t.tocar(page.getByRole("link", { name: /Banners/ }).first())
    await expect(cartao).toBeVisible({ timeout: 150_000 })
    const escolha = page.waitForEvent("filechooser")
    await t.tocar(cartao.getByRole("button", { name: /(Trocar|Enviar) imagem/ }))
    // Escolher o arquivo no seletor do sistema conta como o 3º toque.
    ;(await escolha).setFiles({ name: "slot.png", mimeType: "image/png", buffer: PNG })
  })
  const total = toques + 1
  await expect(page.getByText("Banner trocado.")).toBeVisible({ timeout: 60_000 })

  const espacos = await page.locator('[data-slot="alt-slot"]').count()
  const campo = cartao.locator('[data-slot="alt-slot"]')
  await expect(campo).toBeVisible()
  await campo.fill("Faixa de luz dourada vinda do teto do Akwu")
  await campo.press("Enter")
  await expect(page.getByText("Descrição salva.")).toBeVisible({ timeout: 60_000 })
  await page.reload({ timeout: 150_000 })
  await expect(page.locator("li[data-banner='slot-livro'] [data-slot='alt-slot']")).toHaveValue("Faixa de luz dourada vinda do teto do Akwu", { timeout: 60_000 })

  const dir = path.resolve(__dirname, "../../../../ux/evidencias/IDV-06")
  fs.mkdirSync(dir, { recursive: true })
  await page.screenshot({ path: path.join(dir, `ciclo1-${info.project.name}_admin-banners.png`) })
  fs.writeFileSync(
    path.join(dir, `${info.project.name}_admin-slot.json`),
    JSON.stringify({ quando: new Date().toISOString(), tela: "/admin/arquivo → Banners", toques: total, espacosComAlt: espacos, altPersistido: true }, null, 2) + "\n"
  )
  expect(total).toBeLessThanOrEqual(3)
  expect(espacos).toBe(8)
})
