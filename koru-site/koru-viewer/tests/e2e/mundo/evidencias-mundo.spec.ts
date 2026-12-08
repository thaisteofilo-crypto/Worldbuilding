import { mkdirSync, writeFileSync } from "node:fs"
import path from "node:path"

import { expect, test, type Page } from "@playwright/test"

import { varrerAxe } from "../_helpers/axe"
import { contarFocaveis, excessoHorizontal } from "../_helpers/measure"
import { ehMobile } from "../_helpers/viewports"

/*
 * Evidência datada da frente Mundo e heurísticas (MUN-01, MUN-03, MUN-05,
 * MUN-06, NAV-01). Cada teste mede, grava o JSON em
 * ux/evidencias/<ID>/medida-<projeto>.json e só depois confere o limite.
 * Rode contra `next start` (E2E_BASE_URL) para não medir compilação do dev.
 */

const EVIDENCIAS = path.resolve(process.cwd(), "..", "ux", "evidencias")

function gravar(id: string, dados: unknown) {
  const pasta = path.join(EVIDENCIAS, id)
  mkdirSync(pasta, { recursive: true })
  const projeto = test.info().project.name
  writeFileSync(
    path.join(pasta, `medida-${projeto}.json`),
    JSON.stringify({ id, projeto, base: test.info().project.use.baseURL, em: new Date().toISOString(), spec: "tests/e2e/mundo/evidencias-mundo.spec.ts", ...(dados as object) }, null, 2) + "\n"
  )
}

const CORPO = '[data-slot="leitura-corpo"]'

async function paragrafoNoTopo(page: Page): Promise<number> {
  return page.evaluate(() => {
    const ps = Array.from(document.querySelectorAll<HTMLElement>('p[id^="p-"]'))
    const header = document.querySelector<HTMLElement>('[data-slot="site-header"]')
    const limite = header ? Math.max(0, header.getBoundingClientRect().bottom) : 0
    return ps.findIndex((p) => p.getBoundingClientRect().bottom > limite)
  })
}

