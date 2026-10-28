import { defineConfig, devices } from "@playwright/test"

/*
 * E2E do Korú (P0). Cada pacote escreve em tests/e2e/<pacote>/ usando os
 * helpers de tests/e2e/_helpers/. As auditorias transversais da P8 ficam em
 * tests/a11y/ e o orçamento de toques em tests/e2e/orcamento/.
 *
 * Projetos: Chromium e WebKit, cada um em 390×844 (mobile) e 1440×900 (desktop).
 * Servidor:
 * - padrão: `next dev` na porta 3100 com KORU_OFFLINE=1 (sem Supabase);
 * - E2E_BASE_URL=<url> usa um servidor já no ar (preview, `next start`) e
 *   não sobe nada — é assim que os critérios são medidos em produção.
 */

const PORTA = Number(process.env.E2E_PORT ?? 3100)
const baseURL = process.env.E2E_BASE_URL ?? `http://localhost:${PORTA}`

const mobile = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 }
const desktop = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }

export default defineConfig({
  testDir: "./tests",
  outputDir: "./test-results",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  // No CI, 1 worker: o orçamento (HEU-04) mede tempo e toques contra um só
  // servidor, e workers paralelos o deixavam instável. Local: E2E_WORKERS.
  workers: process.env.CI ? 1 : process.env.E2E_WORKERS ? Number(process.env.E2E_WORKERS) : undefined,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  use: {
    baseURL,
    locale: "pt-BR",
    timezoneId: "America/Sao_Paulo",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "chromium-390", use: { ...devices["Desktop Chrome"], ...mobile } },
    { name: "chromium-1440", use: { ...devices["Desktop Chrome"], ...desktop } },
    { name: "webkit-390", use: { ...devices["Desktop Safari"], ...mobile } },
    { name: "webkit-1440", use: { ...devices["Desktop Safari"], ...desktop } },
  ],
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        command: `npx next dev -p ${PORTA}`,
        url: baseURL,
        reuseExistingServer: !process.env.CI,
        timeout: 180_000,
        env: { KORU_OFFLINE: "1" },
      },
})
