import { expect, test, type Page } from "@playwright/test"

import { countTaps } from "../_helpers/count-taps"
import { contarFocaveis, excessoHorizontal } from "../_helpers/measure"
import { LARGURAS_OVERFLOW, VIEWPORTS } from "../_helpers/viewports"

/*
 * P1 · Home / biblioteca: HOME-01, HOME-02 e as tarefas 1, 2 e 10 da §4.
 * Rodar: E2E_BASE_URL=http://localhost:3101 npx playwright test tests/e2e/home
 */

const PRIMARIO = "main [data-slot='button']"

async function abrirHome(page: Page, progresso?: Record<string, unknown>) {
  if (progresso) {
    await page.addInitScript((p) => {
      localStorage.setItem(`koru:progresso:${p.slug}`, JSON.stringify(p))
    }, progresso)
  }
  await page.goto("/")
  await page.waitForLoadState("networkidle")
}

/** Botões com estilo primário (pílula preta) visíveis na primeira dobra do <main>. */
async function primariosNaDobra(page: Page) {
  return page.evaluate(() => {
    const achados: { texto: string; bottom: number }[] = []
    for (const el of Array.from(document.querySelectorAll<HTMLElement>("main a, main button"))) {
      const s = getComputedStyle(el)
      const r = el.getBoundingClientRect()
      if (r.width === 0 || r.height === 0 || r.top >= innerHeight) continue
      if (s.backgroundColor === "rgb(0, 0, 0)") achados.push({ texto: el.textContent?.trim() ?? "", bottom: r.bottom })
    }
    return { achados, altura: innerHeight }
  })
}

test.describe("HOME-01 · primeira dobra", () => {
  for (const nome of ["pequeno", "mobile"] as const) {
    test(`1 ação primária visível sem rolar em ${VIEWPORTS[nome].width}×${VIEWPORTS[nome].height}`, async ({ page }) => {
      await page.setViewportSize(VIEWPORTS[nome])
      await abrirHome(page)
      const { achados, altura } = await primariosNaDobra(page)
      expect(achados).toHaveLength(1)
      expect(achados[0].texto).toBe("Começar a ler")
      expect(achados[0].bottom).toBeLessThan(altura)
      await expect(page.getByRole("heading", { level: 1 })).toBeInViewport()
      await expect(page.locator("main [data-slot='ilustracao']")).toBeInViewport()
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
    // A obra lida ganha o selo no índice.
    await expect(page.getByRole("link", { name: /^Amara/ }).getByText("lido")).toBeVisible()
  })
})

test.describe("HOME-02 · carrossel e índice", () => {
  test("no máximo 25 focáveis", async ({ page }) => {
    await abrirHome(page)
    expect(await contarFocaveis(page)).toBeLessThanOrEqual(25)
  })

  test("carrossel sem clones, sem vazamento e sem autoplay", async ({ page }) => {
    await abrirHome(page)
    const trilho = page.locator("section[aria-labelledby='comece-titulo'] ul")
    const hrefs = await trilho.locator("a").evaluateAll((as) => as.map((a) => a.getAttribute("href")))
    expect(hrefs.length).toBeGreaterThanOrEqual(4)
    expect(hrefs.length).toBeLessThanOrEqual(5)
    expect(new Set(hrefs).size).toBe(hrefs.length)
    expect(await trilho.locator("[aria-hidden='true'] a, a[aria-hidden='true']").count()).toBe(0)
    expect(await excessoHorizontal(page)).toBe(0)
    const antes = await trilho.evaluate((el) => el.scrollLeft)
    await page.waitForTimeout(10_000)
    expect(await trilho.evaluate((el) => el.scrollLeft)).toBe(antes)
    // Setas só a partir de 992px.
    const setas = page.locator("section[aria-labelledby='comece-titulo'] header button")
    const largura = page.viewportSize()!.width
    const rola = await trilho.evaluate((el) => el.scrollWidth > el.clientWidth + 1)
    const visiveis = await setas.filter({ visible: true }).count()
    if (largura < 992 || !rola) expect(visiveis).toBe(0)
    else expect(visiveis).toBe(2)
  })

  test("índice: 1 linha por obra, linha inteira clicável, só bolinha e título no mobile", async ({ page }) => {
    await abrirHome(page)
    const linhas = page.locator("section[aria-labelledby='indice-titulo'] li")
    const n = await linhas.count()
    expect(n).toBe(11) // O Livro + 9 contos + Mundo
    const titulos = await linhas.locator("a").evaluateAll((as) => as.map((a) => a.textContent ?? ""))
    expect(titulos[0]).toContain("O Livro")
    expect(titulos[n - 1]).toContain("Mundo")
    const medidas = await linhas.evaluateAll((lis) =>
      lis.map((li) => {
        const a = li.querySelector("a")!
        return { links: li.querySelectorAll("a").length, li: li.getBoundingClientRect().width, a: a.getBoundingClientRect().width }
      })
    )
    for (const m of medidas) {
      expect(m.links).toBe(1)
      expect(Math.abs(m.li - m.a)).toBeLessThanOrEqual(1)
    }
    const forma = linhas.first().locator("a > span[aria-hidden='true']")
    const display = await forma.evaluate((el) => getComputedStyle(el).display)
    if (page.viewportSize()!.width < 768) expect(display).toBe("none")
    else expect(display).not.toBe("none")
    // Sem números no índice.
    expect(titulos.join(" ")).not.toMatch(/\d/)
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
      await t.tocar(page.getByRole("link", { name: "Começar a ler", exact: true }))
    })
    await page.waitForURL(/\/livro\/01/, { waitUntil: "commit" })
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
      await t.tocar(page.getByRole("link", { name: /^Mundo/ }).last())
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
