import { expect, test } from "@playwright/test"

/*
 * SEG-03: cabeçalhos de segurança e 0 violações de CSP nas rotas do leitor.
 * Com E2E_BASE_URL apontando para um preview (produção), confere também
 * HSTS e a ausência de 'unsafe-eval'.
 */

const ROTAS = ["/", "/contos/amara", "/livro/01", "/biblia/parte-01", "/personagens/amara", "/galeria"]

test("cabeçalhos de segurança", async ({ request }) => {
  const r = await request.get("/contos/amara")
  const h = r.headers()
  const csp = h["content-security-policy"] ?? ""
  expect(csp).toContain("media-src 'self' blob:")
  expect(csp).toContain("worker-src 'self'")
  expect(csp).toContain("frame-ancestors 'none'")
  expect(csp).toContain("report-to csp")
  expect(h["x-content-type-options"]).toBe("nosniff")
  expect(h["referrer-policy"]).toBe("strict-origin-when-cross-origin")
  expect(h["permissions-policy"]).toContain("camera=()")
  if (process.env.E2E_BASE_URL?.startsWith("https://")) {
    expect(h["strict-transport-security"]).toContain("max-age=")
    expect(csp).not.toContain("unsafe-eval")
  }
})

for (const rota of ROTAS) {
  test(`0 violações de CSP em ${rota}`, async ({ page }) => {
    const violacoes: string[] = []
    page.on("console", (m) => {
      if (/Content Security Policy|Refused to/i.test(m.text())) violacoes.push(m.text())
    })
    await page.addInitScript(() => {
      document.addEventListener("securitypolicyviolation", (e) => {
        ;(window as unknown as { __csp: string[] }).__csp ??= []
        ;(window as unknown as { __csp: string[] }).__csp.push(`${e.violatedDirective} ${e.blockedURI}`)
      })
    })
    await page.goto(rota)
    await page.waitForLoadState("networkidle")
    // Áudio tocando, quando a página tiver player (P2). Sem fonte carregada a
    // promessa de play() pode nunca resolver: dispara sem esperar.
    await page.evaluate(() => {
      void document.querySelector("audio")?.play().catch(() => {})
    })
    await page.waitForTimeout(500)
    const doNavegador = await page.evaluate(() => (window as unknown as { __csp?: string[] }).__csp ?? [])
    expect([...violacoes, ...doNavegador]).toEqual([])
  })
}

test("rotas legadas de segurança não existem mais", async ({ request }) => {
  expect((await request.get("/api/debug/github-status")).status()).toBe(404)
  expect((await request.post("/api/auth/site-login", { data: {} })).status()).toBe(404)
  expect((await request.post("/api/auth/login", { data: { password: "x" } })).status()).toBe(404)
})
