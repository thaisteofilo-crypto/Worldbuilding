import fs from "node:fs"
import path from "node:path"
import { expect, test } from "@playwright/test"

/*
 * SEG-03 · Nenhuma violação de CSP nas 6 rotas de leitura, com o áudio
 * acionado quando a página oferece o botão "Ouvir". Rodar contra `next start`
 * (E2E_BASE_URL) para medir a CSP de produção, sem 'unsafe-eval'.
 */

const ROTAS = ["/", "/mundo", "/contos/amara", "/livro/01", "/biblia/parte-01", "/personagens/amara"]
const SAIDA = path.join(__dirname, "..", "..", "..", "..", "ux", "evidencias", "SEG-03", "csp-violacoes.json")
const resultado: Record<string, { status: number; violacoes: string[]; ouviu: boolean; midia: string[]; unsafeEval: boolean }> = {}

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
      const midia: string[] = []
      page.on("request", (r) => {
        if (r.resourceType() === "media" || /\.(mp3|m4a|ogg|opus|wav|webm)(\?|$)/.test(r.url())) midia.push(new URL(r.url()).pathname)
      })
      test.setTimeout(240_000)
      const resp = await page.goto(rota, { waitUntil: "load", timeout: 180_000 })
      await page.waitForTimeout(2000)
      expect(resp?.status(), "rota existe").toBe(200)
      const csp = resp?.headers()["content-security-policy"] ?? ""
      expect(csp, "CSP presente").toContain("default-src 'self'")

      let ouviu = false
      const ouvir = page.getByRole("button", { name: /^ouvir/i }).filter({ visible: true }).first()
      if (await ouvir.isVisible().catch(() => false)) {
        await ouvir.click().catch(() => {})
        await page.waitForTimeout(2500)
        ouviu = await page.evaluate(() => [...document.querySelectorAll("audio, video")].some((m) => !(m as HTMLMediaElement).paused || (m as HTMLMediaElement).currentSrc !== ""))
      }
      const violacoes = await page.evaluate(() => (window as typeof window & { __csp?: string[] }).__csp ?? [])
      resultado[rota] = { status: resp?.status() ?? 0, violacoes, ouviu, midia, unsafeEval: csp.includes("unsafe-eval") }
      expect(violacoes).toEqual([])
    })
  }

  test.afterAll(() => {
    fs.mkdirSync(path.dirname(SAIDA), { recursive: true })
    // Cada worker grava só as suas rotas: junta com o que os outros já gravaram nesta execução.
    let anterior: Record<string, unknown> = {}
    try {
      const j = JSON.parse(fs.readFileSync(SAIDA, "utf8"))
      if (Date.now() - Date.parse(j.em) < 10 * 60_000) anterior = j.resultado ?? {}
    } catch {}
    fs.writeFileSync(SAIDA, JSON.stringify({ em: new Date().toISOString(), base: process.env.E2E_BASE_URL ?? "dev", resultado: { ...anterior, ...resultado } }, null, 2))
  })
})
