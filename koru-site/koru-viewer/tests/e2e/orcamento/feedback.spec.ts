import { expect, test, type Page, type Request } from "@playwright/test"

/*
 * HEU-01 · Feedback de toda ação assíncrona. Para cada ação (entrar,
 * perguntar, criar/salvar, publicar, áudio) três provas:
 *  1. rede lenta (resposta segurada 2s, o "Slow 3G" do critério): o
 *     indicador de ocupado (aria-busy) aparece em ≤ 100ms após o toque;
 *  2. duplo clique: sai 1 só requisição;
 *  3. erro 500 forçado: aparece uma mensagem com a próxima ação
 *     (role=alert ou aviso), nunca tela em branco.
 * Roda contra o dev server em KORU_OFFLINE=1 (admin liberado).
 */

const LENTO_MS = 2000

/** Marca o instante do toque e o do 1º aria-busy=true na página. */
async function armarRelogio(page: Page) {
  await page.evaluate(() => {
    const w = window as unknown as { __fb: { toque?: number; ocupado?: number } }
    w.__fb = {}
    document.addEventListener("pointerdown", () => (w.__fb.toque ??= performance.now()), { capture: true })
    new MutationObserver(() => {
      if (w.__fb.toque !== undefined && w.__fb.ocupado === undefined && document.querySelector('[aria-busy="true"]')) {
        w.__fb.ocupado = performance.now()
      }
    }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["aria-busy"] })
  })
}

async function atrasoDoIndicador(page: Page): Promise<number> {
  await expect
    .poll(() => page.evaluate(() => (window as unknown as { __fb: { ocupado?: number } }).__fb.ocupado ?? null))
    .not.toBeNull()
  return page.evaluate(() => {
    const f = (window as unknown as { __fb: { toque: number; ocupado: number } }).__fb
    return f.ocupado - f.toque
  })
}

type Filtro = (r: Request) => boolean

/** Segura as requisições do filtro por LENTO_MS e responde `status` (ou segue). */
async function interceptar(page: Page, filtro: Filtro, status: number | null) {
  const vistas: Request[] = []
  await page.route("**/*", async (rota) => {
    const req = rota.request()
    if (!filtro(req)) return rota.fallback()
    vistas.push(req)
    await new Promise((r) => setTimeout(r, LENTO_MS))
    if (status === null) return rota.fallback()
    return rota.fulfill({ status, contentType: "application/json", body: JSON.stringify({ error: "falha simulada" }) })
  })
  return vistas
}

const acaoDoServidor: Filtro = (r) => r.method() === "POST" && Boolean(r.headers()["next-action"])

async function exigirAdmin(page: Page) {
  await page.goto("/admin")
  test.skip(new URL(page.url()).pathname === "/entrar", "admin exige login neste servidor")
}

async function criarRascunho(page: Page, titulo: string) {
  await page.goto("/admin/texto/novo")
  await page.getByLabel("Título").fill(titulo)
  await page.getByRole("button", { name: "Criar rascunho" }).click()
  await page.waitForURL(/\/admin\/texto\/contos\//)
}

const mensagemDeErro = (page: Page) => page.locator('[role="alert"]:visible, [data-sonner-toast][data-type="error"]').first()

test.describe("HEU-01 · feedback das ações", () => {
  test.describe.configure({ mode: "default" })

  test("entrar", async ({ page }) => {
    await page.goto("/entrar")
    test.skip(!(await page.getByLabel("Senha").isVisible().catch(() => false)), "sem formulário de entrar neste servidor")
    const vistas = await interceptar(page, (r) => r.url().includes("/api/auth/"), 500)
    await page.getByLabel("E-mail").fill("leitora@exemplo.com")
    await page.getByLabel("Senha").fill("senha-de-teste-123")
    await armarRelogio(page)
    await page.getByRole("button", { name: "Entrar", exact: true }).dblclick()
    expect(await atrasoDoIndicador(page)).toBeLessThanOrEqual(100)
    await expect(mensagemDeErro(page)).toBeVisible({ timeout: LENTO_MS + 8000 })
    expect(vistas).toHaveLength(1)
  })

  test("perguntar ao mundo", async ({ page }) => {
    await page.goto("/perguntas-ao-mundo")
    const vistas = await interceptar(page, (r) => r.url().includes("/api/koru-chat"), 500)
    await page.getByLabel("Pergunte ao mundo").fill("O que é o Bomi Veh?")
    await armarRelogio(page)
    await page.getByRole("button", { name: "Enviar" }).dblclick()
    expect(await atrasoDoIndicador(page)).toBeLessThanOrEqual(100)
    await expect(mensagemDeErro(page)).toBeVisible({ timeout: LENTO_MS + 8000 })
    expect(vistas).toHaveLength(1)
  })

  test("criar rascunho", async ({ page }) => {
    test.setTimeout(90_000)
    await exigirAdmin(page)
    await page.goto("/admin/texto/novo")
    const vistas = await interceptar(page, acaoDoServidor, null)
    await page.getByLabel("Título").fill(`Feedback criar ${Date.now()}`)
    await armarRelogio(page)
    await page.getByRole("button", { name: "Criar rascunho" }).dblclick()
    expect(await atrasoDoIndicador(page)).toBeLessThanOrEqual(100)
    await page.waitForURL(/\/admin\/texto\/contos\//, { timeout: LENTO_MS + 40000 })
    expect(vistas).toHaveLength(1)
  })

  test("publicar", async ({ page }, info) => {
    await exigirAdmin(page)
    await criarRascunho(page, `Feedback publicar ${info.project.name} ${Date.now()}`)
    await page.locator("[data-slot=barra-publicar]").getByRole("button", { name: "Publicar" }).click()
    const vistas = await interceptar(page, acaoDoServidor, 500)
    await armarRelogio(page)
    await page.getByRole("dialog").getByRole("button", { name: "Agora" }).dblclick()
    expect(await atrasoDoIndicador(page)).toBeLessThanOrEqual(100)
    await expect(mensagemDeErro(page)).toBeVisible({ timeout: LENTO_MS + 8000 })
    expect(vistas).toHaveLength(1)
    await expect(page.locator("body")).not.toBeEmpty()
  })
})
