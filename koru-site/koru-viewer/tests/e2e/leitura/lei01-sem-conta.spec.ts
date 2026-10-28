import fs from "node:fs"
import path from "node:path"
import { expect, test, type Page } from "@playwright/test"

import { ehMobile } from "../_helpers/viewports"
import { CORPO } from "./_comum"

/*
 * LEI-01 · da home ao primeiro parágrafo em 1 toque, sem login.
 * Contexto limpo (sem sessão nem localStorage): conta toques e campos,
 * procura modais e fixos que cubram > 30% da tela e registra todo
 * redirecionamento de rede. Depois abre 5 textos por URL direta.
 * Cada projeto grava ux/evidencias/LEI-01/<projeto>.json.
 */

const SAIDA = path.join(__dirname, "../../../../ux/evidencias/LEI-01")
const URLS_DIRETAS = ["/livro/01", "/livro/epilogo", "/contos/amara", "/contos/orike", "/contos/kairo"]

async function barreiras(page: Page) {
  return page.evaluate(() => {
    const area = innerWidth * innerHeight
    const dialogos = document.querySelectorAll('[role="dialog"], [role="alertdialog"], dialog[open]').length
    const cobrem = Array.from(document.querySelectorAll<HTMLElement>("body *")).filter((el) => {
      const s = getComputedStyle(el)
      if (s.position !== "fixed" || s.visibility === "hidden" || s.display === "none" || Number(s.opacity) === 0) return false
      const r = el.getBoundingClientRect()
      const w = Math.max(0, Math.min(r.right, innerWidth) - Math.max(r.left, 0))
      const h = Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0))
      return (w * h) / area > 0.3
    }).length
    return { dialogos, fixosCobrindo: cobrem }
  })
}

test.describe("LEI-01 · da home ao 1º parágrafo sem conta", () => {
  test("1 toque, 0 campos, 0 modais, 0 redirecionamentos para /entrar e 5/5 URLs diretas", async ({ page, context }, info) => {
    test.setTimeout(120_000)
    await context.clearCookies()
    const redirecionamentos: string[] = []
    page.on("response", (r) => {
      const s = r.status()
      if (s >= 300 && s < 400) redirecionamentos.push(`${s} ${r.url()} → ${r.headers()["location"] ?? ""}`)
    })
    let camposPreenchidos = 0

    await page.goto("/", { waitUntil: "domcontentloaded" })
    expect(await page.evaluate(() => localStorage.length)).toBe(0)
    const naHome = await barreiras(page)

    // O alvo: o primeiro link visível para o capítulo 1 ou o conto de Amara.
    const alvo = page.locator('a[href="/livro/01"]:visible, a[href="/contos/amara"]:visible').first()
    await expect(alvo).toBeAttached()
    const naPrimeiraDobra = await alvo.evaluate((el) => {
      const r = el.getBoundingClientRect()
      return r.top >= 0 && r.bottom <= innerHeight
    })
    if (!naPrimeiraDobra) await alvo.scrollIntoViewIfNeeded()
    const destino = await alvo.getAttribute("href")
    let toques = 0
    if (ehMobile(page)) await alvo.tap()
    else await alvo.click()
    toques++
    await expect(page).toHaveURL(new RegExp(`${destino}$`))
    const primeiro = page.locator(`${CORPO} p`).first()
    await expect(primeiro).toBeVisible()
    const intersecta = await primeiro.evaluate(
      (p) =>
        new Promise<boolean>((ok) => {
          const io = new IntersectionObserver((e) => {
            io.disconnect()
            ok(e[0].isIntersecting)
          })
          io.observe(p)
        })
    )
    const naLeitura = await barreiras(page)
    camposPreenchidos = 0 // nenhum fill/type neste trajeto

    const diretas: { href: string; status: number | undefined; url: string; paragrafo: boolean; dialogos: number }[] = []
    await context.clearCookies()
    for (const href of URLS_DIRETAS) {
      const r = await page.goto(href, { waitUntil: "domcontentloaded" })
      // isVisible() não espera: o corpo chega num boundary próprio (PERF-02) e é
      // revelado depois do domcontentloaded. toBeVisible espera de verdade.
      const paragrafo = await expect(page.locator(`${CORPO} p`).first())
        .toBeVisible({ timeout: 15_000 })
        .then(() => true, () => false)
      const b = await barreiras(page)
      diretas.push({ href, status: r?.status(), url: new URL(page.url()).pathname, paragrafo, dialogos: b.dialogos })
    }

    const paraEntrar = redirecionamentos.filter((r) => r.includes("/entrar"))
    const resultado = {
      projeto: info.project.name,
      baseURL: info.project.use.baseURL,
      data: new Date().toISOString(),
      destino,
      naPrimeiraDobra,
      toques,
      camposPreenchidos,
      primeiroParagrafoIntersecta: intersecta,
      barreirasNaHome: naHome,
      barreirasNaLeitura: naLeitura,
      redirecionamentos,
      redirecionamentosParaEntrar: paraEntrar.length,
      diretas,
      diretasOk: diretas.filter((d) => d.status === 200 && d.url === d.href && d.paragrafo && d.dialogos === 0).length,
    }
    fs.mkdirSync(SAIDA, { recursive: true })
    fs.writeFileSync(path.join(SAIDA, `${info.project.name}.json`), JSON.stringify(resultado, null, 2) + "\n")

    expect(toques).toBe(1)
    expect(camposPreenchidos).toBe(0)
    expect(intersecta).toBe(true)
    expect(naHome.dialogos + naLeitura.dialogos).toBe(0)
    expect(naHome.fixosCobrindo + naLeitura.fixosCobrindo).toBe(0)
    expect(paraEntrar).toEqual([])
    expect(resultado.diretasOk, JSON.stringify(diretas)).toBe(5)
  })
})
