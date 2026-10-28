import { appendFileSync, mkdirSync } from "node:fs"
import path from "node:path"

import { expect, test, type Locator, type Page } from "@playwright/test"

/*
 * A11Y ciclo 2. Grava evidência em ../ux/evidencias/<ID>/c2-<projeto>.jsonl.
 *   E2E_BASE_URL=http://localhost:3200 npx playwright test tests/a11y/ciclo2.spec.ts --project=chromium-390
 *
 * A11Y-05: as 5 verificações (ARIA do diálogo e do gatilho, foco dentro,
 * 20 Tabs sem sair, Esc fecha, foco volta ao gatilho, fundo inert) em cada
 * painel: menu, busca, sumário, "Neste conto", glossário, filtro e lightbox
 * da galeria, publicar do admin; e a navegação do admin no mobile.
 * A11Y-09: toast fica 8 s, anunciado por aria-live, sem roubar o foco.
 */

const EVID = path.join("..", "ux", "evidencias")

function registrar(id: string, dados: Record<string, unknown>) {
  const pasta = path.join(EVID, id)
  mkdirSync(pasta, { recursive: true })
  appendFileSync(path.join(pasta, `c2-${test.info().project.name}.jsonl`), JSON.stringify({ ...dados, em: new Date().toISOString() }) + "\n")
}

async function abrir(page: Page, rota: string) {
  for (let tentativa = 1; ; tentativa++) {
    try {
      await page.goto(rota, { waitUntil: "domcontentloaded" })
      break
    } catch (e) {
      if (tentativa >= 3 || !/ERR_ABORTED|detached|interrupted/i.test(String(e))) throw e
    }
  }
  await page.waitForLoadState("networkidle", { timeout: 8_000 }).catch(() => {})
}

const inertos = (page: Page) => page.evaluate(() => document.querySelectorAll("[inert]").length)
const focoDentro = (dlg: Locator) => dlg.evaluate((el) => el.contains(document.activeElement))

/** As 5 verificações. `gatilho` nulo = aberto por atalho de teclado (busca). */
async function cincoVerificacoes(
  page: Page,
  painel: string,
  gatilho: Locator | null,
  abrirPainel: () => Promise<void>,
  extra?: (dlg: Locator) => Promise<Record<string, unknown>>,
) {
  const inertAntes = await inertos(page)
  await abrirPainel()
  const dlg = page.locator('[role="dialog"]:visible').last()
  await expect(dlg).toBeVisible({ timeout: 15_000 })

  const aria = await dlg.evaluate((el) => {
    const idRotulo = el.getAttribute("aria-labelledby") ?? ""
    return {
      role: el.getAttribute("role"),
      ariaModal: el.getAttribute("aria-modal"),
      nome: (document.getElementById(idRotulo)?.textContent ?? el.getAttribute("aria-label") ?? "").trim(),
      id: el.id,
    }
  })
  await expect.poll(() => focoDentro(dlg), { timeout: 5_000 }).toBe(true)

  let preso = true
  for (let i = 0; i < 20; i++) {
    await page.keyboard.press("Tab")
    if (!(await focoDentro(dlg))) preso = false
  }
  const inertAberto = await inertos(page)
  const gatilhoAria = gatilho
    ? await gatilho.evaluate((el) => ({
        expanded: el.getAttribute("aria-expanded"),
        controls: el.getAttribute("aria-controls"),
      }))
    : null
  const dados = extra ? await extra(dlg) : {}

  await page.keyboard.press("Escape")
  await expect(page.locator('[role="dialog"]:visible')).toHaveCount(0)
  const devolvido = gatilho
    ? await expect
        .poll(() => gatilho.evaluate((el) => el === document.activeElement))
        .toBe(true)
        .then(() => true, () => false)
    : true
  await expect.poll(() => inertos(page)).toBe(inertAntes)

  const r = {
    painel,
    ...aria,
    focoDentro: true,
    preso20Tabs: preso,
    escFecha: true,
    devolvido,
    inertAberto,
    inertFechado: await inertos(page),
    gatilho: gatilhoAria,
    ...dados,
  }
  registrar("A11Y-05", r)
  expect(aria.role).toBe("dialog")
  expect(aria.ariaModal).toBe("true")
  expect(aria.nome).not.toBe("")
  expect(preso).toBe(true)
  expect(devolvido).toBe(true)
  expect(inertAberto).toBeGreaterThan(inertAntes)
  if (gatilhoAria) {
    expect(gatilhoAria.expanded).toBe("true")
    expect(gatilhoAria.controls).toBe(aria.id)
  }
}

/** Foca o gatilho e abre com Enter (o caminho do teclado). */
const porTeclado = (page: Page, g: Locator) => async () => {
  await g.scrollIntoViewIfNeeded()
  await g.focus()
  await page.keyboard.press("Enter")
}

