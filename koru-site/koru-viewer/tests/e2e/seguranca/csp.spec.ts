import fs from "node:fs"
import path from "node:path"
import { expect, test } from "@playwright/test"

/*
 * SEG-03 · Nenhuma violação de CSP nas 6 rotas de leitura, com o áudio
 * acionado quando a página oferece o botão "Ouvir". Rodar contra `next start`
 * (E2E_BASE_URL) para medir a CSP de produção, sem 'unsafe-eval'.
 */

const ROTAS = ["/", "/mundo", "/contos/amara", "/biblia", "/livro", "/livro/capitulo-01"]
const SAIDA = path.join(__dirname, "..", "..", "..", "..", "ux", "evidencias", "SEG-03", "csp-violacoes.json")
const resultado: Record<string, { status: number; violacoes: string[]; ouviu: boolean; unsafeEval: boolean }> = {}

test.describe("SEG-03 CSP", () => {
  for (const rota of ROTAS) {
    test(`sem violação de CSP em ${rota}`, async ({ page }) => {
      await page.addInitScript(() => {
        const w = window as typeof window & { __csp?: string[] }
        w.__csp = []
        document.addEventListener("securitypolicyviolation", (e) => {
          w.__csp!.push(`${e.violatedDirective} ${e.blockedURI}`)
        })
      })
      const resp = await page.goto(rota, { waitUntil: "networkidle" })
      const csp = resp?.headers()["content-security-policy"] ?? ""
      expect(csp, "CSP presente").toContain("default-src 'self'")

      let ouviu = false
      const ouvir = page.getByRole("button", { name: /ouvir/i }).first()
      if (await ouvir.isVisible().catch(() => false)) {
        await ouvir.click().catch(() => {})
        await page.waitForTimeout(1500)
        ouviu = true
      }
      const violacoes = await page.evaluate(() => (window as typeof window & { __csp?: string[] }).__csp ?? [])
      resultado[rota] = { status: resp?.status() ?? 0, violacoes, ouviu, unsafeEval: csp.includes("unsafe-eval") }
      expect(violacoes).toEqual([])
    })
  }

  test.afterAll(() => {
    fs.mkdirSync(path.dirname(SAIDA), { recursive: true })
    fs.writeFileSync(SAIDA, JSON.stringify({ em: new Date().toISOString(), base: process.env.E2E_BASE_URL ?? "dev", resultado }, null, 2))
  })
})
