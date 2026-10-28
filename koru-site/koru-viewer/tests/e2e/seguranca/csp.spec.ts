import fs from "node:fs"
import path from "node:path"
import { expect, test } from "@playwright/test"

/*
 * SEG-03 · Nenhuma violação de CSP nas 6 rotas de leitura, com o áudio
 * acionado quando a página oferece o botão "Ouvir". Rodar contra `next start`
 * (E2E_BASE_URL) para medir a CSP de produção, sem 'unsafe-eval'.
 */

// As 6 rotas do critério + /mundo. /galeria foi removida pela autora: deve responder 404, ainda com CSP.
const ROTAS = ["/", "/mundo", "/contos/amara", "/livro/capitulo-01", "/biblia/parte-01", "/personagens/amara", "/galeria"]
const ESPERA_404 = new Set(["/galeria"])
const PRODUCAO = process.env.SEG_PROD === "1"
const SAIDA = path.join(__dirname, "..", "..", "..", "..", "ux", "evidencias", "SEG-03", "csp-violacoes.json")
const resultado: Record<string, { status: number; final: string; violacoes: string[]; ouviu: boolean; via: string; midia: string[]; unsafeEval: boolean }> = {}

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
      expect(resp?.status(), "status da rota").toBe(ESPERA_404.has(rota) ? 404 : 200)
      const csp = resp?.headers()["content-security-policy"] ?? ""
      expect(csp, "CSP presente").toContain("default-src 'self'")
      if (PRODUCAO) expect(csp, "sem unsafe-eval em produção").not.toContain("unsafe-eval")

      let ouviu = false
      const ouvir = page.getByRole("button", { name: /^ouvir/i }).filter({ visible: true }).first()
      if (await ouvir.isVisible().catch(() => false)) {
        await ouvir.click().catch(() => {})
        await page.waitForTimeout(2500)
        ouviu = await page.evaluate(() => [...document.querySelectorAll("audio, video")].some((m) => !(m as HTMLMediaElement).paused || (m as HTMLMediaElement).currentSrc !== ""))
      }
      // Em produção sem faixa publicada (Supabase novo ainda sem narração) não há
      // botão "Ouvir": toca um áudio blob: gerado na página e aponta um <audio>
      // para o host Supabase da CSP, exercitando media-src do mesmo jeito que o player.
      let via = ouviu ? "botao-ouvir" : "nenhum"
      if (!ouviu && PRODUCAO) {
        const host = (csp.match(/media-src[^;]*?(https:\/\/[^\s;]+supabase\.co)/) ?? [])[1] ?? ""
        ouviu = await page.evaluate(async (h) => {
          const sr = 8000, n = sr / 2, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf)
          const w = (o: number, t: string) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)))
          w(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); w(8, "WAVEfmt "); v.setUint32(16, 16, true)
          v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true)
          v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, n * 2, true)
          for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.sin((i / sr) * 2 * Math.PI * 440) * 3000, true)
          const a = new Audio(URL.createObjectURL(new Blob([buf], { type: "audio/wav" })))
          a.muted = true
          document.body.appendChild(a)
          const tocou = await a.play().then(() => true, () => false)
          if (h) { const b = document.createElement("audio"); b.preload = "metadata"; b.src = `${h}/storage/v1/object/sign/audio/teste.mp3`; document.body.appendChild(b) }
          await new Promise((r) => setTimeout(r, 1500))
          return tocou && (a.ended || a.currentTime > 0)
        }, host)
        via = host ? "blob+host-supabase" : "blob"
      }
      const violacoes = await page.evaluate(() => (window as typeof window & { __csp?: string[] }).__csp ?? [])
      resultado[rota] = { status: resp?.status() ?? 0, final: new URL(page.url()).pathname, violacoes, ouviu, via, midia, unsafeEval: csp.includes("unsafe-eval") }
      expect(violacoes).toEqual([])
      if (PRODUCAO) expect(ouviu, "áudio tocou sem bloqueio de CSP").toBe(true)
    })
  }

  test.afterAll(() => {
    fs.mkdirSync(path.dirname(SAIDA), { recursive: true })
    // Cada worker grava só as suas rotas: junta com o que os outros já gravaram nesta execução.
    let anterior: Record<string, unknown> = {}
    try {
      const j = JSON.parse(fs.readFileSync(SAIDA, "utf8"))
      if (j.base === (process.env.E2E_BASE_URL ?? "dev") && Date.now() - Date.parse(j.em) < 10 * 60_000) anterior = j.resultado ?? {}
    } catch {}
    fs.writeFileSync(SAIDA, JSON.stringify({ em: new Date().toISOString(), base: process.env.E2E_BASE_URL ?? "dev", producao: PRODUCAO, resultado: { ...anterior, ...resultado } }, null, 2))
  })
})
