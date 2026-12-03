// R6: mesma configuração do playwright.config.ts, com o Chrome instalado (o headless shell não está baixado nesta máquina).
import base from "../../playwright.config"
import { defineConfig } from "@playwright/test"

export default defineConfig({
  ...base,
  testDir: "../../tests",
  use: { ...base.use, channel: "chrome" },
  projects: (base.projects ?? []).map((p) => ({ ...p, use: { ...p.use, channel: "chrome" } })),
})
