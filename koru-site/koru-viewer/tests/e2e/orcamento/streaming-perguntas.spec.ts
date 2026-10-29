import { expect, test } from "@playwright/test"

/*
 * PERF-01 (frente desempenho, ciclo 3). Contra `next start`
 * (E2E_BASE_URL=http://localhost:3300), projeto chromium-390.
 *
 * /perguntas-ao-mundo lê o banco. O título e o campo "Pergunte ao mundo"
 * saem no 1º flush do HTML; só a lista fica em <Suspense> esperando o
 * banco. Com o banco lento ou fora do ar, a página não fica em branco
 * (antes, o loading.tsx ocupava a tela inteira até o fetch falhar).
 */
test("perguntas: título e campo pintam antes da lista", async ({ page }) => {
  const inicio = Date.now()
  await page.goto("/perguntas-ao-mundo", { waitUntil: "commit" })
  await expect(page.getByRole("heading", { level: 1, name: "Perguntas ao mundo" })).toBeVisible({ timeout: 3000 })
  await expect(page.getByRole("heading", { name: "Já perguntaram" })).toBeVisible({ timeout: 3000 })
  expect(Date.now() - inicio).toBeLessThan(3000)
})
