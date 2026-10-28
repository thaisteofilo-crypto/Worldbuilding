import fs from "node:fs"
import path from "node:path"

import { expect, test, type Page } from "@playwright/test"

import { contarFocaveis, excessoHorizontal } from "../_helpers/measure"

/*
 * Evidências da home atual (Figma 55:150) para HOME-01, HOME-02 e IDV-04.
 * Grava ux/evidencias/<ID>/ciclo1-*.json e capturas da dobra.
 * Rodar: E2E_BASE_URL=http://localhost:<porta> npx playwright test tests/e2e/home/evidencias-home.spec.ts --project=chromium-1440 --workers=1
 */

test.describe.configure({ timeout: 240_000, mode: "serial" })

const EVID = path.resolve(__dirname, "../../../../ux/evidencias")
const TELAS = [
  { width: 320, height: 568 },
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
] as const

function gravar(id: string, nome: string, dados: unknown) {
  fs.mkdirSync(path.join(EVID, id), { recursive: true })
  fs.writeFileSync(path.join(EVID, id, nome), JSON.stringify(dados, null, 2) + "\n")
}

async function abrir(page: Page, progresso?: Record<string, unknown>) {
  if (progresso) {
    await page.addInitScript((p) => localStorage.setItem(`koru:progresso:${p.slug}`, JSON.stringify(p)), progresso)
  }
  await page.goto("/", { waitUntil: "domcontentloaded", timeout: 150_000 })
  await page.waitForFunction(() => document.querySelectorAll("[data-slide][inert]").length > 0, null, { timeout: 90_000 })
  await page.waitForTimeout(600)
}

/** Pílulas pretas na área visível da tela (inclui slides inert que espiam). */
async function pretasVisiveis(page: Page) {
  return page.evaluate(() => {
    const out: { texto: string; inert: boolean; top: number; bottom: number; left: number }[] = []
    for (const el of Array.from(document.querySelectorAll<HTMLElement>("a, button"))) {
      const s = getComputedStyle(el)
      if (s.backgroundColor !== "rgb(0, 0, 0)" || s.visibility === "hidden" || s.display === "none") continue
      const r = el.getBoundingClientRect()
      if (r.width === 0 || r.height === 0) continue
      // Recorte pelos ancestrais com overflow (trilho do carrossel).
      let vis = { l: r.left, r: r.right, t: r.top, b: r.bottom }
      for (let p = el.parentElement; p; p = p.parentElement) {
        const ps = getComputedStyle(p)
        if (/(hidden|auto|scroll|clip)/.test(ps.overflowX + ps.overflowY)) {
          const pr = p.getBoundingClientRect()
          vis = { l: Math.max(vis.l, pr.left), r: Math.min(vis.r, pr.right), t: Math.max(vis.t, pr.top), b: Math.min(vis.b, pr.bottom) }
        }
      }
      vis = { l: Math.max(vis.l, 0), r: Math.min(vis.r, innerWidth), t: Math.max(vis.t, 0), b: Math.min(vis.b, innerHeight) }
      if (vis.r - vis.l <= 0 || vis.b - vis.t <= 0) continue
      out.push({ texto: (el.textContent ?? "").trim(), inert: Boolean(el.closest("[inert]")), top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left) })
    }
    return out
  })
}

