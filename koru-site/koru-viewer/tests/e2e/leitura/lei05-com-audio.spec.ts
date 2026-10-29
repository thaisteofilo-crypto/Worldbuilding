import fs from "node:fs"
import path from "node:path"
import { expect, test } from "@playwright/test"

import { ehMobile } from "../_helpers/viewports"
import { abrir, audioTocando, controlesForaDoTexto, rolarComoLeitora } from "./_comum"

/*
 * LEI-05 com áudio publicado: no meio do texto, com o mini-player aberto,
 * o mobile continua com ≤ 5 controles fora do texto (o mini-player funde-se
 * ao Sumário: play/pausa + Sumário) e 0 números; o cabeçalho, ≤ 3.
 * Desktop: o player mora no painel do Sumário; o cabeçalho segue ≤ 3.
 */

test("LEI-05 · com áudio tocando: ≤ 5 controles fora do texto no mobile, ≤ 3 no cabeçalho, 0 números", async ({ page }) => {
  await abrir(page, "/contos/amara")
  const ouvir = ehMobile(page)
    ? page.getByRole("button", { name: /^Ouvir Amara/ })
    : page.locator("aside").getByRole("button", { name: /^Ouvir Amara/ })
  test.skip((await ouvir.count()) === 0, "servidor sem faixa (nem de demonstração)")
  if (ehMobile(page)) await ouvir.tap()
  else await ouvir.click()
  await expect.poll(() => audioTocando(page)).toBe(true)
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight / 2))
  await rolarComoLeitora(page, -120)
  await page.waitForTimeout(500)

  const controles = await controlesForaDoTexto(page)
  const header = await page.locator('[data-slot="site-header"] a, [data-slot="site-header"] button').evaluateAll((els) =>
    els.filter((e) => e.getBoundingClientRect().width > 2 && getComputedStyle(e).display !== "none").length
  )
  const numeros = await page.evaluate(() => {
    const achados: string[] = []
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    let no: Node | null
    while ((no = walker.nextNode())) {
      const pai = no.parentElement
      if (!pai || !/\d/.test(no.textContent ?? "")) continue
      if (pai.closest('[data-slot="leitura-corpo"], script, style, [aria-hidden="true"], nextjs-portal')) continue
      const r = pai.getBoundingClientRect()
      if (r.width === 0 || r.bottom < 0 || r.top > innerHeight) continue
      achados.push((no.textContent ?? "").trim())
    }
    return achados
  })
  const saida = path.join(__dirname, "../../../../ux/evidencias/LEI-05")
  fs.mkdirSync(saida, { recursive: true })
  fs.writeFileSync(
    path.join(saida, `controles-com-audio-${test.info().project.name}.json`),
    JSON.stringify({ data: new Date().toISOString(), baseURL: test.info().project.use.baseURL, controles, cabecalho: header, numeros }, null, 2) + "\n"
  )
  if (ehMobile(page)) {
    expect(controles.length, controles.join(" | ")).toBeLessThanOrEqual(5)
    // O Sumário mora no mini-player (e não flutua acima dele).
    await expect(page.locator('[data-slot="mini-player"] [data-slot="abrir-sumario"]')).toBeVisible()
    expect(await page.locator('[data-slot="flutuantes-leitura"] [data-slot="abrir-sumario"]').count()).toBe(0)
  }
  expect(header).toBeLessThanOrEqual(3)
  expect(numeros).toEqual([])
})
