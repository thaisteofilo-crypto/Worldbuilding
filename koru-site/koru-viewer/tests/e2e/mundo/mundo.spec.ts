import { expect, test, type Page } from "@playwright/test"

import { countTaps } from "../_helpers/count-taps"
import { excessoHorizontal } from "../_helpers/measure"
import { esperarSemViolacoes } from "../_helpers/axe"
import { ehMobile } from "../_helpers/viewports"

/*
 * P3 · Mundo: MUN-01 a MUN-05 e LEI-08 (tarefas 8, 10, 11, 13 e 14 da §4).
 * Roda contra `next dev` com KORU_OFFLINE=1 (amostras da galeria e exemplos
 * de perguntas) ou contra E2E_BASE_URL.
 */

const PERSONAGENS = ["temiku", "amara", "oruku", "beku", "obaru", "kemdi", "temi", "orike", "kairo"]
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

/** Verificações de diálogo de A11Y-05 com o foco no gatilho. */
async function conferirDialogo(page: Page, gatilho: ReturnType<Page["locator"]>) {
  await expect(gatilho).toHaveAttribute("aria-expanded", "true")
  await expect(gatilho).toHaveAttribute("aria-controls", /.+/)
  const dialogo = page.getByRole("dialog")
  await expect(dialogo).toBeVisible()
  await expect(dialogo).toHaveAttribute("aria-modal", "true")
  await expect(dialogo).toHaveAttribute("aria-labelledby", /.+/)
  expect(await dialogo.evaluate((d) => d.contains(document.activeElement))).toBe(true)
  for (let i = 0; i < 20; i++) await page.keyboard.press("Tab")
  expect(await dialogo.evaluate((d) => d.contains(document.activeElement))).toBe(true)
  await page.keyboard.press("Escape")
  await expect(dialogo).toBeHidden()
  await expect(gatilho).toBeFocused()
}

test.describe("MUN-03 · /mundo", () => {
  test("índice único, ≤ 36 focáveis no corpo, sem rolagem lateral", async ({ page }) => {
    await page.goto("/mundo")
    await expect(page.getByRole("heading", { level: 1, name: "Bíblia do Mundo" })).toBeVisible()
    // R7 (M7-HIE-01): Bíblia → Regras → Personagens, cada bloco com h2 visível.
    const h2 = await page.locator("[data-slot=leitura-corpo] section > h2").allTextContents()
    expect(h2.map((t) => t.trim())).toEqual(["Partes da Bíblia", "As 13 regras", "Personagens"])
    // Galeria removida por decisão da autora (MUN-04 N/A).
    await expect(page.getByRole("heading", { name: /Galeria/ })).toHaveCount(0)
    // M7-PAR-05: 1 parada por card de parte e por regra, mais busca e pílulas.
    const focaveisNoCorpo = await page
      .locator("[data-slot=leitura-corpo]")
      .locator("a[href], button:not([disabled]), input, summary, [tabindex]:not([tabindex='-1'])")
      .evaluateAll((els) => els.filter((e) => e.getBoundingClientRect().width > 0).length)
    expect(focaveisNoCorpo).toBeLessThanOrEqual(36)
    // As partes da bíblia seguem em ordem, à vista (cards, sem controle extra).
    const partes = await page
      .locator('[data-slot=biblia-cards] a[href^="/biblia/"]')
      .evaluateAll((as) => as.map((a) => a.getAttribute("href")))
    expect(partes).toEqual(PARTES.map((p) => `/biblia/${p}`))
    expect(await excessoHorizontal(page)).toBe(0)
    await esperarSemViolacoes(page, { excluir: ["[data-slot=ilustracao]"] })
  })

  test("tarefa 10: ficha a partir de /mundo em 1 toque", async ({ page }) => {
    for (const slug of ["amara", "orike", "kairo"]) {
      await page.goto("/mundo")
      const { toques } = await countTaps(page, async (t) => {
        await t.tocar(page.locator(`a[href="/personagens/${slug}"]`).first())
      })
      await expect(page).toHaveURL(new RegExp(`/personagens/${slug}$`))
      expect(toques).toBe(1)
    }
  })
})

test.describe("MUN-03 · bíblia no esqueleto de leitura", () => {
  for (const parte of PARTES) {
    test(`tabelas rotuladas e página sem rolagem lateral: ${parte}`, async ({ page }) => {
      await page.goto(`/biblia/${parte}`)
      expect(await excessoHorizontal(page)).toBe(0)
      const tabelas = await page.locator("article table").evaluateAll((ts) =>
        ts.map((t) => {
          const r = t.parentElement
          return Boolean(r?.matches('[role="region"][aria-label][tabindex="0"]'))
        })
      )
      expect(tabelas.every(Boolean)).toBe(true)
      // landmark-unique: cada região de tabela com rótulo próprio.
      const rotulos = await page.locator('article [role="region"]').evaluateAll((rs) => rs.map((r) => r.getAttribute("aria-label")))
      expect(rotulos.length).toBe(new Set(rotulos).size)
      expect(await page.locator("article th:not([scope])").count()).toBe(0)
      // LEI-08: no máximo uma marcação por termo
      const marcas = await page.locator("[data-glossario-termo]").evaluateAll((ms) =>
        ms.map((m) => (m as HTMLElement).dataset.glossarioTermo)
      )
      expect(marcas.length).toBe(new Set(marcas).size)
      // LEI-03: Próximo de N para N+1, a última para Mundo
      const proximo = page.locator('section[aria-label="Fim do texto"] a').first()
      const i = PARTES.indexOf(parte)
      await expect(proximo).toHaveAttribute("href", i === PARTES.length - 1 ? "/mundo" : `/biblia/${PARTES[i + 1]}`)
    })
  }
})