test("HOME-01 / IDV-04 / HOME-02 · medição da home atual", async ({ page }) => {
  const medidas: Record<string, unknown>[] = []
  const pretasPorRolagem: Record<string, unknown>[] = []
  for (const tela of TELAS) {
    await page.setViewportSize(tela)
    await abrir(page)
    const dobra = await pretasVisiveis(page)
    // Pretas que existem em todo o DOM da home (para provar que só 1 é preta).
    const pretasNoDom = await page.evaluate(
      () => Array.from(document.querySelectorAll<HTMLElement>("main a, main button")).filter((el) => getComputedStyle(el).backgroundColor === "rgb(0, 0, 0)").length
    )
    const focaveis = await contarFocaveis(page)
    const excesso = await excessoHorizontal(page)
    const autoplay = await page.locator("video[autoplay], [role=dialog], dialog[open]").count()
    const inert = await page.locator("[data-slide][inert]").count()
    const linhas = await page.locator("section[aria-labelledby='comece-titulo'] li").evaluateAll((lis) =>
      lis.map((li) => {
        const a = li.querySelector("a")!
        const ra = a.getBoundingClientRect()
        return { href: a.getAttribute("href"), links: li.querySelectorAll("a").length, larguraLi: Math.round(li.getBoundingClientRect().width), larguraA: Math.round(ra.width), altura: Math.round(ra.height) }
      })
    )
    const trilhos = await page.locator("section[aria-labelledby^='secao-'] ul").evaluateAll((uls) =>
      uls.map((ul) => {
        const hrefs = Array.from(ul.querySelectorAll("a")).map((a) => a.getAttribute("href"))
        return { cards: hrefs.length, unicos: new Set(hrefs).size, paradasTab: ul.querySelectorAll("a[href]:not([tabindex='-1'])").length }
      })
    )
    await page.screenshot({ path: path.join(EVID, "HOME-01", `ciclo1-dobra-${tela.width}x${tela.height}.png`) })

    // Rola a página inteira, viewport por viewport, contando pretas visíveis.
    const altura = await page.evaluate(() => document.documentElement.scrollHeight)
    let maxPretas = 0
    for (let y = 0; y < altura; y += Math.round(tela.height * 0.8)) {
      await page.evaluate((yy) => window.scrollTo(0, yy), y)
      await page.waitForTimeout(80)
      maxPretas = Math.max(maxPretas, (await pretasVisiveis(page)).length)
    }
    pretasPorRolagem.push({ tela: `${tela.width}x${tela.height}`, maxPretasPorViewport: maxPretas })

    const primaria = dobra[0]
    medidas.push({ tela: `${tela.width}x${tela.height}`, pretasNaDobra: dobra, pretasNoDomDoMain: pretasNoDom, focaveis, excessoHorizontal: excesso, modaisOuAutoplay: autoplay, slidesInert: inert, linhasComecePorAqui: linhas, trilhos })

    expect(dobra, `pretas na dobra ${tela.width}`).toHaveLength(1)
    expect(primaria.texto).toBe("Começar pelo Mundo")
    expect(primaria.bottom).toBeLessThan(tela.height)
    expect(pretasNoDom).toBe(1)
    expect(maxPretas).toBeLessThanOrEqual(1)
    expect(focaveis).toBeLessThanOrEqual(25)
    expect(excesso).toBe(0)
    expect(autoplay).toBe(0)
    for (const l of linhas) {
      expect(l.links).toBe(1)
      expect(Math.abs(l.larguraLi - l.larguraA)).toBeLessThanOrEqual(1)
      expect(l.altura).toBeGreaterThanOrEqual(44)
    }
    for (const t of trilhos) {
      expect(t.unicos).toBe(t.cards)
      expect(t.paradasTab).toBe(1)
    }
  }

  // Continuar: com progresso salvo a dobra abre no slide do Livro.
  const continuar: Record<string, unknown>[] = []
  for (const tela of [TELAS[0], TELAS[1], TELAS[2]]) {
    const ctx = await page.context().browser()!.newContext({ viewport: tela })
    const p = await ctx.newPage()
    await abrir(p, { slug: "contos/amara", paragrafo: "p-40", pct: 0.42, audioT: null, atualizadoEm: new Date().toISOString() })
    await p.waitForTimeout(800)
    const dobra = await pretasVisiveis(p)
    const href = await p.locator("[data-slide]:not([inert]) [data-acao='continuar']").getAttribute("href")
    await p.screenshot({ path: path.join(EVID, "HOME-01", `ciclo1-continuar-${tela.width}x${tela.height}.png`) })
    continuar.push({ tela: `${tela.width}x${tela.height}`, pretasNaDobra: dobra, href })
    expect(dobra).toHaveLength(1)
    expect(dobra[0].texto).toBe("Continuar: Amara")
    expect(dobra[0].bottom).toBeLessThan(tela.height)
    expect(href).toBe("/contos/amara#p-40")
    await ctx.close()
  }

  const quando = new Date().toISOString()
  gravar("HOME-01", "ciclo1-medidas.json", { quando, home: "Figma 55:150 (carrossel por obra)", medidas: medidas.map((m) => ({ tela: m.tela, pretasNaDobra: m.pretasNaDobra, modaisOuAutoplay: m.modaisOuAutoplay })), continuar })
  gravar("HOME-02", "ciclo1-medidas.json", { quando, limiteFocaveis: 25, medidas: medidas.map((m) => ({ tela: m.tela, focaveis: m.focaveis, excessoHorizontal: m.excessoHorizontal, slidesInert: m.slidesInert, linhasComecePorAqui: m.linhasComecePorAqui, trilhos: m.trilhos })) })
  gravar("IDV-04", "ciclo1-home-pretas.json", { quando, regra: "≤1 pílula preta por viewport (recorte por overflow e pela tela; slides inert contam)", medidas: medidas.map((m) => ({ tela: m.tela, pretasNaDobra: m.pretasNaDobra, pretasNoDomDoMain: m.pretasNoDomDoMain })), pretasPorRolagem })
})
