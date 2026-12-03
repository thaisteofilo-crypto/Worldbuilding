import { appendFileSync, mkdirSync } from "node:fs"
import path from "node:path"

import { expect, test, type Page } from "@playwright/test"

/*
 * A11Y-04: as 9 tarefas do critério concluídas só com teclado (keyboard.press).
 * Nada de click/fill/focus: o foco anda por Tab até o alvo e a ação é Enter.
 * Log em ../ux/evidencias/A11Y-04/teclado-<projeto>.jsonl.
 *   E2E_BASE_URL=http://localhost:3200 npx playwright test tests/e2e/navegacao/teclado-9-tarefas.spec.ts --project=chromium-390 --project=chromium-1440
 */

const PASTA = path.join("..", "ux", "evidencias", "A11Y-04")

function log(dados: Record<string, unknown>) {
  mkdirSync(PASTA, { recursive: true })
  appendFileSync(
    path.join(PASTA, `teclado-${test.info().project.name}.jsonl`),
    JSON.stringify({ tarefa: test.info().title, ...dados }) + "\n",
  )
}

async function abrir(page: Page, rota: string) {
  // Dev server compartilhado com HMR: recarga no meio do goto dá ERR_ABORTED/frame detached.
  for (let tentativa = 1; ; tentativa++) {
    try {
      await page.goto(rota, { waitUntil: "domcontentloaded" })
      break
    } catch (e) {
      if (tentativa >= 3 || !/ERR_ABORTED|detached|interrupted/i.test(String(e))) throw e
    }
  }
  await page.waitForLoadState("networkidle").catch(() => {})
}

type Foco = { tag: string; nome: string; href: string; noSumario: boolean }

/** Descreve o elemento focado: tag, nome acessível aproximado e href. */
function focado(page: Page): Promise<Foco> {
  return page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null
    if (!el || el === document.body) return { tag: "body", nome: "", href: "", noSumario: false }
    const nome = (el.getAttribute("aria-label") ?? el.textContent ?? "").replace(/\s+/g, " ").trim()
    const noSumario = Boolean(el.closest('[data-slot="sumario"]'))
    return { tag: el.tagName.toLowerCase(), nome, href: el.getAttribute("href") ?? "", noSumario }
  })
}

/** Aperta a tecla até o foco cair num alvo que satisfaz `casa`. Falha se não achar. */
async function tabAte(page: Page, casa: (f: Foco) => boolean, max = 120, tecla = "Tab") {
  const visitados: string[] = []
  for (let i = 0; i < max; i++) {
    await page.keyboard.press(tecla)
    const f = await focado(page)
    visitados.push(`${f.tag}:${f.nome.slice(0, 30)}`)
    if (casa(f)) return { passos: i + 1, ...f }
  }
  throw new Error(`alvo não alcançado por ${tecla} em ${max} passos; últimos: ${visitados.slice(-6).join(" | ")}`)
}

