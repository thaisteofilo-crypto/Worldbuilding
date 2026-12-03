import fs from "node:fs"
import path from "node:path"

import { expect, test } from "@playwright/test"

import { countTaps } from "../_helpers/count-taps"

/*
 * IDV-06 (admin): a autora troca a imagem de um espaço `slot-*` em ≤3 toques
 * a partir da ENTRADA do admin (/admin): porta Arquivo → pílula "Trocar/Enviar
 * imagem" do espaço (Banners fica aberto na tela de Arquivo desde 2026-11-04;
 * /admin/arquivo/banners redireciona para /admin/arquivo#banners) → arquivo.
 * E edita o alt do espaço no mesmo cartão, em "Descrição" (recolhida, UX-01). Offline (KORU_OFFLINE=1,
 * só em `next dev`): o admin abre sem sessão e grava só na memória, então
 * não precisa de usuário do Supabase.
 * Grava o resumo em ../ux/evidencias/IDV-06/<projeto>_admin-slot.json.
 * Rodar: E2E_BASE_URL=http://localhost:3200 npx playwright test slots-admin --project=chromium-390 --workers=1
 */

/* A descrição fica recolhida em "Descrição" (UX-01): abre antes de editar o alt. */
async function abrirDescricao(cartao: import("@playwright/test").Locator) {
  const det = cartao.locator("details")
  if (!(await det.evaluate((d) => (d as HTMLDetailsElement).open))) await cartao.locator("summary").click()
}

const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64"
)

// O selo "N" do next dev (nextjs-portal) cobre "Arquivo" no header a 390px; não existe em produção.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const css = () => {
      const st = document.createElement("style")
      st.textContent = "nextjs-portal{display:none!important}"
      document.head.appendChild(st)
    }
    if (document.head) css()
    else document.addEventListener("DOMContentLoaded", css)
  })
})

test("IDV-06 troca do slot em ≤3 toques e alt editável", async ({ page }, info) => {
  test.setTimeout(240_000)
  await page.goto("/admin", { timeout: 150_000 })
  const cartao = page.locator("li[data-banner='slot-livro']")
  const { toques } = await countTaps(page, async (t) => {
    await t.tocar(page.getByRole("navigation", { name: "Admin" }).getByRole("link", { name: "Arquivo" }))
    await expect(cartao).toBeVisible({ timeout: 150_000 })
    const escolha = page.waitForEvent("filechooser")
    await t.tocar(cartao.getByRole("button", { name: /(Trocar|Enviar) imagem/ }))
    // Escolher o arquivo no seletor do sistema conta como o 3º toque.
    ;(await escolha).setFiles({ name: "slot.png", mimeType: "image/png", buffer: PNG })
  })
  const total = toques + 1
  await expect(page.getByText("Banner trocado.")).toBeVisible({ timeout: 60_000 })

  const espacos = await page.locator('[data-slot="alt-slot"]').count()
  const campo = cartao.locator('[data-slot="alt-slot"]')
  await abrirDescricao(cartao)
  await expect(campo).toBeVisible()
  // Valor novo a cada execução: o servidor de dev guarda o alt anterior na memória e,
  // sem mudança, o campo não salva (nem mostra "Descrição salva.").
  const ALT = `Faixa de luz dourada vinda do teto do Akwu (${Date.now() % 100000})`
  await campo.fill(ALT)
  await campo.press("Enter")
  await expect(page.getByText("Descrição salva.")).toBeVisible({ timeout: 60_000 })
  await page.reload({ timeout: 150_000 })
  await expect(page.locator("li[data-banner='slot-livro'] [data-slot='alt-slot']")).toHaveValue(ALT, { timeout: 150_000 })

  const dir = path.resolve(__dirname, "../../../../ux/evidencias/IDV-06")
  fs.mkdirSync(dir, { recursive: true })
  await page.screenshot({ path: path.join(dir, `ciclo1-${info.project.name}_admin-banners.png`) })
  fs.writeFileSync(
    path.join(dir, `${info.project.name}_admin-slot.json`),
    JSON.stringify({ quando: new Date().toISOString(), tela: "/admin → Arquivo (Banners abertos) → pílula Trocar/Enviar imagem → arquivo", toques: total, espacosComAlt: espacos, altPersistido: true }, null, 2) + "\n"
  )
  expect(total).toBeLessThanOrEqual(3)
  expect(espacos).toBe(8)
})

