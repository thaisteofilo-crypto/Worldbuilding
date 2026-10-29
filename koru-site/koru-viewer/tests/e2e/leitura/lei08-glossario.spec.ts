import fs from "node:fs"
import path from "node:path"
import { expect, test, type Locator, type Page } from "@playwright/test"

import { CATALOGO } from "../../../lib/navigation"
import { varrerAxe } from "../_helpers/axe"
import { ehMobile } from "../_helpers/viewports"
import { TEXTOS_P2, abrir } from "./_comum"

/*
 * LEI-08 · glossário dentro do texto, sob demanda.
 * 1) Em 100% dos textos (livro, contos e bíblia): no máximo 1 marcação por termo.
 * 2) Em 3 textos (conto, capítulo, parte da bíblia): tocar em até 5 termos
 *    não navega (0 eventos de navegação do frame principal, URL igual), o
 *    sheet do mobile tem ≤ 40% da altura, o painel passa nas 5 verificações
 *    de diálogo da A11Y-05 e o axe não acha violação dentro dele.
 * Grava o resultado em ux/evidencias/LEI-08/.
 */

const SAIDA = path.join(__dirname, "../../../../ux/evidencias/LEI-08")
const TODOS = [...TEXTOS_P2.map((t) => t.href), ...CATALOGO.biblia.map((o) => o.href)]
const AMOSTRA = ["/contos/amara", "/livro/01", "/biblia/parte-05"]

function gravar(nome: string, dados: unknown) {
  fs.mkdirSync(SAIDA, { recursive: true })
  fs.writeFileSync(path.join(SAIDA, nome), JSON.stringify(dados, null, 2) + "\n")
}

/** As 5 verificações de diálogo da A11Y-05 (cada uma devolve true/false). */
async function cincoVerificacoes(page: Page, gatilho: Locator) {
  const dialogo = page.getByRole("dialog")
  await expect(dialogo).toBeVisible()
  const atributos =
    (await gatilho.getAttribute("aria-expanded")) === "true" &&
    Boolean(await gatilho.getAttribute("aria-controls")) &&
    (await dialogo.getAttribute("aria-modal")) === "true" &&
    Boolean(await dialogo.getAttribute("aria-labelledby"))
  const focoDentro = await dialogo.evaluate((d) => d.contains(document.activeElement))
  for (let i = 0; i < 20; i++) await page.keyboard.press("Tab")
  const focoPreso = await dialogo.evaluate((d) => d.contains(document.activeElement))
  await page.keyboard.press("Escape")
  await expect(dialogo).toBeHidden()
  const escFecha = (await dialogo.count()) === 0 || !(await dialogo.isVisible())
  await expect(gatilho).toBeFocused()
  const focoVolta = await gatilho.evaluate((g) => g === document.activeElement)
  return { atributos, focoDentro, focoPreso, escFecha, focoVolta }
}

test.describe("LEI-08 · glossário dentro do texto", () => {
  test("≤ 1 marcação por termo em 100% dos textos", async ({ page }) => {
    test.setTimeout(240_000)
    const textos: { href: string; marcas: number; repetidos: string[] }[] = []
    for (const href of TODOS) {
      const r = await page.goto(href, { waitUntil: "domcontentloaded" })
      expect(r?.status(), href).toBe(200)
      const marcas = await page
        .locator('[data-slot="leitura-corpo"] [data-glossario-termo]')
        .evaluateAll((ms) => ms.map((m) => (m as HTMLElement).dataset.glossarioTermo ?? ""))
      const vistos = new Set<string>()
      const repetidos = marcas.filter((m) => (vistos.has(m) ? true : (vistos.add(m), false)))
      textos.push({ href, marcas: marcas.length, repetidos })
    }
    const comRepeticao = textos.filter((t) => t.repetidos.length > 0)
    gravar(`marcacoes-${test.info().project.name}.json`, {
      data: new Date().toISOString(),
      baseURL: test.info().project.use.baseURL,
      textos: textos.length,
      textosComMarcas: textos.filter((t) => t.marcas > 0).length,
      marcasTotais: textos.reduce((s, t) => s + t.marcas, 0),
      textosComRepeticao: comRepeticao.length,
      detalhe: textos,
    })
    expect(textos.length).toBe(TODOS.length)
    expect(comRepeticao, JSON.stringify(comRepeticao)).toEqual([])
  })

  for (const href of AMOSTRA) {
    test(`tocar em 5 termos: 0 navegações, sheet ≤ 40%, 5 verificações e axe · ${href}`, async ({ page }) => {
      test.setTimeout(120_000)
      await abrir(page, href)
      await page.waitForLoadState("networkidle")
      const url = page.url()
      let navegacoes = 0
      page.on("framenavigated", (f) => {
        if (f === page.mainFrame()) navegacoes++
      })
      const termos = page.locator('[data-slot="leitura-corpo"] [data-glossario-termo]')
      const n = Math.min(5, await termos.count())
      expect(n, "termos marcados no texto").toBeGreaterThan(0)
      const resultados: Record<string, unknown>[] = []
      for (let i = 0; i < n; i++) {
        const termo = termos.nth(i)
        const nome = await termo.getAttribute("data-glossario-termo")
        await termo.scrollIntoViewIfNeeded()
        // 1 toque (mobile) ou clique (desktop), como a leitora.
        if (ehMobile(page)) await termo.tap()
        else await termo.click()
        const dialogo = page.getByRole("dialog")
        await expect(dialogo).toBeVisible()
        await expect(dialogo.getByRole("link", { name: "Ver no Mundo" })).toBeVisible()
        const altura = await dialogo.evaluate((d) => d.getBoundingClientRect().height / innerHeight)
        const axe = (await varrerAxe(page, { incluir: '[role="dialog"]' })).map((v) => v.id)
        // O toque abre com o foco dentro; a verificação de teclado reabre pelo Enter.
        await page.keyboard.press("Escape")
        await expect(dialogo).toBeHidden()
        const gatilho = page.locator(`[data-slot="leitura-corpo"] [data-glossario-termo="${nome}"]`)
        await gatilho.focus()
        await page.keyboard.press("Enter")
        const v = await cincoVerificacoes(page, gatilho)
        resultados.push({ termo: nome, altura: Number(altura.toFixed(3)), axe, ...v })
        expect(page.url()).toBe(url)
        if (ehMobile(page)) expect(altura, nome ?? "").toBeLessThanOrEqual(0.4)
        expect(axe, nome ?? "").toEqual([])
        expect(Object.values(v).every(Boolean), JSON.stringify(v)).toBe(true)
      }
      gravar(`toques-${test.info().project.name}-${href.replaceAll("/", "_").slice(1)}.json`, {
        data: new Date().toISOString(),
        baseURL: test.info().project.use.baseURL,
        href,
        navegacoes,
        urlIgual: page.url() === url,
        resultados,
      })
      expect(navegacoes).toBe(0)
    })
  }
})
