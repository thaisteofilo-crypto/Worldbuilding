import { expect, test, type Page } from "@playwright/test"

import { countTaps } from "../_helpers/count-taps"
import { contarFocaveis, excessoHorizontal } from "../_helpers/measure"
import { LARGURAS_OVERFLOW, VIEWPORTS as VP } from "../_helpers/viewports"

/** IDV-04 pede a medição também em 1920×1080 (telas largas). */
const VIEWPORTS = { ...VP, largo: { width: 1920, height: 1080 } } as const

/*
 * P1 · Home / biblioteca: HOME-01, HOME-02 e as tarefas 1, 2 e 10 da §4.
 * Rodar: E2E_BASE_URL=http://localhost:3101 npx playwright test tests/e2e/home
 */

// Servidor de revisão em modo dev compartilhado: cada página leva 10–30s.
test.describe.configure({ timeout: 240_000 })

/** Ação primária do slide da vez no carrossel de obras (Figma 55:150). */
const PRIMARIO = "main [data-slide]:not([inert]) [data-slot='button']:is([data-acao='ler'], [data-acao='continuar'])"

async function abrirHome(page: Page, progresso?: Record<string, unknown>) {
  if (progresso) {
    await page.addInitScript((p) => {
      localStorage.setItem(`koru:progresso:${p.slug}`, JSON.stringify(p))
    }, progresso)
  }
  await page.goto("/", { waitUntil: "domcontentloaded", timeout: 150_000 })
  // Hidratado: o carrossel já marcou os slides fora da vez como inert.
  await page.waitForFunction(
    () =>
      document.querySelectorAll("[data-slide][inert]").length > 0 &&
      [...document.querySelectorAll("section[aria-labelledby^='secao-'] ul")].every((ul) => ul.querySelectorAll("a[href]:not([tabindex='-1'])").length <= 1),
    null,
    { timeout: 90_000 }
  )
  await page.waitForTimeout(400)
}

/**
 * Botões com estilo primário (pílula preta) visíveis na primeira dobra do <main>.
 * IDV-04: conta também os slides inert que espiam à direita (só o que está fora
 * da área visível, na horizontal ou abaixo da dobra, fica de fora).
 */
async function primariosNaDobra(page: Page) {
  return page.evaluate(() => {
    const achados: { texto: string; bottom: number }[] = []
    for (const el of Array.from(document.querySelectorAll<HTMLElement>("main a, main button"))) {
      const s = getComputedStyle(el)
      const r = el.getBoundingClientRect()
      if (r.width === 0 || r.height === 0 || r.top >= innerHeight || r.bottom <= 0 || r.left >= innerWidth || r.right <= 0) continue
      if (s.visibility === "hidden" || el.closest("[aria-hidden=true]")) continue
      if (s.backgroundColor === "rgb(0, 0, 0)") achados.push({ texto: el.textContent?.trim() ?? "", bottom: r.bottom })
    }
    return { achados, altura: innerHeight }
  })
}