/*
 * IDV-06 ponta a ponta sem banco: a imagem enviada no admin aparece no site.
 * Offline, a rota /api/admin/imagens guarda os bytes na memória do servidor
 * (lib/data/imagens-offline.ts) e getImagem() lê da mesma memória, fazendo o
 * papel do Storage. Prova: 3 toques no admin → /entrar mostra a imagem nova
 * no espaço `slot-entrar`, com o alt escrito pela autora, proporção fixa e
 * CLS 0. Depois tira a imagem (o site volta ao placeholder).
 * O que falta para a nota cheia (Storage real) está em ../ux/evidencias/IDV-06/BLOQUEIO.md.
 */
test("IDV-06 a troca no admin aparece no site (slot-entrar), com alt e CLS 0", async ({ page, request }, info) => {
  test.setTimeout(300_000)
  const ALT = "Luz dourada caindo do teto do Akwu"
  await page.goto("/admin", { timeout: 150_000 })
  const cartao = page.locator("li[data-banner='slot-entrar']")
  const { toques } = await countTaps(page, async (t) => {
    await t.tocar(page.getByRole("navigation", { name: "Admin" }).getByRole("link", { name: "Arquivo" }))
    await expect(cartao).toBeVisible({ timeout: 150_000 })
    const escolha = page.waitForEvent("filechooser")
    await t.tocar(cartao.getByRole("button", { name: /(Trocar|Enviar) imagem/ }))
    ;(await escolha).setFiles({ name: "entrar.png", mimeType: "image/png", buffer: PNG })
  })
  await expect(page.getByText("Banner trocado.")).toBeVisible({ timeout: 60_000 })
  const campo = cartao.locator('[data-slot="alt-slot"]')
  await abrirDescricao(cartao)
  await campo.fill(ALT)
  await campo.press("Enter")
  await expect(page.getByText("Descrição salva.")).toBeVisible({ timeout: 60_000 })

  try {
    await page.addInitScript(() => {
      const w = window as unknown as { __cls: number }
      w.__cls = 0
      new PerformanceObserver((l) => {
        for (const e of l.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) if (!e.hadRecentInput) w.__cls += e.value
      }).observe({ type: "layout-shift", buffered: true })
    })
    await page.goto("/entrar", { timeout: 150_000 })
    const slot = page.locator("[data-slot='ilustracao'][data-nome='entrar']")
    const img = slot.locator("img")
    await expect(img).toHaveAttribute("src", /^data:image\/png;base64,/, { timeout: 60_000 })
    await expect(img).toHaveAttribute("alt", ALT)
    await expect(slot).not.toHaveAttribute("data-vazio", "true")
    const proporcao = await slot.evaluate((el) => getComputedStyle(el).aspectRatio)
    await page.waitForTimeout(1500)
    const cls = await page.evaluate(() => (window as unknown as { __cls: number }).__cls)

    const dir = path.resolve(__dirname, "../../../../ux/evidencias/IDV-06")
    fs.mkdirSync(dir, { recursive: true })
    await slot.screenshot({ path: path.join(dir, `ciclo4-${info.project.name}_entrar-com-imagem.png`) })
    fs.writeFileSync(
      path.join(dir, `ciclo4-${info.project.name}_ponta-a-ponta.json`),
      JSON.stringify(
        { quando: new Date().toISOString(), modo: "KORU_OFFLINE=1 (memória do servidor no lugar do Storage)", toquesNoAdmin: toques + 1, tela: "/entrar", espaco: "slot-entrar", imagemNoSite: true, alt: ALT, proporcao, cls },
        null,
        2
      ) + "\n"
    )
    expect(toques + 1).toBeLessThanOrEqual(3)
    expect(cls).toBe(0)
  } finally {
    // Limpa: tira a imagem e o alt (a memória é do servidor de desenvolvimento, compartilhado).
    await request.delete("/api/admin/imagens", { data: { uso: "home", chave: "slot-entrar" } }).catch(() => undefined)
    await request.put("/api/admin/imagens", { data: { uso: "home", chave: "slot-entrar", alt: "" } }).catch(() => undefined)
  }
  await page.goto("/entrar", { timeout: 150_000 })
  await expect(page.locator("[data-slot='ilustracao'][data-nome='entrar']")).toHaveAttribute("data-vazio", "true")
})

