import { expect, test, type Page } from "@playwright/test"

import { criarContador } from "../_helpers/count-taps"
import { esperarSemViolacoes } from "../_helpers/axe"

/*
 * P4 · Busca e navegação: NAV-01, MUN-06 (tarefa 12), HEU-02, A11Y-05
 * (menu e busca), A11Y-09 (/entrar).
 */

const mobile = (page: Page) => (page.viewportSize()?.width ?? 1440) < 768

test.describe("NAV-01 · cabeçalho, menu e rotas internas", () => {
  test("cabeçalho padrão: ≤ 3 portas, 1 ação de conta, aria-current, sem itálico", async ({ page }) => {
    await page.goto("/galeria")
    const header = page.locator("header[data-slot=site-header]")
    await expect(header).toHaveAttribute("data-modo", "padrao")
    if (!mobile(page)) {
      const portas = header.getByRole("navigation", { name: "Principal" }).getByRole("link")
      await expect(portas).toHaveCount(3)
      await expect(header.locator("[aria-current=page]")).toHaveText("Mundo")
    }
    const italico = await header.locator("a, button").evaluateAll((els) =>
      els.some((e) => getComputedStyle(e).fontStyle === "italic")
    )
    expect(italico).toBe(false)
    await expect(header.getByRole("link", { name: "Entrar" })).toBeVisible()
  })

  test("leitura usa o cabeçalho compacto (marca, menu, conta)", async ({ page }) => {
    await page.goto("/livro/01")
    const header = page.locator("header[data-slot=site-header]")
    await expect(header).toHaveAttribute("data-modo", "compacto")
    await expect(header.getByRole("navigation", { name: "Principal" })).toHaveCount(0)
    await expect(header.getByRole("button", { name: "Menu" })).toBeVisible()
  })

  test("menu: diálogo escuro, 3 grupos, ≤ 9 itens, busca no topo, Esc devolve o foco", async ({ page }) => {
    // No desktop o menu só existe no cabeçalho compacto (leituras).
    await page.goto(mobile(page) ? "/galeria" : "/livro/01")
    // Com o diálogo aberto o cabeçalho fica inert: localizar por CSS.
    const gatilho = page.locator("header button[aria-haspopup=dialog]")
    await gatilho.click()
    const dialogo = page.getByRole("dialog", { name: "Menu" })
    await expect(dialogo).toBeVisible()
    await expect(gatilho).toHaveAttribute("aria-expanded", "true")
    await expect(dialogo.getByRole("combobox")).toBeVisible()
    await expect(dialogo.locator("nav [role=group]")).toHaveCount(3)
    const itens = dialogo.locator("nav a")
    expect(await itens.count()).toBeLessThanOrEqual(9)
    await expect(dialogo.locator("[aria-current=page]")).toHaveText(mobile(page) ? "Galeria" : "Livro")
    expect(await dialogo.evaluate((d) => d.contains(document.activeElement))).toBe(true)
    for (let i = 0; i < 20; i++) await page.keyboard.press("Tab")
    expect(await dialogo.evaluate((d) => d.contains(document.activeElement))).toBe(true)
    await page.keyboard.press("Escape")
    await expect(dialogo).toBeHidden()
    await expect(gatilho).toBeFocused()
  })

  for (const rota of ["/workflow", "/briefing"]) {
    test(`${rota} não responde como página pública`, async ({ request }) => {
      const r = await request.get(rota)
      expect(r.status()).toBe(404)
    })
  }
})

test.describe("MUN-06 · busca em até 3 toques", () => {
  test("tarefa 12: de uma leitura até abrir o resultado Bomi Veh", async ({ page }) => {
    await page.goto("/livro/01")
    const t = criarContador(page)
    if (mobile(page)) {
      await t.tocar(page.locator("header").getByRole("button", { name: /menu/i }))
      await t.tocar(page.getByRole("combobox"))
    } else {
      await t.tecla(page, "/")
    }
    await t.preencher(page.getByRole("combobox"), "bomi veh")
    const opcao = page.getByRole("option", { name: /Bomi Veh/ }).first()
    await expect(opcao).toBeVisible()
    await t.tocar(opcao)
    await expect(page).toHaveURL(/glossario-de-koru/)
    expect(t.toques).toBeLessThanOrEqual(mobile(page) ? 3 : 2)
  })

  test("teclado: setas percorrem e Enter abre", async ({ page }) => {
    test.skip(mobile(page), "Atalho de teclado é do desktop")
    await page.goto("/galeria")
    await page.keyboard.press("Control+k")
    const campo = page.getByRole("combobox")
    await expect(campo).toBeFocused()
    await campo.fill("amara")
    await expect(page.getByRole("option").first()).toBeVisible()
    await page.keyboard.press("ArrowDown")
    await expect(campo).toHaveAttribute("aria-activedescendant", /opcao-0/)
    await esperarSemViolacoes(page, { incluir: "[role=dialog]" })
    await page.keyboard.press("Enter")
    await expect(page).not.toHaveURL(/galeria/)
  })

  test("estado vazio tem 1 frase com sugestão", async ({ page }) => {
    await page.goto("/galeria")
    if (mobile(page)) {
      await page.locator("header").getByRole("button", { name: /menu/i }).click()
    } else {
      await page.keyboard.press("/")
    }
    await page.getByRole("combobox").fill("xyzzq")
    await expect(page.getByText(/Nada encontrado para .+ Tente/)).toBeVisible()
  })

  test("API responde em menos de 300ms (p95 de 50 consultas)", async ({ request }) => {
    const tempos: number[] = []
    for (let i = 0; i < 50; i++) {
      const t0 = Date.now()
      const r = await request.get(`/api/search?q=${["bomi", "luz", "amara", "akwu", "teto"][i % 5]}`)
      expect(r.ok()).toBe(true)
      tempos.push(Date.now() - t0)
    }
    tempos.sort((a, b) => a - b)
    expect(tempos[47]).toBeLessThan(300)
  })
})

test.describe("HEU-02 · telas globais", () => {
  test("404 com 1 frase e 1 ação", async ({ page }) => {
    const r = await page.goto("/caminho-que-nao-existe")
    expect(r?.status()).toBe(404)
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/não existe/)
    await expect(page.locator("main").getByRole("link")).toHaveCount(1)
  })

  test("manutenção abre sem banco e lista textos", async ({ page }) => {
    await page.goto("/manutencao")
    await expect(page.getByRole("heading", { level: 1 })).toContainText("manutenção")
    expect(await page.locator("main ul a").count()).toBeGreaterThan(3)
  })
})

test.describe("A11Y-09 · /entrar", () => {
  test("campos rotulados, 16px, autocomplete e erro anunciado", async ({ page }) => {
    await page.goto("/entrar")
    const email = page.getByLabel("E-mail")
    const senha = page.getByLabel("Senha")
    await expect(email).toHaveAttribute("autocomplete", "username")
    await expect(senha).toHaveAttribute("autocomplete", "current-password")
    expect(await email.evaluate((e) => getComputedStyle(e).fontSize)).toBe("16px")
    await page.getByRole("button", { name: "Entrar" }).click()
    await expect(page.getByRole("alert").first()).toBeVisible()
    await expect(email).toHaveAttribute("aria-invalid", "true")
    await expect(page.getByText(/Contamos as leituras/)).toBeVisible()
    await expect(page.getByRole("checkbox", { name: "Não contar minhas leituras" })).toBeVisible()
    await esperarSemViolacoes(page)
  })
})
