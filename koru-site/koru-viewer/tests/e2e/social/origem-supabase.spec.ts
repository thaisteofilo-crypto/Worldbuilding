import { readFileSync } from "node:fs"

import { expect, test } from "@playwright/test"

import { ehMobile } from "../_helpers/viewports"

/*
 * SOC-02 · origem de ponta a ponta com Supabase REAL (não roda no offline).
 * Pré-requisitos: servidor sem KORU_OFFLINE (ex.: next start), E2E_SUPABASE=1
 * e uma conta admin descartável em E2E_ADMIN_EMAIL / E2E_ADMIN_SENHA
 * (criada pela service role e apagada no fim; ver memória site-gated-auth).
 *  1. Contexto limpo abre o link com UTM; /api/e responde 202 (gravou).
 *  2. painel_leitoras('hoje') é calculado na hora (o REFRESH das MVs de 7d e
 *     30d roda pelo pg_cron às :07); a origem aparece no RPC.
 *  3. A conta admin abre /admin/leitoras?periodo=hoje e vê a origem em
 *     "De onde vieram", a 390 e a 1440, com captura salva.
 */
test.skip(!process.env.E2E_SUPABASE, "precisa de Supabase real (E2E_SUPABASE=1)")
test.describe.configure({ mode: "serial" })
test.use({ trace: "off" })

const EVID = "../ux/evidencias/SOC-02"
const FONTE = `teste-${Date.now().toString(36)}`

function env(nome: string): string {
  if (process.env[nome]) return process.env[nome]!
  const linha = readFileSync(".env.local", "utf8")
    .split(/\r?\n/)
    .find((l) => l.startsWith(`${nome}=`))
  return (linha?.slice(nome.length + 1) ?? "").trim().replace(/^"|"$/g, "")
}

test("link UTM em contexto limpo grava a origem e ela chega a 'De onde vieram'", async ({ browser, page }, info) => {
  const limpo = await browser.newContext({ baseURL: info.project.use.baseURL, viewport: page.viewportSize() })
  const leitora = await limpo.newPage()
  const gravou = leitora.waitForResponse(
    (r) => r.url().endsWith("/api/e") && r.request().method() === "POST" && (r.request().postData() ?? "").includes("page_viewed"),
    { timeout: 30_000 }
  )
  await leitora.goto(`/contos/amara?utm_source=${FONTE}&utm_medium=social&utm_campaign=contos-amara`)
  expect((await gravou).status()).toBe(202)
  await limpo.close()

  const url = env("NEXT_PUBLIC_SUPABASE_URL")
  const chave = env("SUPABASE_SERVICE_ROLE_KEY")
  await expect
    .poll(
      async () => {
        const r = await fetch(`${url}/rest/v1/rpc/painel_leitoras`, {
          method: "POST",
          headers: { apikey: chave, Authorization: `Bearer ${chave}`, "Content-Type": "application/json" },
          body: JSON.stringify({ p_periodo: "hoje" }),
        })
        const j = (await r.json()) as { origens?: { origem: string }[] }
        return (j.origens ?? []).map((o) => o.origem)
      },
      { timeout: 30_000 }
    )
    .toContain(FONTE)

  const login = await page.request.post("/api/auth/user-login", {
    data: { email: process.env.E2E_ADMIN_EMAIL, password: process.env.E2E_ADMIN_SENHA },
  })
  expect(login.ok()).toBe(true)
  await page.goto("/admin/leitoras?periodo=hoje")
  const origens = page.getByRole("region", { name: "De onde vieram" }).or(page.locator("section[aria-labelledby=origens]"))
  await expect(origens.first()).toContainText(FONTE)
  await origens.first().scrollIntoViewIfNeeded()
  await page.screenshot({ path: `${EVID}/origem-real-${ehMobile(page) ? 390 : 1440}.png` })
})