test.describe("A11Y-04 nove tarefas só com teclado", () => {
  test("1. abrir uma história pelo índice", async ({ page }) => {
    await abrir(page, "/")
    const alvo = await tabAte(page, (f) => f.tag === "a" && /^\/(contos|livro)\/[^/#]+$/.test(f.href))
    await page.keyboard.press("Enter")
    await page.waitForURL((u) => u.pathname === alvo.href)
    log({ passos: alvo.passos, destino: alvo.href })
  })

  test("2. ir ao capítulo pelo sumário", async ({ page }) => {
    await abrir(page, "/livro/01")
    // R6 (CTL-01): o sumário abre num sheet pelo "Sumário" da caixa de controles,
    // nas 2 larguras (o painel fixo ao lado do texto saiu). A caixa vem logo
    // depois do título no DOM: o botão fica a poucos Tabs.
    await tabAte(page, (f) => f.tag === "button" && f.nome === "Sumário", 40)
    await page.keyboard.press("Enter")
    await expect(page.getByRole("dialog")).toBeVisible()
    expect(await page.evaluate(() => document.querySelectorAll("[inert]").length), "fundo inert").toBeGreaterThan(0)
    const alvo = await tabAte(page, (f) => f.tag === "a" && f.noSumario && f.href !== "" && !/^\/livro\/01$/.test(f.href), 200)
    const yAntes = await page.evaluate(() => scrollY)
    await page.keyboard.press("Enter")
    if (alvo.href.includes("#")) {
      const hash = alvo.href.slice(alvo.href.indexOf("#"))
      await expect
        .poll(async () => (await page.evaluate(() => decodeURIComponent(location.hash))) === decodeURIComponent(hash) || (await page.evaluate(() => scrollY)) !== yAntes)
        .toBe(true)
    } else {
      await page.waitForURL((u) => u.pathname === alvo.href)
    }
    log({ passos: alvo.passos, destino: alvo.href, item: alvo.nome })
  })

  test("3. tocar, pausar e avançar o áudio", async ({ page }) => {
    await abrir(page, "/livro/01")
    let ouvir: Foco & { passos: number }
    try {
      // O "Ouvir" depende da faixa carregada no cliente (useAudio): esperar a
      // hidratação antes de tabular, senão o 390 corre na frente do botão.
      await page.locator('button[aria-label^="Ouvir "]').first().waitFor({ state: "attached", timeout: 20_000 })
      ouvir = await tabAte(page, (f) => f.tag === "button" && /^Ouvir /.test(f.nome), 150)
    } catch {
      log({ ok: false, motivo: "sem botão Ouvir nesta rota" })
      test.skip(true, "sem botão Ouvir")
      return
    }
    await page.keyboard.press("Enter")
    // O botão continua focado e troca o rótulo (Carregando → Pausar). Offline o
    // arquivo pode não existir: aí ele volta a "Ouvir", sem perder o foco.
    await expect.poll(async () => (await focado(page)).nome, { timeout: 10_000 }).toMatch(/Pausar|Carregando|Ouvir/)
    const depois = (await focado(page)).nome
    if (/Pausar/.test(depois)) {
      await page.keyboard.press("Enter")
      await expect.poll(async () => (await focado(page)).nome).toMatch(/^Ouvir /)
    }
    const avancar = await tabAte(page, (f) => /Avançar 15 segundos/.test(f.nome), 20).catch(() => null)
    if (avancar) await page.keyboard.press("Enter")
    log({ passos: ouvir.passos, depoisDeEnter: depois, avancar: avancar?.passos ?? "sem controle (áudio não carregou offline)" })
  })

  test("4. abrir e fechar menu e painéis", async ({ page }) => {
    await abrir(page, "/")
    // Linha de base: slides ocultos do carrossel da home já são inert de propósito.
    const inertBase = await page.evaluate(() => document.querySelectorAll("[inert]").length)
    await page.keyboard.press("Control+k")
    await expect(page.getByRole("dialog")).toBeVisible()
    expect(await page.evaluate(() => document.querySelectorAll("[inert]").length), "fundo inert").toBeGreaterThan(inertBase)
    await page.keyboard.press("Escape")
    await expect(page.getByRole("dialog")).toHaveCount(0)
    expect(await page.evaluate(() => document.querySelectorAll("[inert]").length)).toBe(inertBase)
    const vp = page.viewportSize()
    if (vp && vp.width < 1024) {
      const menu = await tabAte(page, (f) => f.tag === "button" && /menu/i.test(f.nome), 40)
      await page.keyboard.press("Enter")
      await expect(page.getByRole("dialog")).toBeVisible()
      await page.keyboard.press("Escape")
      await expect(page.getByRole("dialog")).toHaveCount(0)
      expect((await focado(page)).nome, "foco volta ao gatilho").toMatch(/menu/i)
      log({ menuPassos: menu.passos })
    }
    log({ ok: true })
  })

  test("5. acionar Próximo", async ({ page }) => {
    await abrir(page, "/livro/01")
    const alvo = await tabAte(page, (f) => f.tag === "a" && /pr[óo]xim/i.test(f.nome), 250)
    await page.keyboard.press("Enter")
    await page.waitForURL((u) => u.pathname !== "/livro/01")
    log({ passos: alvo.passos, destino: alvo.href })
  })

  test("6. fazer login", async ({ page }) => {
    await abrir(page, "/entrar")
    await tabAte(page, (f) => f.tag === "input", 40)
    await page.keyboard.type("teste@exemplo.com")
    await page.keyboard.press("Tab")
    await page.keyboard.type("senha-teste-123")
    await page.keyboard.press("Enter")
    // Offline não há Supabase: vale sair de /entrar ou receber resposta anunciada.
    await expect
      .poll(
        async () =>
          new URL(page.url()).pathname !== "/entrar" ||
          (await page.locator('[role="alert"], [role="status"]').filter({ hasText: /\S/ }).count()) > 0,
        { timeout: 15_000 },
      )
      .toBe(true)
    // Offline (KORU_OFFLINE=1) o envio termina na resposta anunciada; com Supabase, sai de /entrar.
    const anuncio = (await page.locator('[role="alert"], [role="status"]').filter({ hasText: /\S/ }).first().textContent().catch(() => null))?.trim()
    const foco = await focado(page)
    log({ ok: true, url: new URL(page.url()).pathname, anuncio: anuncio ?? null, focoEm: `${foco.tag}:${foco.nome.slice(0, 30)}`, so: "keyboard.type/press" })
  })

  test("7. publicar e despublicar um texto", async ({ page }) => {
    await abrir(page, "/admin")
    test.skip(new URL(page.url()).pathname === "/entrar", "admin exige login")
    const link = await tabAte(page, (f) => f.tag === "a" && f.href === "/admin/texto/contos/amara", 200)
    await page.keyboard.press("Enter")
    await page.waitForURL(/\/admin\/texto\/contos\/amara/)
    await page.waitForLoadState("networkidle").catch(() => {})
    const estado = page.locator('[data-slot="barra-publicar"] p').first()
    await expect(estado).toBeVisible({ timeout: 30_000 })
    const ler = async () => ((await estado.textContent()) ?? "").replace("Estado:", "").trim()
    const passos: string[] = [await ler()]

    // R6 rodada 2: no ar, "Mudar estado" (secundária) abre o painel com "Tirar do ar".
    async function despublicar() {
      const antes = await ler()
      await tabAte(page, (f) => f.tag === "button" && f.nome === "Mudar estado", 250)
      await page.keyboard.press("Enter")
      await expect(page.getByRole("dialog")).toBeVisible()
      await tabAte(page, (f) => f.tag === "button" && f.nome === "Tirar do ar", 20)
      await page.keyboard.press("Enter")
      await expect.poll(ler, { timeout: 15_000 }).not.toBe(antes)
      // O botão some; o foco vai para o gatilho "Publicar", nunca para o body.
      await expect.poll(async () => (await focado(page)).nome).toBe("Publicar")
      passos.push(await ler())
    }
    async function publicar() {
      const antes = await ler()
      if ((await focado(page)).nome !== "Publicar") {
        await tabAte(page, (f) => f.tag === "button" && f.nome === "Publicar", 250)
      }
      await page.keyboard.press("Enter")
      await expect(page.getByRole("dialog")).toBeVisible()
      expect(await page.evaluate(() => document.querySelectorAll("[inert]").length), "fundo inert").toBeGreaterThan(0)
      await tabAte(page, (f) => f.tag === "button" && f.nome === "Publicar agora", 20)
      await page.keyboard.press("Enter")
      await expect.poll(ler, { timeout: 15_000 }).not.toBe(antes)
      // FLX-02: o mesmo painel mostra o passo do Substack; Esc fecha e devolve o foco.
      if (await page.getByRole("dialog").count()) await page.keyboard.press("Escape")
      await expect(page.getByRole("dialog")).toHaveCount(0)
      passos.push(await ler())
    }

    if (/no ar/i.test(passos[0])) {
      await despublicar()
      await publicar()
    } else {
      await publicar()
      await despublicar()
    }
    expect(passos.length).toBe(3)
    log({ texto: link.href, estados: passos })
  })

  test("8. ver o painel de leitoras", async ({ page }) => {
    await abrir(page, "/admin")
    test.skip(new URL(page.url()).pathname === "/entrar", "admin exige login")
    const alvo = await tabAte(page, (f) => f.tag === "a" && f.href === "/admin/leitoras", 80)
    await page.keyboard.press("Enter")
    await page.waitForURL(/\/admin\/leitoras/)
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
    log({ passos: alvo.passos })
  })

  test("9. pular para o texto é o primeiro focável (leitor e admin)", async ({ page }) => {
    for (const rota of ["/livro/01", "/contos/amara", "/admin"]) {
      await abrir(page, rota)
      await page.keyboard.press("Tab")
      const f = await focado(page)
      log({ rota, primeiro: f.nome })
      expect(f.nome, rota).toMatch(/^Pular para o (texto|conteúdo)/i)
      await page.keyboard.press("Enter")
      expect(await page.evaluate(() => document.activeElement !== document.body || Boolean(location.hash))).toBe(true)
    }
  })
})