test.describe("MUN-02 · fichas", () => {
  test("primeira dobra enxuta, details fechados, vocabulário quadrúpede", async ({ page }) => {
    for (const slug of PERSONAGENS) {
      await page.goto(`/personagens/${slug}`)
      const ficha = page.locator("[data-slot=ficha]")
      await expect(ficha.getByRole("heading", { level: 1 })).toBeVisible()
      expect(await ficha.locator("details[open]").count()).toBe(0)
      const texto = (await ficha.textContent()) ?? ""
      expect(texto).not.toMatch(/(^|[^\p{L}])(m[ãa]os?|palmas?|antebra[çc]os?)(?![\p{L}])/iu)
      expect(texto).not.toMatch(/Especie|Conexoes/)
      if (slug === "oruku") expect(await ficha.locator("img").count()).toBe(0)
      if (ehMobile(page)) {
        const topoDetalhes = await ficha.locator("details").first().evaluate((d) => d.getBoundingClientRect().top)
        expect(topoDetalhes).toBeGreaterThanOrEqual(await page.evaluate(() => innerHeight))
      }
    }
  })

  test("tarefa 11: conto a partir da ficha em 1 toque", async ({ page }) => {
    await page.goto("/personagens/amara")
    const { toques } = await countTaps(page, async (t) => {
      await t.tocar(page.getByRole("link", { name: "Ler o conto de Amara" }))
    })
    await expect(page).toHaveURL(/\/contos\/amara$/, { timeout: 60_000 })
    expect(toques).toBe(1)
  })
})

test.describe("LEI-08 · glossário", () => {
  test("tarefa 8: 5 termos abrem sem navegar, sheet ≤ 40%, Esc devolve o foco", async ({ page }) => {
    await page.goto("/biblia/parte-05")
    // Os termos são trocados na hidratação: espera a página assentar.
    await page.waitForLoadState("networkidle")
    const url = page.url()
    const termos = page.locator("[data-glossario-termo]")
    expect(await termos.count()).toBeGreaterThanOrEqual(5)
    for (let i = 0; i < 5; i++) {
      const termo = termos.nth(i)
      await termo.scrollIntoViewIfNeeded()
      await termo.focus()
      await page.keyboard.press("Enter")
      const dialogo = page.getByRole("dialog")
      await expect(dialogo).toBeVisible()
      await expect(dialogo.getByRole("link", { name: "Ver no Mundo" })).toBeVisible()
      if (ehMobile(page)) {
        const altura = await dialogo.evaluate((d) => d.getBoundingClientRect().height / innerHeight)
        expect(altura).toBeLessThanOrEqual(0.4)
      }
      expect(page.url()).toBe(url)
      await conferirDialogo(page, termo)
    }
  })
})

test.describe("MUN-04 · galeria (N/A: removida por decisão da autora)", () => {
  test("/galeria responde 404 e nenhuma navegação aponta para ela", async ({ page, request }) => {
    expect((await request.get("/galeria", { maxRedirects: 0 })).status()).toBe(404)
    for (const rota of ["/", "/mundo"]) {
      await page.goto(rota)
      await expect(page.locator('a[href="/galeria"], a[href^="/galeria/"]')).toHaveCount(0)
    }
  })
})

