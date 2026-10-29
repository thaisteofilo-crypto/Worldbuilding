import fs from "node:fs"
import path from "node:path"
import { test, expect } from "@playwright/test"

import { esperarSemViolacoes } from "../_helpers/axe"

/*
 * HEU-02 · estado vazio de /mundo (nada publicado), com mock.
 * O mock é KORU_MOCK_MUNDO_VAZIO=1 (só fora de produção, ver
 * app/(viewer)/mundo/page.tsx): a página trata como não publicadas as
 * regras, os personagens e a Bíblia. Precisa de um servidor próprio:
 *
 *   NEXT_DIST_DIR=.next/mundo KORU_OFFLINE=1 KORU_MOCK_MUNDO_VAZIO=1 npx next dev -p 3471
 *   HEU02_VAZIO=1 E2E_BASE_URL=http://localhost:3471 npx playwright test tests/e2e/mundo/heu02-vazio.spec.ts
 *
 * Sem HEU02_VAZIO=1 o teste é pulado (o servidor padrão não tem o mock).
 */

const SAIDA = path.join(process.cwd(), "..", "ux", "evidencias", "HEU-02")

test.skip(process.env.HEU02_VAZIO !== "1", "precisa de servidor com KORU_MOCK_MUNDO_VAZIO=1")

test("HEU-02 · /mundo vazio: traço, 1 frase, 1 ação, sem tela em branco", async ({ page }, info) => {
  const resp = await page.goto("/mundo")
  expect(resp?.status()).toBe(200)

  const vazio = page.locator("[data-slot=estado-vazio]")
  await expect(vazio).toBeVisible()
  await expect(page.getByRole("heading", { level: 1, name: "Mundo" })).toBeVisible()

  // Ilustração em traço, uma frase e no máximo uma ação.
  expect(await vazio.locator("p").count()).toBe(1)
  await expect(vazio.locator("p")).toHaveText("O mundo ainda está sendo escrito. Comece pelo Livro.")
  const acoes = vazio.locator("a, button")
  expect(await acoes.count()).toBe(1)
  await expect(acoes.first()).toHaveAttribute("href", "/livro/01")
  expect(await vazio.locator("svg, img").count()).toBeGreaterThanOrEqual(1)

  // Nada do conteúdo cheio vaza para o vazio (lista "Por onde começar", fim com 3 links).
  await expect(page.getByText("Por onde começar")).toHaveCount(0)
  await expect(page.locator("[data-slot=fim-de-texto]")).toHaveCount(0)

  // 0 spinners genéricos; texto alinhado à esquerda.
  expect(await page.locator("[role=progressbar], .animate-spin").count()).toBe(0)
  const alinhamento = await vazio.locator("p").evaluate((p) => getComputedStyle(p).textAlign)
  expect(["left", "start"]).toContain(alinhamento)

  await esperarSemViolacoes(page, { incluir: "main" })

  // O grafismo do slot é <img loading="lazy">: espera carregar antes da captura.
  const img = vazio.locator("img").first()
  if (await img.count()) {
    await img.scrollIntoViewIfNeeded()
    await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true)
  }
  await page.evaluate(() => scrollTo(0, 0))

  fs.mkdirSync(SAIDA, { recursive: true })
  await page.screenshot({ path: path.join(SAIDA, `mundo-vazio-${info.project.name}.png`), fullPage: true })
})
