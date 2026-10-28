import fs from "node:fs"
import path from "node:path"
import { expect, test, type BrowserContext } from "@playwright/test"

import { ehMobile } from "../_helpers/viewports"
import { abrir, paragrafoNoTopo, rolarAte } from "./_comum"

/*
 * LEI-02 · retomada ENTRE APARELHOS, logada (reading_progress).
 * Só roda em build de produção com Supabase vivo e uma leitora de teste
 * descartável: E2E_LEITORA_EMAIL e E2E_LEITORA_SENHA (nunca commitadas).
 * Aparelho A lê Amara até p-40 e sai (pagehide grava no servidor);
 * aparelho B, contexto novo sem localStorage, abre a home logada:
 * 1 "Continuar" acima da dobra → 1 toque → p-40 (±1).
 */

const EMAIL = process.env.E2E_LEITORA_EMAIL
const SENHA = process.env.E2E_LEITORA_SENHA
const SAIDA = path.join(__dirname, "../../../../ux/evidencias/LEI-02")

async function entrar(contexto: BrowserContext) {
  const r = await contexto.request.post("/api/auth/user-login", { data: { email: EMAIL, password: SENHA } })
  expect(r.status()).toBe(200)
}

test("LEI-02 · logada: parou em p-40 no aparelho A, continua em p-40 no aparelho B", async ({ browser }, info) => {
  test.skip(!EMAIL || !SENHA, "precisa de E2E_LEITORA_EMAIL/SENHA e Supabase vivo")
  test.setTimeout(120_000)
  const opcoes = { baseURL: info.project.use.baseURL, viewport: info.project.use.viewport, isMobile: info.project.use.isMobile, hasTouch: info.project.use.hasTouch }

  const a = await browser.newContext(opcoes)
  await entrar(a)
  const pa = await a.newPage()
  await abrir(pa, "/contos/amara")
  await rolarAte(pa, 40)
  await pa.waitForTimeout(6500)
  // Sair da aba: pagehide/visibilitychange força a gravação no servidor.
  await pa.goto("/", { waitUntil: "domcontentloaded" })
  await pa.waitForTimeout(2500)
  await a.close()

  const b = await browser.newContext(opcoes)
  await entrar(b)
  const pb = await b.newPage()
  await pb.goto("/", { waitUntil: "domcontentloaded" })
  expect(await pb.evaluate(() => localStorage.getItem("koru:leitura:v1"))).toBeNull()
  const card = pb.locator('a[data-acao="continuar"]')
  await expect(card.first()).toHaveAttribute("href", /\/contos\/amara#p-(39|40|41)$/, { timeout: 15_000 })
  const quantos = await card.count()
  const bottom = await card.first().evaluate((el) => el.getBoundingClientRect().bottom)
  if (ehMobile(pb)) await card.first().tap()
  else await card.first().click()
  await expect(pb).toHaveURL(/\/contos\/amara#p-\d+$/)
  await pb.waitForTimeout(800)
  const topo = await paragrafoNoTopo(pb)
  const resultado = { projeto: info.project.name, data: new Date().toISOString(), continuar: quantos, bottom, paragrafoNoTopo: topo, desvio: Math.abs(topo - 40) }
  fs.mkdirSync(SAIDA, { recursive: true })
  fs.writeFileSync(path.join(SAIDA, `entre-aparelhos-${info.project.name}.json`), JSON.stringify(resultado, null, 2) + "\n")
  await b.close()

  expect(quantos).toBe(1)
  expect(bottom).toBeLessThanOrEqual(844)
  expect(resultado.desvio).toBeLessThanOrEqual(1)
})