test.describe("MUN-05 · perguntas ao mundo", () => {
  test("/conversar responde 308", async ({ request }) => {
    const r = await request.get("/conversar", { maxRedirects: 0 })
    expect(r.status()).toBe(308)
    expect(r.headers()["location"]).toMatch(/\/perguntas-ao-mundo$/)
  })

  test("campo no topo, acordeão sem contadores e sem chat flutuante", async ({ page }) => {
    await page.goto("/perguntas-ao-mundo")
    const campo = page.getByLabel("Pergunte ao mundo")
    await expect(campo).toBeVisible()
    await expect(page.getByRole("button", { name: "Enviar" })).toBeVisible()
    const lista = page.locator("[data-slot=accordion]")
    test.skip((await lista.count()) === 0, "nenhuma pergunta aprovada neste servidor (sem banco)")
    const texto = (await lista.textContent()) ?? ""
    expect(texto).not.toMatch(/\d+\s*(mensage|pergunta|resposta)/i)
    expect(await page.locator("[data-slot=koru-chat], [aria-label*='chat' i]").count()).toBe(0)
    const gatilho = page.locator("[data-slot=accordion-trigger]").first()
    await gatilho.focus()
    await page.keyboard.press("Enter")
    await expect(gatilho).toHaveAttribute("aria-expanded", "true")
    await esperarSemViolacoes(page)
  })

  test("conversa nova: guardada oculta, fora do público até aprovar; aprovada, aparece", async ({ page }, info) => {
    test.setTimeout(90_000)
    // Pergunta única pela UI: se a moderação falhasse, ela apareceria no acordeão.
    // Marca só com letras: mesmo se vazasse, não traria dígitos à lista pública.
    const marca = Date.now().toString(36).replace(/\d/g, (d) => "abcdefghij"[Number(d)])
    const pergunta = `Moderação ${info.project.name.replace(/\d/g, "")} ${marca}: o que guarda o Bomi Veh?`
    await page.goto("/perguntas-ao-mundo")
    await page.waitForLoadState("networkidle")
    await page.getByLabel("Pergunte ao mundo").fill(pergunta)
    const resposta = page.waitForResponse((r) => r.url().includes("/api/koru-chat") && r.request().method() === "POST")
    await page.getByRole("button", { name: "Enviar" }).click()
    const r = await resposta
    test.skip(r.status() !== 200, `o chat respondeu ${r.status()} neste servidor (sem IA nem modo offline)`)
    const { id } = (await r.json().catch(() => ({}))) as { id?: string }
    test.skip(Boolean(id?.startsWith("offline-")), "modo offline: a pergunta é guardada, mas o mundo não responde (estado de silêncio)")
    await expect(page.getByText("só aparece nesta página depois que a autora aprovar")).toBeVisible()

    // Antes da aprovação: nem na lista, nem pela URL direta.
    await page.goto("/perguntas-ao-mundo")
    await expect(page.getByLabel("Pergunte ao mundo")).toBeVisible()
    await expect(page.getByText(pergunta)).toHaveCount(0)
    if (id) {
      await page.goto(`/perguntas-ao-mundo/${id}`)
      await expect(page.getByText(pergunta)).toHaveCount(0)
    }

    // Aprovar no admin (offline abre sem login; em produção exige a autora).
    await page.goto("/admin/arquivo/conversas")
    test.skip(new URL(page.url()).pathname === "/entrar", "admin exige login neste servidor")
    await page.getByRole("button", { name: `Aprovar: ${pergunta}` }).click()
    await expect(page.getByText("Aprovada. Já aparece no site.")).toBeVisible()

    try {
      await page.goto("/perguntas-ao-mundo")
      await expect(page.getByText(pergunta).first()).toBeVisible()
      if (id) {
        await page.goto(`/perguntas-ao-mundo/${id}`)
        await expect(page.getByText(pergunta).first()).toBeVisible()
      }
    } finally {
      // Limpeza: a conversa de teste volta a ficar oculta (não fica pública).
      await page.goto("/admin/arquivo/conversas")
      await page.getByRole("button", { name: `Ocultar: ${pergunta}` }).click()
      await expect(page.getByText("Ocultada.")).toBeVisible()
    }
    await page.goto("/perguntas-ao-mundo")
    await expect(page.getByText(pergunta)).toHaveCount(0)
    const lista = (await page.locator("main").textContent()) ?? ""
    expect(lista).not.toMatch(/Moderação/)
  })

  test("sem resposta em 15 s, a espera vira erro com Tentar de novo", async ({ page }) => {
    test.setTimeout(60_000)
    await page.clock.install()
    await page.route("**/api/koru-chat", () => {
      /* nunca responde */
    })
    await page.goto("/perguntas-ao-mundo")
    await page.waitForLoadState("networkidle")
    await page.getByLabel("Pergunte ao mundo").fill("De onde vem a luz?")
    await page.getByRole("button", { name: "Enviar" }).click()
    // Texto e tempo de components/perguntas/pergunte.tsx (TEMPO_LIMITE_MS = 15 s).
    await expect(page.getByText("Procurando a resposta").first()).toBeVisible()
    await page.clock.runFor(15_500)
    await expect(page.getByText("A resposta demorou demais. Sua pergunta continua no campo.")).toBeVisible()
    await expect(page.getByRole("button", { name: "Tentar de novo" })).toBeVisible()
  })

  test("acordeão aberto sem violações axe (A11Y-04/05)", async ({ page }) => {
    await page.goto("/perguntas-ao-mundo")
    const gatilho = page.locator("[data-slot=accordion-trigger]").first()
    test.skip((await gatilho.count()) === 0, "nenhuma pergunta aprovada neste servidor (sem banco)")
    await gatilho.click()
    await expect(gatilho).toHaveAttribute("aria-expanded", "true")
    await expect(page.locator("[data-slot=accordion-content]").first()).toBeVisible()
    await esperarSemViolacoes(page)
  })
})