test.describe("HOME-01 · primeira dobra", () => {
  for (const nome of ["pequeno", "mobile", "desktop", "largo"] as const) {
    test(`1 ação primária visível sem rolar em ${VIEWPORTS[nome].width}×${VIEWPORTS[nome].height}`, async ({ page }) => {
      await page.setViewportSize(VIEWPORTS[nome])
      await abrirHome(page)
      const { achados, altura } = await primariosNaDobra(page)
      expect(achados).toHaveLength(1)
      expect(achados[0].texto).toBe("Começar pelo Mundo")
      expect(achados[0].bottom).toBeLessThan(altura)
      await expect(page.getByRole("heading", { level: 1 })).toBeInViewport()
      // Figma 55:150 empilha o grafismo abaixo do texto no celular: a 320×568 ele
      // começa logo abaixo da dobra (ação, título e frase continuam visíveis).
      if (VIEWPORTS[nome].height >= 800) await expect(page.locator("main [data-slot='ilustracao']").first()).toBeInViewport({ ratio: 0.01 })
    })
  }

  test("sem modal, vídeo em autoplay ou sobreposição fixa > 30%", async ({ page }) => {
    await abrirHome(page)
    expect(await page.locator("[role=dialog], dialog[open], video[autoplay]").count()).toBe(0)
    const cobertura = await page.evaluate(() => {
      let maior = 0
      for (const el of Array.from(document.body.querySelectorAll<HTMLElement>("*"))) {
        const s = getComputedStyle(el)
        if (s.position !== "fixed" || s.display === "none" || s.visibility === "hidden") continue
        const r = el.getBoundingClientRect()
        maior = Math.max(maior, (r.width * r.height) / (innerWidth * innerHeight))
      }
      return maior
    })
    expect(cobertura).toBeLessThanOrEqual(0.3)
  })

  test("com progresso no meio do texto vira 'Continuar' no parágrafo exato", async ({ page }) => {
    await abrirHome(page, { slug: "contos/amara", paragrafo: "p-40", pct: 0.42, audioT: null, atualizadoEm: new Date().toISOString() })
    const acao = page.locator(PRIMARIO)
    await expect(acao).toHaveCount(1)
    await expect(acao).toHaveText("Continuar: Amara")
    expect((await primariosNaDobra(page)).achados.map((a) => a.texto)).toEqual(["Continuar: Amara"])
    await expect(acao).toHaveAttribute("href", "/contos/amara#p-40")
    expect((await acao.boundingBox())!.y + (await acao.boundingBox())!.height).toBeLessThan(page.viewportSize()!.height)
  })

  test("abaixo de 3% abre no topo", async ({ page }) => {
    await abrirHome(page, { slug: "contos/amara", paragrafo: "p-1", pct: 0.02, audioT: null, atualizadoEm: new Date().toISOString() })
    await expect(page.locator(PRIMARIO)).toHaveAttribute("href", "/contos/amara")
  })

  test("acima de 95% a obra conta como lida e a retomada passa para a próxima", async ({ page }) => {
    await abrirHome(page, { slug: "contos/amara", paragrafo: "p-90", pct: 0.97, audioT: null, atualizadoEm: new Date().toISOString() })
    const acao = page.locator(PRIMARIO)
    await expect(acao).toHaveText("Continuar: Oruku")
    await expect(acao).toHaveAttribute("href", "/contos/oruku")
  })
})

test.describe("HOME-02 · carrossel e índice", () => {
  test("no máximo 25 focáveis", async ({ page }) => {
    await abrirHome(page)
    expect(await contarFocaveis(page)).toBeLessThanOrEqual(25)
  })

  test("carrosséis sem clones, sem vazamento, sem autoplay e 1 parada de Tab cada", async ({ page }) => {
    await abrirHome(page)
    const trilhos = page.locator("section[aria-labelledby^='secao-'] ul")
    const n = await trilhos.count()
    expect(n).toBeGreaterThanOrEqual(3)
    for (let k = 0; k < n; k++) {
      const trilho = trilhos.nth(k)
      const hrefs = await trilho.locator("a").evaluateAll((as) => as.map((a) => a.getAttribute("href")))
      expect(new Set(hrefs).size).toBe(hrefs.length)
      expect(await trilho.locator("[aria-hidden='true'] a, a[aria-hidden='true']").count()).toBe(0)
      // Tabindex itinerante: só um card na ordem de Tab.
      expect(await trilho.locator("a[href]:not([tabindex='-1'])").count()).toBe(1)
      // Um link por card (imagem e título no mesmo <a>).
      expect(await trilho.locator("li").evaluateAll((lis) => lis.every((li) => li.querySelectorAll("a").length === 1))).toBe(true)
    }
    // Slides do hero fora da vez ficam inert.
    expect(await page.locator("[data-slide]:not([inert])").count()).toBe(1)
    expect(await excessoHorizontal(page)).toBe(0)
    const hero = page.locator("[aria-roledescription='carrossel'] > div").first()
    const antes = await Promise.all([hero.evaluate((el) => el.scrollLeft), trilhos.first().evaluate((el) => el.scrollLeft)])
    await page.waitForTimeout(10_000)
    expect(await Promise.all([hero.evaluate((el) => el.scrollLeft), trilhos.first().evaluate((el) => el.scrollLeft)])).toEqual(antes)
  })

  test("← → / Home / End movem o foco entre os cards sem sair do trilho", async ({ page }) => {
    await abrirHome(page)
    const trilho = page.locator("section[aria-labelledby='secao-biblia'] ul")
    await trilho.locator("a[href]:not([tabindex='-1'])").focus()
    await page.keyboard.press("ArrowRight")
    const segundo = await trilho.locator("li").nth(1).locator("a").getAttribute("href")
    await expect(page.locator(":focus")).toHaveAttribute("href", segundo!)
    await expect(page.locator(":focus")).toHaveAttribute("tabindex", "0")
    await page.keyboard.press("End")
    const ultimo = await trilho.locator("li").last().locator("a").getAttribute("href")
    await expect(page.locator(":focus")).toHaveAttribute("href", ultimo!)
    expect(await trilho.locator("a[href]:not([tabindex='-1'])").count()).toBe(1)
  })

  test("Comece por aqui: 1 linha por obra, linha inteira clicável", async ({ page }) => {
    await abrirHome(page)
    const linhas = page.locator("section[aria-labelledby='comece-titulo'] li")
    expect(await linhas.count()).toBe(4) // Mundo, Bíblia, Contos, Livro
    const medidas = await linhas.evaluateAll((lis) =>
      lis.map((li) => {
        const a = li.querySelector("a")!
        return { links: li.querySelectorAll("a").length, li: li.getBoundingClientRect().width, a: a.getBoundingClientRect().width, h: a.getBoundingClientRect().height }
      })
    )
    for (const m of medidas) {
      expect(m.links).toBe(1)
      expect(Math.abs(m.li - m.a)).toBeLessThanOrEqual(1)
      expect(m.h).toBeGreaterThanOrEqual(44)
    }
    const hrefs = await linhas.locator("a").evaluateAll((as) => as.map((a) => a.getAttribute("href")))
    expect(hrefs[0]).toBe("/mundo")
  })

  test("alvos de toque ≥ 44px dentro do <main>", async ({ page }) => {
    await abrirHome(page)
    // Os alvos do cabeçalho e do rodapé são da P4; aqui vale só o conteúdo da home.
    const doMain = await page.locator("main a, main button").evaluateAll((els) =>
      els
        .filter((el) => getComputedStyle(el).display !== "none" && el.getAttribute("tabindex") !== "-1")
        .map((el) => el.getBoundingClientRect())
        .filter((r) => r.width > 0 && (r.width < 44 || r.height < 44)).length
    )
    expect(doMain).toBe(0)
  })

  test("sem rolagem horizontal de 320 a 1920px", async ({ page }) => {
    for (const largura of LARGURAS_OVERFLOW) {
      await page.setViewportSize({ width: largura, height: 900 })
      await abrirHome(page)
      expect(await excessoHorizontal(page), `largura ${largura}`).toBe(0)
    }
  })
})