/*
 * IDV-06 por espaço (frente admin, ciclo 3): para cada espaço listado na
 * rubrica, (1) o site sem imagem mostra o placeholder (sem <img>), (2) a
 * troca a partir da entrada do admin conta os toques (Arquivo → Trocar →
 * arquivo), (3) o site mostra a imagem nova com o alt do espaço, proporção
 * fixa e CLS 0, (4) a imagem sai e o placeholder volta. O espaço que ainda
 * não tem leitor no site (ou que não lê a imagem) fica registrado como tal,
 * sem falhar o teste: é dado para a frente dona da tela.
 * Grava ../ux/evidencias/IDV-06/admin-c3-<projeto>_por-espaco.json.
 */
const ESPACOS = [
  { chave: "slot-inicio", tela: "/", alvo: "[data-slot='ilustracao'][data-nome='inicio'], [data-slot-banner='slot-inicio']" },
  { chave: "slot-livro", tela: "/livro/01", alvo: "[data-slot='capa-leitura'][data-nome='livro']" },
  { chave: "slot-contos", tela: "/contos/amara", alvo: "[data-slot='capa-leitura'][data-nome='contos']" },
  { chave: "slot-mundo", tela: "/mundo", alvo: "[data-slot='ilustracao'][data-nome='mundo']" },
  { chave: "slot-vazio", tela: "/perguntas-ao-mundo?pagina=999", alvo: "[data-slot='ilustracao'][data-nome='vazio']" },
  { chave: "slot-nao-encontrado", tela: "/livro/nao-existe-idv06", alvo: "[data-slot='ilustracao'][data-nome='nao-encontrado']" },
  { chave: "slot-manutencao", tela: "/manutencao", alvo: "[data-slot='ilustracao'][data-nome='manutencao']" },
  { chave: "slot-entrar", tela: "/entrar", alvo: "[data-slot='ilustracao'][data-nome='entrar']" },
] as const

