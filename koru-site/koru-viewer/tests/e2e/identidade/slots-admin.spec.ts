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
  // Valor novo a cada execução: o servidor de dev guarda o alt anterior na memória e,
  // sem mudança, o campo não salva (nem mostra "Descrição salva.").
  const ALT = `Faixa de luz dourada vinda do teto do Akwu (${Date.now() % 100000})`
  await campo.fill(ALT)
  await campo.press("Enter")
  await expect(page.getByText("Descrição salva.")).toBeVisible({ timeout: 60_000 })
  await page.reload({ timeout: 150_000 })
  await expect(page.locator("li[data-banner='slot-livro'] [data-slot='alt-slot']")).toHaveValue(ALT, { timeout: 60_000 })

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

/*
 * IDV-06 ponta a ponta sem banco: a imagem enviada no admin aparece no site.
 * Offline, a rota /api/admin/imagens guarda os bytes na memória do servidor
 * (lib/data/imagens-offline.ts) e getImagem() lê da mesma memória, fazendo o
 * papel do Storage. Prova: 3 toques no admin → /entrar mostra a imagem nova
 * no espaço `slot-entrar`, com o alt escrito pela autora, proporção fixa e
 * CLS 0. Depois tira a imagem (o site volta ao placeholder).
 * O que falta para a nota cheia (Storage real) está em ../ux/evidencias/IDV-06/BLOQUEIO.md.
 */
test("IDV-06 a troca no admin aparece no site (slot-entrar), com alt e CLS 0", async ({ page, request }, info) => {
  test.setTimeout(300_000)
  const ALT = "Luz dourada caindo do teto do Akwu"
  await page.goto("/admin/arquivo", { timeout: 150_000 })
  const cartao = page.locator("li[data-banner='slot-entrar']")
  const { toques } = await countTaps(page, async (t) => {
    await t.tocar(page.getByRole("link", { name: /Banners/ }).first())
    await expect(cartao).toBeVisible({ timeout: 150_000 })
    const escolha = page.waitForEvent("filechooser")
    await t.tocar(cartao.getByRole("button", { name: /(Trocar|Enviar) imagem/ }))
    ;(await escolha).setFiles({ name: "entrar.png", mimeType: "image/png", buffer: PNG })
  })
  await expect(page.getByText("Banner trocado.")).toBeVisible({ timeout: 60_000 })
  const campo = cartao.locator('[data-slot="alt-slot"]')
  await campo.fill(ALT)
  await campo.press("Enter")
  await expect(page.getByText("Descrição salva.")).toBeVisible({ timeout: 60_000 })

  try {
    await page.addInitScript(() => {
      const w = window as unknown as { __cls: number }
      w.__cls = 0
      new PerformanceObserver((l) => {
        for (const e of l.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) if (!e.hadRecentInput) w.__cls += e.value
      }).observe({ type: "layout-shift", buffered: true })
    })
    await page.goto("/entrar", { timeout: 150_000 })
    const slot = page.locator("[data-slot='ilustracao'][data-nome='entrar']")
    const img = slot.locator("img")
    await expect(img).toHaveAttribute("src", /^data:image\/png;base64,/, { timeout: 60_000 })
    await expect(img).toHaveAttribute("alt", ALT)
    await expect(slot).not.toHaveAttribute("data-vazio", "true")
    const proporcao = await slot.evaluate((el) => getComputedStyle(el).aspectRatio)
    await page.waitForTimeout(1500)
    const cls = await page.evaluate(() => (window as unknown as { __cls: number }).__cls)

    const dir = path.resolve(__dirname, "../../../../ux/evidencias/IDV-06")
    fs.mkdirSync(dir, { recursive: true })
    await slot.screenshot({ path: path.join(dir, `ciclo4-${info.project.name}_entrar-com-imagem.png`) })
    fs.writeFileSync(
      path.join(dir, `ciclo4-${info.project.name}_ponta-a-ponta.json`),
      JSON.stringify(
        { quando: new Date().toISOString(), modo: "KORU_OFFLINE=1 (memória do servidor no lugar do Storage)", toquesNoAdmin: toques + 1, tela: "/entrar", espaco: "slot-entrar", imagemNoSite: true, alt: ALT, proporcao, cls },
        null,
        2
      ) + "\n"
    )
    expect(toques + 1).toBeLessThanOrEqual(3)
    expect(cls).toBe(0)
  } finally {
    // Limpa: tira a imagem e o alt (a memória é do servidor de desenvolvimento, compartilhado).
    await request.delete("/api/admin/imagens", { data: { uso: "home", chave: "slot-entrar" } }).catch(() => undefined)
    await request.put("/api/admin/imagens", { data: { uso: "home", chave: "slot-entrar", alt: "" } }).catch(() => undefined)
  }
  await page.goto("/entrar", { timeout: 150_000 })
  await expect(page.locator("[data-slot='ilustracao'][data-nome='entrar']")).toHaveAttribute("data-vazio", "true")
})