test.describe("A11Y-05 painéis: 5 verificações", () => {
  test("menu", async ({ page }) => {
    await abrir(page, "/")
    // Seletor CSS: com o diálogo aberto o fundo sai da árvore de acessibilidade,
    // então getByRole acharia o "Fechar" de dentro, não o gatilho.
    const g = page.locator('header button[aria-haspopup="dialog"]:visible').first()
    await cincoVerificacoes(page, "menu", g, porTeclado(page, g))
  })

  test("busca", async ({ page }) => {
    await abrir(page, "/")
    await cincoVerificacoes(page, "busca", null, () => page.keyboard.press("Control+k"))
  })

  test("sumário", async ({ page }) => {
    await abrir(page, "/livro/01")
    const g = page.locator('[data-slot="abrir-sumario"]:visible, button[aria-label="Sumário"]:visible').first()
    test.skip(!(await g.count()), "sumário é lateral fixo neste viewport")
    await cincoVerificacoes(page, "sumário", g, porTeclado(page, g))
  })

  test("Neste conto", async ({ page }) => {
    await abrir(page, "/contos/amara")
    const g = page.locator('[data-slot="abrir-sumario"]:visible, button[aria-label="Sumário"]:visible').first()
    test.skip(!(await g.count()), "Neste conto fica no painel lateral fixo neste viewport")
    await cincoVerificacoes(page, "Neste conto (no sheet do Sumário)", g, porTeclado(page, g), async (dlg) => {
      const secao = dlg.locator('[data-slot="neste-conto"]')
      await expect(secao).toBeVisible()
      // Tab alcança um personagem da lista sem sair do diálogo.
      let alcancado = false
      for (let i = 0; i < 60 && !alcancado; i++) {
        await page.keyboard.press("Tab")
        alcancado = await secao.evaluate((s) => s.contains(document.activeElement))
      }
      expect(alcancado).toBe(true)
      return { nesteContoNoDialogo: true, personagemFocavel: alcancado }
    })
  })

  test("glossário", async ({ page }) => {
    await abrir(page, "/livro/01")
    const g = page.locator("[data-glossario-termo]").first()
    test.skip(!(await g.count()), "sem termo")
    await cincoVerificacoes(page, "glossário", g, porTeclado(page, g))
  })

  test("galeria: filtro", async ({ page }) => {
    await abrir(page, "/galeria")
    const g = page.locator("main button", { hasText: /^Filtrar/ }).first()
    test.skip(!(await g.isVisible().catch(() => false)), "filtro é seletor segmentado neste viewport")
    await cincoVerificacoes(page, "galeria: filtro", g, porTeclado(page, g))
  })

  test("galeria: lightbox", async ({ page }) => {
    await abrir(page, "/galeria")
    const g = page.locator("main button:has(img)").first()
    test.skip(!(await g.count()), "galeria removida (decisão da autora)")
    await cincoVerificacoes(page, "galeria: lightbox", g, porTeclado(page, g))
  })

  test("admin: publicar", async ({ page }) => {
    await abrir(page, "/admin/texto/contos/amara")
    const g = page.locator("[data-gatilho-publicar]").first()
    await cincoVerificacoes(page, "admin: publicar", g, porTeclado(page, g))
  })

  test("admin: navegação mobile sem painel escondido", async ({ page }) => {
    await abrir(page, "/admin")
    const nav = page.getByRole("navigation", { name: "Admin" })
    await expect(nav).toBeVisible()
    const largura = page.viewportSize()?.width ?? 0
    const itens = await nav.locator("a").evaluateAll((as, w) =>
      as.map((a) => {
        const r = a.getBoundingClientRect()
        return { nome: (a.textContent ?? "").trim(), visivel: r.width > 0 && r.left >= 0 && r.right <= (w as number) }
      }), largura)
    expect(itens.length).toBeGreaterThan(0)
    expect(itens.every((i) => i.visivel)).toBe(true)
    // Sem gatilho escondido: nenhum botão de menu no cabeçalho do admin.
    const menus = await page.locator("header button[aria-haspopup='dialog']").count()
    registrar("A11Y-05", { painel: "admin: navegação mobile", tipo: "inline, sem diálogo", itens, largura, gatilhosDeMenu: menus })
  })
})

test.describe("A11Y-09 toast", () => {
  test("fica 8 s, aria-live polite, foco não muda", async ({ page }) => {
    await abrir(page, "/dev/primitivos")
    const botao = page.getByRole("button", { name: "Publicar", exact: true }).first()
    await botao.focus()
    await page.keyboard.press("Enter")
    const toast = page.locator("[data-sonner-toast]").first()
    await expect(toast).toBeVisible({ timeout: 10_000 })
    const t0 = Date.now()
    const live = await page.evaluate(() => {
      const t = document.querySelector("[data-sonner-toast]")
      const regiao = t?.closest("[aria-live]")
      return { ariaLive: regiao?.getAttribute("aria-live") ?? null, rotulo: regiao?.getAttribute("aria-label") ?? null, texto: t?.textContent?.trim() }
    })
    const focoNoBotao = await botao.evaluate((el) => el === document.activeElement)
    // hover pausa o sonner; tirar o ponteiro de cima (só com mouse: no toque, mover o ponteiro emulado conta como interação e pausa o timer)
    if (!test.info().project.use.hasTouch) await page.mouse.move(0, 0)
    await expect(toast).toBeHidden({ timeout: 15_000 })
    const duracaoMs = Date.now() - t0
    const focoDepois = await botao.evaluate((el) => el === document.activeElement)
    registrar("A11Y-09", { toast: live.texto, ariaLive: live.ariaLive, regiao: live.rotulo, duracaoMs, focoNoBotaoAoAparecer: focoNoBotao, focoNoBotaoDepois: focoDepois })
    expect(live.ariaLive).toBe("polite")
    expect(duracaoMs).toBeGreaterThanOrEqual(7_500)
    expect(duracaoMs).toBeLessThan(10_000)
    expect(focoNoBotao).toBe(true)
    expect(focoDepois).toBe(true)
  })
})
