import fs from "node:fs"
import path from "node:path"
import { test, expect } from "@playwright/test"

import { esperarSemViolacoes } from "../_helpers/axe"

/*
 * HEU-02 · modo de manutenção servindo 3 rotas de leitora.
 * O redirecionamento mora em proxy.ts e só vale fora do KORU_OFFLINE, então
 * precisa de um servidor próprio, sem KORU_OFFLINE e com KORU_MANUTENCAO=1:
 *
 *   NEXT_DIST_DIR=.next/mundo KORU_OFFLINE= KORU_MANUTENCAO=1 npx next dev -p 3471
 *   HEU02_MANUTENCAO=1 E2E_BASE_URL=http://localhost:3471 npx playwright test tests/e2e/mundo/heu02-manutencao.spec.ts
 *
 * Sem HEU02_MANUTENCAO=1 o teste é pulado.
 *
 * Os textos (livro, contos, bíblia, personagens) vêm do cache e continuam
 * abertos: /contos/amara não redireciona e o primeiro link da lista abre o
 * capítulo. Banco fora: o mesmo spec roda contra um servidor com
 * NEXT_PUBLIC_SUPABASE_URL apontando para um host morto e sem
 * KORU_MANUTENCAO (HEU02_MANUTENCAO=1 também liga estes testes).
 */

const SAIDA = path.join(process.cwd(), "..", "ux", "evidencias", "HEU-02")
const ROTAS = [
  { rota: "/", nome: "home" },
  { rota: "/mundo", nome: "mundo" },
] as const
const TEXTOS_EM_CACHE = ["/contos/amara", "/livro/01"] as const

test.skip(process.env.HEU02_MANUTENCAO !== "1", "precisa de servidor com KORU_MANUTENCAO=1")

for (const { rota, nome } of ROTAS) {
  test(`HEU-02 · manutenção ligada: ${rota} cai em /manutencao legível`, async ({ page }, info) => {
    const resp = await page.goto(rota)
    expect(resp?.status()).toBe(200)
    await expect(page).toHaveURL(/\/manutencao$/)

    // Legível: título, a lista de textos que continuam abertos, nada em branco.
    const h1 = page.getByRole("heading", { level: 1 })
    await expect(h1).toContainText("manutenção")
    await expect(page.getByRole("heading", { level: 2, name: "Estes textos continuam abertos" })).toBeVisible()
    const links = page.locator("main ul a")
    expect(await links.count()).toBeGreaterThan(3)
    await expect(links.first()).toBeVisible()

    const estilo = await h1.evaluate((el) => {
      const s = getComputedStyle(el)
      return { tamanho: parseFloat(s.fontSize), alinhamento: s.textAlign, fonteItalica: s.fontStyle }
    })
    expect(estilo.tamanho).toBeGreaterThanOrEqual(16)
    expect(estilo.fonteItalica).toBe("normal")
    expect(await page.locator("[role=progressbar], .animate-spin").count()).toBe(0)

    // Contraste e o resto do axe (AA; o 7:1 da marca é coberto em A11Y).
    await esperarSemViolacoes(page)

    fs.mkdirSync(SAIDA, { recursive: true })
    await page.screenshot({ path: path.join(SAIDA, `manutencao-via-${nome}-${info.project.name}.png`), fullPage: false })
  })
}

for (const rota of TEXTOS_EM_CACHE) {
  test(`HEU-02 · manutenção ligada: ${rota} continua legível`, async ({ page }) => {
    const resp = await page.goto(rota)
    expect(resp?.status()).toBe(200)
    await expect(page).not.toHaveURL(/\/manutencao$/)
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
  })
}

test("HEU-02 · manutenção ligada: o primeiro texto da lista abre", async ({ page }, info) => {
  await page.goto("/manutencao")
  const primeiro = page.locator("main ul a").first()
  const destino = await primeiro.getAttribute("href")
  expect(destino).toMatch(/^\/(livro|contos)\//)
  await primeiro.click()
  await expect(page).toHaveURL(new RegExp(`${destino}$`))
  await expect(page).not.toHaveURL(/\/manutencao$/)
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
  fs.mkdirSync(SAIDA, { recursive: true })
  await page.screenshot({ path: path.join(SAIDA, `manutencao-texto-aberto-${info.project.name}.png`), fullPage: false })
})
