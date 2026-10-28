import { expect, test, type Page, type Request } from "@playwright/test"

/*
 * HEU-01 · Feedback de toda ação assíncrona. Para cada ação (entrar,
 * perguntar, criar, publicar, dar play, enviar áudio, enviar imagem, gerar
 * template, despublicar, salvar configuração) três provas:
 *  1. rede lenta (resposta segurada 3s, o "Slow 3G" do critério): o
 *     indicador de ocupado (aria-busy) aparece em ≤ 100ms após o toque;
 *  2. duplo clique: sai 1 só requisição;
 *  3. erro 500 forçado: aparece uma mensagem com a próxima ação
 *     (role=alert ou aviso), nunca tela em branco.
 * Roda contra o dev server em KORU_OFFLINE=1 (admin liberado).
 */

const LENTO_MS = 3000

/**
 * Marca o instante do toque (ou de outro evento, como o `change` de um
 * seletor de arquivo) e o do 1º indicador de ocupado na página.
 */
async function armarRelogio(page: Page, evento = "pointerdown", ocupado = '[aria-busy="true"]') {
  await page.evaluate(
    ([evento, ocupado]) => {
      const w = window as unknown as { __fb: { toque?: number; ocupado?: number } }
      w.__fb = {}
      const marcar = () => {
        if (w.__fb.toque !== undefined && w.__fb.ocupado === undefined && document.querySelector(ocupado)) {
          w.__fb.ocupado = performance.now()
        }
      }
      document.addEventListener(evento, () => (w.__fb.toque ??= performance.now()), { capture: true })
      new MutationObserver(marcar).observe(document.body, {
        subtree: true,
        childList: true,
        characterData: true,
        attributes: true,
        attributeFilter: ["aria-busy", "role"],
      })
    },
    [evento, ocupado] as const
  )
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

/** WAV mono de `segundos` (memo de voz de teste). */
function wav(segundos: number): Buffer {
  const taxa = 8000
  const n = taxa * segundos
  const b = Buffer.alloc(44 + n * 2)
  b.write("RIFF", 0)
  b.writeUInt32LE(36 + n * 2, 4)
  b.write("WAVE", 8)
  b.write("fmt ", 12)
  b.writeUInt32LE(16, 16)
  b.writeUInt16LE(1, 20)
  b.writeUInt16LE(1, 22)
  b.writeUInt32LE(taxa, 24)
  b.writeUInt32LE(taxa * 2, 28)
  b.writeUInt16LE(2, 32)
  b.writeUInt16LE(16, 34)
  b.write("data", 36)
  b.writeUInt32LE(n * 2, 40)
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(2000 * Math.sin(i / 10)), 44 + i * 2)
  return b
}

/** PNG 1×1 válido. */
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64"
)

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

