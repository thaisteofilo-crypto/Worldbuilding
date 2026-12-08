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
test("perguntas: /perguntas-ao-mundo redireciona para /conversar e o campo pinta cedo", async ({ page }) => {
  // Dez/26: a lista saiu do ar (redirect 307); só /conversar e /perguntas-ao-mundo/[id] respondem.
  const inicio = Date.now()
  await page.goto("/perguntas-ao-mundo", { waitUntil: "commit" })
  await expect(page.getByLabel("Sua pergunta sobre Korú")).toBeVisible({ timeout: 3000 })
  expect(new URL(page.url()).pathname).toBe("/conversar")
  expect(Date.now() - inicio).toBeLessThan(3000)
})