test.describe("Tarefas da §4", () => {
  test("tarefa 1 · primeira leitura em 1 toque, sem campos", async ({ page }) => {
    await abrirHome(page)
    const { toques, campos } = await countTaps(page, async (t) => {
      await t.tocar(page.getByRole("link", { name: "Começar pelo Mundo", exact: true }))
    })
    await page.waitForURL(/\/mundo/, { waitUntil: "commit" })
    await expect(page.locator("main p").first()).toBeVisible()
    expect(toques).toBe(1)
    expect(campos).toBe(0)
    expect(page.url()).not.toContain("/entrar")
  })

  test("tarefa 2 · retomar em 1 toque", async ({ page }) => {
    await abrirHome(page, { slug: "livro/03", paragrafo: "p-12", pct: 0.3, audioT: null, atualizadoEm: new Date().toISOString() })
    const { toques } = await countTaps(page, async (t) => {
      await t.tocar(page.getByRole("link", { name: /^Continuar: / }))
    })
    await page.waitForURL(/\/livro\/03/, { waitUntil: "commit" })
    expect(toques).toBe(1)
  })

  test("tarefa 10 · ficha de personagem em até 2 toques", async ({ page, request }) => {
    const mundo = await request.get("/mundo")
    test.skip(mundo.status() === 404, "depende da página /mundo (P3)")
    await abrirHome(page)
    const { toques } = await countTaps(page, async (t) => {
      await t.tocar(page.locator("section[aria-labelledby='comece-titulo'] a[href='/mundo']"))
      await page.waitForURL(/\/mundo/)
      await t.tocar(page.locator("a[href^='/personagens/']").first())
    })
    await page.waitForURL(/\/personagens\//)
    expect(toques).toBeLessThanOrEqual(2)
  })

  test("teclado · 'Pular para o texto' é o primeiro focável", async ({ page, browserName }) => {
    // No WebKit a ordem de Tab depende da preferência "Tab destaca links" do Safari.
    test.skip(browserName === "webkit", "Tab do WebKit não percorre links por padrão")
    await abrirHome(page)
    await page.keyboard.press("Tab")
    await expect(page.locator(":focus")).toHaveText("Pular para o texto")
  })
})
