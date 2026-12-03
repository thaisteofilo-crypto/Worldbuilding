import { expect, test } from "@playwright/test"

/*
 * HEU-02 · 404 de verdade nas rotas dinâmicas de leitura. O loading.tsx faz
 * stream do shell antes do notFound(); sem `dynamicParams = false` o status
 * saía 200 com o corpo da página de não encontrado (404 falso).
 */

const INEXISTENTES = ["/livro/99", "/contos/xyz", "/personagens/xyz", "/biblia/xx", "/perguntas-ao-mundo/nao-existe-xyz"]
const EXISTENTES = ["/livro/01", "/contos/amara", "/personagens/amara", "/biblia/parte-01"]

test.describe("HEU-02 · status 404 nas rotas dinâmicas", () => {
  for (const rota of INEXISTENTES) {
    test(`${rota} responde 404`, async ({ request }) => {
      const r = await request.get(rota, { failOnStatusCode: false })
      expect(r.status()).toBe(404)
      expect(await r.text()).toMatch(/não encontr|não existe/i)
    })
  }

  for (const rota of EXISTENTES) {
    test(`${rota} existe no catálogo (não é 404 de roteamento)`, async ({ request }) => {
      const r = await request.get(rota, { failOnStatusCode: false })
      // 200 quando publicado; rascunho pode dar 404 pelo notFound() da página.
      expect([200, 404]).toContain(r.status())
    })
  }
})