test("IDV-06 por espaço: placeholder, toques da troca a partir da entrada, imagem no site com alt e CLS", async ({ page, request }, info) => {
  test.setTimeout(1_200_000)
  await page.addInitScript(() => {
    const w = window as unknown as { __cls: number }
    w.__cls = 0
    new PerformanceObserver((l) => {
      for (const e of l.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) if (!e.hadRecentInput) w.__cls += e.value
    }).observe({ type: "layout-shift", buffered: true })
  })
  const limpar = async (chave: string) => {
    await request.delete("/api/admin/imagens", { data: { uso: "home", chave } }).catch(() => undefined)
    await request.put("/api/admin/imagens", { data: { uso: "home", chave, alt: "" } }).catch(() => undefined)
  }
  const ler = async (alvo: string) => {
    const el = page.locator(alvo).first()
    const existe = (await el.count()) > 0
    if (!existe) return { existe, placeholder: false, src: null as string | null, alt: null as string | null, caixa: null as string | null }
    // Placeholder = só a capa granulada gerada (/grafismo/*.svg), sem imagem enviada.
    const enviada = el.locator("img:not([src^='/grafismo/'])").first()
    const temEnviada = (await el.locator("img:not([src^='/grafismo/'])").count()) > 0
    return {
      existe,
      placeholder: !temEnviada,
      src: temEnviada ? ((await enviada.getAttribute("src")) ?? "").slice(0, 22) : null,
      alt: temEnviada ? await enviada.getAttribute("alt") : null,
      // Caixa reservada pelo CSS antes da imagem (proporção fixa, ou altura fixa na capa de leitura).
      caixa: await el.evaluate((n) => {
        const c = getComputedStyle(n)
        return c.aspectRatio !== "auto" ? `aspect-ratio ${c.aspectRatio}` : `altura fixa ${c.height}`
      }),
    }
  }
  const saida: Record<string, unknown>[] = []
  for (const e of ESPACOS) {
    await limpar(e.chave)
    await page.goto(e.tela, { timeout: 150_000 })
    await page.waitForLoadState("load")
    const antes = await ler(e.alvo)

    await page.goto("/admin", { timeout: 150_000 })
    const cartao = page.locator(`li[data-banner='${e.chave}']`)
    const { toques } = await countTaps(page, async (t) => {
      await t.tocar(page.getByRole("navigation", { name: "Admin" }).getByRole("link", { name: "Arquivo" }))
      await expect(cartao).toBeVisible({ timeout: 150_000 })
      const escolha = page.waitForEvent("filechooser")
      await t.tocar(cartao.getByRole("button", { name: /(Trocar|Enviar) imagem/ }))
      ;(await escolha).setFiles({ name: `${e.chave}.png`, mimeType: "image/png", buffer: PNG })
    })
    await expect(page.getByText("Banner trocado.").last()).toBeVisible({ timeout: 60_000 })
    const ALT = `Teste IDV-06 ${e.chave}`
    const campo = cartao.locator('[data-slot="alt-slot"]')
    await abrirDescricao(cartao)
    await campo.fill(ALT)
    await campo.press("Enter")
    await expect(page.getByText("Descrição salva.").last()).toBeVisible({ timeout: 60_000 })

    let depois: Awaited<ReturnType<typeof ler>>
    let cls = 0
    try {
      await page.goto(e.tela, { timeout: 150_000 })
      await page.waitForLoadState("load")
      await page.locator(e.alvo).first().locator("img[src^='data:image/png']").waitFor({ timeout: 15_000 }).catch(() => undefined)
      await page.waitForTimeout(1200)
      depois = await ler(e.alvo)
      cls = await page.evaluate(() => (window as unknown as { __cls: number }).__cls)
    } finally {
      await limpar(e.chave)
    }
    await page.goto(e.tela, { timeout: 150_000 })
    const volta = await ler(e.alvo)

    saida.push({
      espaco: e.chave,
      tela: e.tela,
      toquesDesdeAEntrada: toques + 1,
      espacoNaTela: antes.existe,
      placeholderSemImagem: antes.placeholder,
      imagemNoSite: depois.src?.startsWith("data:image/png") ?? false,
      altNoSite: depois.alt,
      altCorreto: depois.alt === ALT,
      caixaReservada: depois.caixa,
      cls: Number(cls.toFixed(4)),
      placeholderDepoisDeRemover: volta.placeholder,
    })
    expect(toques + 1, e.chave).toBeLessThanOrEqual(3)
    // Todo espaço listado no admin precisa existir no site e mostrar a troca.
    expect(antes.existe, `${e.chave} na tela`).toBe(true)
    expect(antes.placeholder, `${e.chave} placeholder`).toBe(true)
    expect(depois.src?.startsWith("data:image/png"), `${e.chave} imagem no site`).toBe(true)
    expect(depois.alt, `${e.chave} alt`).toBe(ALT)
    expect(volta.placeholder, `${e.chave} placeholder de volta`).toBe(true)
  }

  const dir = path.resolve(__dirname, "../../../../ux/evidencias/IDV-06")
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(
    path.join(dir, `admin-c3-${info.project.name}_por-espaco.json`),
    JSON.stringify(
      {
        quando: new Date().toISOString(),
        modo: "KORU_OFFLINE=1 (memória do servidor no lugar do Storage)",
        caminho: "/admin → Arquivo → Trocar imagem do espaço → arquivo",
        espacos: saida,
      },
      null,
      2
    ) + "\n"
  )
})