// toast.erro é um aviso comum do Sonner; o anúncio de rota do Next é role=alert vazio: só conta o que tem texto.
const mensagemDeErro = (page: Page) =>
  page.locator('[role="alert"]:visible, [data-sonner-toast]').filter({ hasText: /\S/ }).first()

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

  test("dar play", async ({ page, browserName }) => {
    test.skip(browserName === "webkit", "o WebKit do Playwright não intercepta requisições de mídia")
    const vistas = await interceptar(page, (r) => r.url().includes("som-demo"), 500)
    await page.goto("/contos/amara")
    await page.waitForLoadState("networkidle")
    const ouvir = page.getByRole("button", { name: /^Ouvir Amara/ }).locator("visible=true").first()
    await armarRelogio(page)
    await ouvir.click()
    expect(await atrasoDoIndicador(page)).toBeLessThanOrEqual(100)
    await expect(page.getByText(/Não foi possível tocar o áudio/).locator("visible=true").first()).toBeVisible({
      timeout: LENTO_MS + 10000,
    })
    // Mídia pode pedir faixas (Range) do mesmo arquivo: conta-se o arquivo.
    expect(new Set(vistas.map((r) => r.url())).size).toBe(1)
  })

  test("enviar áudio", async ({ page }, info) => {
    test.setTimeout(90_000)
    await exigirAdmin(page)
    await criarRascunho(page, `Feedback áudio ${info.project.name} ${Date.now()}`)
    const vistas = await interceptar(page, acaoDoServidor, 500)
    await armarRelogio(page, "change", '[data-slot="estado-audio"][aria-busy="true"], [role="alert"]')
    const escolha = page.waitForEvent("filechooser")
    await page.getByRole("button", { name: "Escolher áudio" }).click()
    await (await escolha).setFiles({ name: "memo.wav", mimeType: "audio/wav", buffer: wav(2) })
    expect(await atrasoDoIndicador(page)).toBeLessThanOrEqual(100)
    const alerta = page.getByRole("alert").filter({ has: page.getByRole("button", { name: "Escolher outro arquivo" }) })
    await expect(alerta).toBeVisible({ timeout: LENTO_MS + 30000 })
    test.skip(/não converte áudio/.test(await alerta.innerText()), "este navegador de teste não tem codificador AAC")
    // A queda do servidor (500) vira mensagem com a próxima ação, sem código.
    await expect(alerta).toContainText(/servidor|envio caiu/)
    expect(await alerta.innerText()).not.toMatch(/\b[45]\d\d\b/)
    expect(vistas).toHaveLength(1)
  })

  test("enviar imagem", async ({ page }) => {
    await exigirAdmin(page)
    await page.goto("/admin/arquivo/imagens/personagem")
    await page.waitForLoadState("networkidle")
    const vistas = await interceptar(page, (r) => r.url().includes("/api/admin/imagens") && r.method() === "POST", 500)
    await armarRelogio(page, "change")
    const escolha = page.waitForEvent("filechooser")
    await page.locator("li label").first().click()
    await (await escolha).setFiles({ name: "nova.png", mimeType: "image/png", buffer: PNG })
    expect(await atrasoDoIndicador(page)).toBeLessThanOrEqual(100)
    await expect(mensagemDeErro(page)).toBeVisible({ timeout: LENTO_MS + 8000 })
    expect(vistas).toHaveLength(1)
  })

  test("gerar template (baixar o post)", async ({ page }) => {
    test.setTimeout(90_000)
    await exigirAdmin(page)
    await page.goto("/admin/texto/livro/01")
    await page.getByRole("button", { name: "Gerar post" }).click()
    const folha = page.getByRole("dialog")
    await expect(folha).toBeVisible()
    await page.waitForLoadState("networkidle")
    const vistas = await interceptar(
      page,
      (r) => r.resourceType() === "fetch" && r.url().includes("/og/") && !r.url().includes("/og/dados/"),
      500
    )
    const baixar = folha.getByRole("button", { name: /^Baixar / }).first()
    await armarRelogio(page)
    await baixar.dblclick()
    expect(await atrasoDoIndicador(page)).toBeLessThanOrEqual(100)
    await expect(mensagemDeErro(page)).toBeVisible({ timeout: LENTO_MS + 8000 })
    expect(vistas).toHaveLength(1)
  })

  test("despublicar", async ({ page }, info) => {
    test.setTimeout(90_000)
    await exigirAdmin(page)
    await criarRascunho(page, `Feedback despublicar ${info.project.name} ${Date.now()}`)
    const barra = page.locator("[data-slot=barra-publicar]")
    await barra.getByRole("button", { name: "Publicar" }).click()
    await page.getByRole("dialog").getByRole("button", { name: "Agora" }).click()
    await expect(barra).toContainText("No ar")
    const vistas = await interceptar(page, acaoDoServidor, 500)
    await armarRelogio(page)
    await barra.getByRole("button", { name: "Tirar do ar" }).dblclick()
    expect(await atrasoDoIndicador(page)).toBeLessThanOrEqual(100)
    await expect(mensagemDeErro(page)).toBeVisible({ timeout: LENTO_MS + 8000 })
    expect(vistas).toHaveLength(1)
    await expect(barra).toContainText("No ar")
  })

  test("salvar configuração", async ({ page }) => {
    await exigirAdmin(page)
    await page.goto("/admin/arquivo/configuracoes")
    const campo = page.getByLabel("Nova senha da IA")
    test.skip(!(await campo.isVisible().catch(() => false)), "troca de chave desligada neste servidor")
    await page.waitForLoadState("networkidle")
    const vistas = await interceptar(page, (r) => r.url().endsWith("/api/settings") && r.method() === "POST", 500)
    await campo.fill("sk-ant-teste-de-feedback")
    await armarRelogio(page)
    await page.getByRole("button", { name: "Salvar senha" }).dblclick()
    expect(await atrasoDoIndicador(page)).toBeLessThanOrEqual(100)
    await expect(mensagemDeErro(page)).toBeVisible({ timeout: LENTO_MS + 8000 })
    expect(vistas).toHaveLength(1)
  })
})