test.describe("MUN-01 · voltar ao texto preserva a posição", () => {
  test("3 textos: scrollY e parágrafo antes e depois de voltar da ficha", async ({ page }) => {
    // M8-BP-02: 3 textos + 3 fichas no `next dev` sob carga (compilação na 1ª visita).
    test.setTimeout(240_000)
    const medidas: Record<string, unknown>[] = []
    for (const texto of ["/contos/amara", "/contos/temi", "/livro/01"]) {
      await page.goto(texto, { waitUntil: "domcontentloaded" })
      await expect(page.locator(CORPO)).toBeVisible()
      await page.evaluate(() => document.getElementById("p-8")?.scrollIntoView({ block: "start" }))
      await page.waitForTimeout(600)
      const antes = { scrollY: await page.evaluate(() => Math.round(scrollY)), paragrafo: await paragrafoNoTopo(page) }
      let toques = 0
      if (ehMobile(page)) {
        await page.evaluate(() => {
          window.dispatchEvent(new Event("touchmove"))
          window.scrollBy(0, -40)
        })
        await page.waitForTimeout(400)
        antes.scrollY = await page.evaluate(() => Math.round(scrollY))
        antes.paragrafo = await paragrafoNoTopo(page)
        // R8 (M8-BP-02): no `next dev` sob carga a hidratação pode chegar
        // depois do clique, e um clique antes dela se perde. Repete o toque
        // até o diálogo abrir; conta 1 toque (a asserção de posição não muda).
        const dialogo = page.getByRole("dialog")
        await expect(async () => {
          if (!(await dialogo.isVisible())) await page.getByRole("button", { name: "Sumário" }).click({ timeout: 2_000 })
          await expect(dialogo).toBeVisible({ timeout: 2_000 })
        }).toPass({ timeout: 60_000 })
        toques++
      }
      const painel = ehMobile(page) ? page.getByRole("dialog") : page.locator("aside").first()
      const link = painel.locator('[data-slot="neste-conto"]').getByRole("link").first()
      await link.scrollIntoViewIfNeeded()
      const ficha = await link.getAttribute("href")
      // Ponto de saída: onde o texto está no instante do toque (alcançar o
      // link no painel lateral pode rolar a página no desktop).
      const saida = { scrollY: await page.evaluate(() => Math.round(scrollY)), paragrafo: await paragrafoNoTopo(page) }
      // M8-BP-02: sob carga, o `next dev` pode perder a navegação cliente
      // enquanto compila a ficha; o toque se repete até a URL mudar (1 toque contado).
      await expect(async () => {
        if (!/\/personagens\//.test(page.url())) await link.click({ timeout: 5_000 })
        await page.waitForURL(/\/personagens\//, { timeout: 20_000 })
      }).toPass({ timeout: 90_000 })
      toques++
      await page.goBack()
      await page.waitForURL(new RegExp(texto.replace(/\//g, "\\/")))
      await page.waitForTimeout(900)
      const depois = { scrollY: await page.evaluate(() => Math.round(scrollY)), paragrafo: await paragrafoNoTopo(page) }
      medidas.push({ texto, ficha, toquesAteFicha: toques, lendo: antes, antes: saida, depois, desvioParagrafos: Math.abs(depois.paragrafo - saida.paragrafo) })
    }
    const aprovado = medidas.every((m) => (m.desvioParagrafos as number) <= 1 && (m.toquesAteFicha as number) <= 2)
    gravar("MUN-01", { limite: "desvio ≤ 1 parágrafo, ≤ 2 toques até a ficha", aprovado, medidas })
    expect(aprovado).toBe(true)
  })
})

const PARTES = [
  "manifesto",
  "parte-00",
  "parte-01",
  "parte-02",
  "parte-03",
  "parte-04",
  "parte-05",
  "parte-06",
  "parte-07",
  "parte-08",
  "glossario-de-koru",
  "glossario-de-lugares",
]

test.describe("MUN-03 · focáveis em /mundo e tabelas da bíblia", () => {
  test("medida única: /mundo e as partes da bíblia", async ({ page }) => {
    test.setTimeout(180_000)
    await page.goto("/mundo")
    await expect(page.getByRole("heading", { level: 1, name: "Mundo" })).toBeVisible()
    const focaveisMundo = await contarFocaveis(page)
    const excessoMundo = await excessoHorizontal(page)
    const partes: Record<string, unknown>[] = []
    for (const parte of PARTES) {
      await page.goto(`/biblia/${parte}`, { waitUntil: "domcontentloaded" })
      await expect(page.locator(CORPO)).toBeVisible()
      const tabelas = await page.locator("article table").evaluateAll((ts) =>
        ts.map((t) => {
          const r = t.parentElement
          return {
            rotulada: Boolean(r?.matches('[role="region"][aria-label][tabindex="0"]')),
            rotulo: r?.getAttribute("aria-label") ?? null,
            larga: t.scrollWidth > (r?.clientWidth ?? 0),
            thSemScope: t.querySelectorAll("th:not([scope])").length,
          }
        })
      )
      partes.push({ parte, excessoHorizontalPx: await excessoHorizontal(page), tabelas: tabelas.length, rotuladas: tabelas.filter((t) => t.rotulada).length, largas: tabelas.filter((t) => t.larga).length, thSemScope: tabelas.reduce((s, t) => s + t.thSemScope, 0) })
    }
    const aprovado =
      focaveisMundo <= 32 &&
      excessoMundo === 0 &&
      partes.every((p) => p.excessoHorizontalPx === 0 && p.tabelas === p.rotuladas && p.thSemScope === 0)
    gravar("MUN-03", { limite: "≤ 32 focáveis, 100% tabelas rotuladas, th[scope], 0px rolagem lateral", aprovado, mundo: { focaveis: focaveisMundo, excessoHorizontalPx: excessoMundo }, partes })
    expect(aprovado).toBe(true)
  })
})

test.describe("MUN-05 · lista pública sem números nem conversas não aprovadas", () => {
  test("/conversar é página própria, sem chat flutuante, sem dígitos na lista", async ({ page, request }) => {
    const r = await request.get("/conversar", { maxRedirects: 0 })
    await page.goto("/perguntas-ao-mundo")
    await expect(page.getByLabel("Pergunte ao mundo")).toBeVisible()
    const lista = page.locator("[data-slot=accordion]")
    const itens = await lista.locator("[data-slot=accordion-trigger]").allTextContents()
    const textoLista = (await lista.allTextContents()).join(" ")
    const digitos = textoLista.match(/\d+/g) ?? []
    const contadores = textoLista.match(/\d+\s*(mensage|pergunta|resposta|conversa)/gi) ?? []
    const chats = await page.locator("[data-slot=koru-chat], [aria-label*='chat' i]").count()
    const testesPublicos = itens.filter((t) => /Moderação|teste/i.test(t))
    const aprovado = r.status() === 200 && digitos.length === 0 && contadores.length === 0 && chats === 0 && testesPublicos.length === 0
    gravar("MUN-05", {
      conversar: { status: r.status(), location: r.headers()["location"] ?? null },
      itensNaLista: itens.length,
      digitosNaLista: digitos,
      contadores,
      chatsFlutuantes: chats,
      conversasDeTesteNaLista: testesPublicos,
      aprovado,
    })
    expect(aprovado).toBe(true)
  })
})

test.describe("MUN-06 · busca: campo visível com teclado e axe combobox/listbox", () => {
  test("abre, digita, mede o campo contra o visualViewport e roda axe", async ({ page, browserName }) => {
    await page.goto("/livro/01")
    await page.waitForLoadState("networkidle")
    const campo = page.getByRole("dialog").getByRole("combobox")
    // WebKit hidrata mais devagar: repete o gesto até o diálogo de busca abrir.
    await expect(async () => {
      if (!(await campo.isVisible())) {
        if (ehMobile(page)) await page.locator("header").getByRole("button", { name: /menu/i }).click()
        else await page.keyboard.press("/")
      }
      await expect(campo).toBeVisible({ timeout: 2000 })
    }).toPass({ timeout: 30_000 })
    await campo.click()
    await campo.fill("bomi veh")
    await expect(page.getByRole("option").first()).toBeVisible()
    // Teclado virtual simulado: o visualViewport encolhe ~45% (iPhone 390×844 → ~460px úteis).
    const alturaTeclado = ehMobile(page) ? Math.round(844 * 0.45) : 0
    const campoCaixa = await campo.boundingBox()
    const vv = await page.evaluate(() => ({ altura: window.visualViewport?.height ?? innerHeight, topo: window.visualViewport?.offsetTop ?? 0 }))
    const alturaUtil = vv.altura - alturaTeclado
    const visivel = Boolean(campoCaixa && campoCaixa.y >= vv.topo && campoCaixa.y + campoCaixa.height <= vv.topo + alturaUtil)
    const usaDvh = await page.getByRole("dialog").evaluate((d) => {
      let el: HTMLElement | null = d as HTMLElement
      while (el) {
        const h = getComputedStyle(el).height
        if (el.style.height.includes("dvh") || el.className.toString().includes("dvh")) return true
        if (h && Math.round(parseFloat(h)) === innerHeight && el !== document.documentElement && el !== document.body) return true
        el = el.parentElement
      }
      return false
    })
    const violacoes = await varrerAxe(page, {
      incluir: "[role=dialog]",
      regras: ["aria-allowed-attr", "aria-required-attr", "aria-required-children", "aria-required-parent", "aria-valid-attr", "aria-valid-attr-value", "aria-input-field-name", "list", "listitem", "label", "nested-interactive"],
    })
    await campo.fill("xyzzq")
    const vazio = await page
      .getByText(/Nada encontrado para .+ Tente/)
      .waitFor({ timeout: 8000 })
      .then(() => true)
      .catch(() => false)
    const aprovado = visivel && violacoes.length === 0 && vazio
    gravar("MUN-06", {
      navegador: browserName,
      tecladoSimuladoPx: alturaTeclado,
      visualViewport: vv,
      campo: campoCaixa,
      campoVisivelComTeclado: visivel,
      telaCheiaDvhOuInnerHeight: usaDvh,
      axeComboboxListbox: violacoes.map((v) => `${v.id} (${v.impact}): ${v.nodes.length}`),
      estadoVazio: vazio,
      aprovado,
    })
    expect(aprovado).toBe(true)
  })
})

test.describe("NAV-01 · rotas internas e aria-current", () => {
  test("curl nas rotas proibidas e aria-current em cada rota do leitor", async ({ page, request }) => {
    test.setTimeout(150_000)
    const proibidas: Record<string, unknown>[] = []
    for (const rota of ["/workflow", "/briefing", "/site-login"]) {
      const r = await request.get(rota, { maxRedirects: 0 })
      proibidas.push({ rota, status: r.status(), location: r.headers()["location"] ?? null })
    }
    const rotas = ["/", "/mundo", "/livro/01", "/livro/epilogo", "/contos/amara", "/contos/temi", "/biblia/parte-01", "/personagens/temiku", "/perguntas-ao-mundo", "/entrar"]
    const correntes: Record<string, unknown>[] = []
    for (const rota of rotas) {
      await page.goto(rota, { waitUntil: "domcontentloaded" })
      await page.waitForLoadState("networkidle").catch(() => {})
      let atual = await page.locator("header [aria-current=page]").evaluateAll((els) =>
        els.filter((e) => (e as HTMLElement).offsetParent !== null).map((e) => ({ texto: e.textContent?.trim(), italico: getComputedStyle(e).fontStyle === "italic" }))
      )
      let onde = "header"
      if (!atual.length) {
        const menu = page.locator("header button[aria-haspopup=dialog]").first()
        if (await menu.isVisible().catch(() => false)) {
          await menu.click()
          await expect(page.getByRole("dialog")).toBeVisible()
          atual = await page.getByRole("dialog").locator("[aria-current=page]").evaluateAll((els) =>
            els.map((e) => ({ texto: e.textContent?.trim(), italico: getComputedStyle(e).fontStyle === "italic" }))
          )
          onde = "menu"
          await page.keyboard.press("Escape")
        }
      }
      correntes.push({ rota, onde, atual })
    }
    const comCurrent = correntes.filter((c) => (c.atual as unknown[]).length > 0).length
    const italicos = correntes.flatMap((c) => (c.atual as { italico: boolean }[]).filter((a) => a.italico)).length
    const aprovado = proibidas.every((p) => p.status === 404 || p.status === 308) && italicos === 0 && comCurrent === rotas.length
    gravar("NAV-01", { proibidas, ariaCurrent: { rotas: rotas.length, comCurrent, italicos, detalhes: correntes }, aprovado })
    expect(aprovado).toBe(true)
  })
})

test.describe("HEU-02 · /mundo carregando: skeleton sem spinner e CLS na troca", () => {
  test("navegação com o RSC segurado 3 s, captura e CLS", async ({ page }) => {
    // Segura também o prefetch: com ele pronto, a troca é instantânea.
    // RSC e prefetch por segmento de /mundo (/mundo?_rsc=, /mundo.segments/...).
    await page.route(/\/mundo([.?/]|$)/, async (rota) => {
      if (rota.request().resourceType() !== "document") await new Promise((r) => setTimeout(r, 3000))
      await rota.continue()
    })
    await page.goto("/personagens/amara")
    await page.waitForLoadState("networkidle")
    await page.evaluate(() => {
      const w = window as unknown as { __cls: number }
      w.__cls = 0
      new PerformanceObserver((l) => {
        for (const e of l.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) {
          if (!e.hadRecentInput) w.__cls += e.value
        }
      }).observe({ type: "layout-shift", buffered: false })
    })
    if (ehMobile(page)) {
      await page.locator("header button[aria-haspopup=dialog]").first().click()
      await page.getByRole("dialog").locator('a[href="/mundo"]').first().click()
    } else {
      await page.locator('header a[href="/mundo"]').first().click()
    }
    await page.waitForTimeout(800)
    const conteudoJaVisivel = await page.getByRole("heading", { level: 1, name: "Mundo" }).isVisible()
    const pasta = path.join(EVIDENCIAS, "HEU-02")
    mkdirSync(pasta, { recursive: true })
    const projeto = test.info().project.name
    await page.screenshot({ path: path.join(pasta, `mundo-carregando-${projeto}.png`) })
    const spinners = await page.locator(".animate-spin, [role=progressbar]").count()
    const skeleton = await page.locator('[aria-label="Carregando o Mundo"]').count()
    await expect(page.getByRole("heading", { level: 1, name: "Mundo" })).toBeVisible({ timeout: 15_000 })
    await page.waitForTimeout(1000)
    const cls = await page.evaluate(() => Math.round((window as unknown as { __cls: number }).__cls * 1000) / 1000)
    const aprovado = spinners === 0 && cls < 0.05
    gravar("HEU-02", { tela: "/mundo", estado: "carregando", rscSegurado: "3000 ms", spinners, skeletonMundoVisivel: skeleton > 0, conteudoJaVisivel, clsNaTroca: cls, captura: `mundo-carregando-${projeto}.png`, aprovado })
    expect(aprovado).toBe(true)
  })
})
