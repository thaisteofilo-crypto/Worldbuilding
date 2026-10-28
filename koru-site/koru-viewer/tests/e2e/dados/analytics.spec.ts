import { expect, test, type Page } from "@playwright/test"

/*
 * ANL-01 (parte da P6): coleta própria, deduplicada, sem terceiros, com
 * fila offline e opt-out. Roda contra `next dev` com KORU_OFFLINE=1, onde
 * /api/e guarda as contagens em memória (GET /api/e lê, DELETE zera).
 * Os eventos de leitura (início, 25/50/75%, conclusão) são da P2.
 */

test.describe.configure({ mode: "serial" })

/** Esconde a aba (envia a fila) e lê as contagens; repetido até a hidratação. */
async function enviarELer(page: Page, nome: string): Promise<number> {
  await esconderAba(page)
  return (await contagens(page))[nome] ?? 0
}

async function contagens(page: Page): Promise<Record<string, number>> {
  const r = await page.request.get("/api/e")
  expect(r.ok()).toBeTruthy()
  return r.json()
}

/** Força o envio da fila (o cliente manda com sendBeacon ao esconder a aba). */
async function esconderAba(page: Page) {
  await page.evaluate(() => {
    Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true })
    document.dispatchEvent(new Event("visibilitychange"))
  })
}

test.beforeEach(async ({ page }, info) => {
  test.skip(info.project.name !== "chromium-390", "medição de rede roda num projeto só")
  // A contagem de leitura (GET/DELETE /api/e) só existe em next dev offline.
  test.skip((await page.request.get("/api/e")).status() === 404, "contagem de eventos só no modo offline")
  await page.request.delete("/api/e")
})

test("page_viewed único por rota, sem nenhum host de terceiros", async ({ page, baseURL }) => {
  const hosts = new Set<string>()
  page.on("request", (r) => hosts.add(new URL(r.url()).host))

  await page.goto("/contos/amara?utm_source=instagram&utm_medium=social&utm_campaign=amara")
  await page.waitForLoadState("networkidle")
  await expect.poll(() => enviarELer(page, "page_viewed"), { timeout: 30_000 }).toBe(1)
  await page.waitForTimeout(1000)
  expect(await enviarELer(page, "page_viewed")).toBe(1)

  const proprio = new URL(baseURL!).host
  const terceiros = [...hosts].filter((h) => h !== proprio && !h.endsWith(".supabase.co"))
  expect(terceiros).toEqual([])
})

test("reenviar o mesmo lote 3 vezes não duplica", async ({ page }) => {
  await page.goto("/biblia/parte-01")
  const lote = {
    sessao: "5e55e55e-0000-4000-8000-0000000000e2",
    eventos: [
      { event_id: "e0000000-0000-4000-8000-0000000000e2", nome: "reading_started", slug: "biblia/parte-01", em: new Date().toISOString(), props: {} },
    ],
  }
  for (let i = 0; i < 3; i++) {
    const r = await page.request.post("/api/e", { data: lote })
    expect(r.status()).toBe(202)
  }
  expect((await contagens(page)).reading_started).toBe(1)
})

test("sem conexão, os eventos vão para a fila e chegam quando a rede volta", async ({ page, context }) => {
  await page.goto("/livro/01")
  await page.waitForLoadState("networkidle")
  await expect.poll(() => enviarELer(page, "page_viewed"), { timeout: 30_000 }).toBe(1)

  await context.setOffline(true)
  // Navegação client-side gera page_viewed sem rede.
  await page.evaluate(() => {
    history.pushState({}, "", "/livro/02")
    dispatchEvent(new PopStateEvent("popstate"))
  })
  await page.waitForTimeout(500)
  await esconderAba(page)
  await page.waitForTimeout(500)
  await context.setOffline(false)
  await page.evaluate(() => dispatchEvent(new Event("online")))
  await expect.poll(async () => (await contagens(page)).page_viewed ?? 0, { timeout: 15_000 }).toBe(2)
})

test("opt-out: nada sai do aparelho", async ({ page }) => {
  await page.goto("/")
  await page.evaluate(() => localStorage.setItem("koru-nao-medir", "1"))
  await page.goto("/contos/oruku")
  await page.waitForLoadState("networkidle")
  await esconderAba(page)
  await page.waitForTimeout(1000)
  expect((await contagens(page))._total).toBe(0)
})

test("lote inválido é recusado sem derrubar a rota", async ({ page }) => {
  const r = await page.request.post("/api/e", { data: { sessao: "nao-e-uuid", eventos: [] } })
  expect(r.status()).toBe(400)
  const grande = await page.request.post("/api/e", {
    data: { sessao: "5e55e55e-0000-4000-8000-0000000000e3", eventos: Array.from({ length: 101 }, () => ({})) },
  })
  expect(grande.status()).toBe(413)
})

/* ─── Leitura realista de contos/amara (rubrica ANL-01) ─────────────── */

/** Contagens só desta sessão (testes paralelos no mesmo servidor não se misturam). */
async function daSessao(page: Page): Promise<Record<string, number>> {
  const sessao = await page.evaluate(() => sessionStorage.getItem("koru-sessao"))
  if (!sessao) return {} // a sessão nasce no primeiro envio
  const r = await page.request.get(`/api/e?sessao=${sessao}`)
  expect(r.ok()).toBeTruthy()
  return r.json()
}

const soma = (c: Record<string, number>, prefixo: string, trecho: string) =>
  Object.entries(c)
    .filter(([k]) => k.startsWith(prefixo + "@") && k.includes(trecho))
    .reduce((t, [, v]) => t + v, 0)

const noFim = (page: Page) =>
  page.evaluate(() => window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4)

test("leitura realista: 1 tela a cada 8 s até o fim dá 1/1/3/1/1", async ({ page }) => {
  test.setTimeout(180_000)
  // Relógio falso: 8 s de leitura por tela passam em milissegundos.
  await page.clock.install()
  await page.goto("/contos/amara")
  await page.waitForLoadState("networkidle")
  await expect(page.locator('[data-slot="leitura-corpo"]')).toBeVisible()

  let telas = 0
  while (!(await noFim(page)) && telas < 400) {
    await page.mouse.wheel(0, 780) // ~1 tela de 844px
    await page.clock.runFor(8_000)
    telas++
  }
  // No fim, a leitora segue no último trecho até o tempo mínimo (≥40% do estimado).
  const proximo = page.locator('[data-slot="proximo"]')
  // (sobe e desce um pouco: gera rolagem real, como quem relê o fim)
  for (let i = 0; i < 120; i++) {
    await page.mouse.wheel(0, i % 2 ? 300 : -300)
    await page.clock.runFor(8_000)
  }
  await proximo.scrollIntoViewIfNeeded()
  await proximo.click()
  await page.waitForURL((u) => !u.pathname.endsWith("/contos/amara"))
  await page.clock.runFor(2_000)

  await expect
    .poll(async () => {
      await esconderAba(page)
      return soma(await daSessao(page), "next_clicked", "amara")
    }, { timeout: 20_000 })
    .toBe(1)
  const c = await daSessao(page)
  const r = {
    page_viewed: soma(c, "page_viewed", "amara"),
    reading_started: soma(c, "reading_started", "amara"),
    reading_progressed: soma(c, "reading_progressed", "amara"),
    reading_completed: soma(c, "reading_completed", "amara"),
    next_clicked: soma(c, "next_clicked", "amara"),
  }
  console.log(`ANL-01 leitura realista (${telas} telas a cada 8 s):`, JSON.stringify(r))
  expect(r).toEqual({ page_viewed: 1, reading_started: 1, reading_progressed: 3, reading_completed: 1, next_clicked: 1 })
})

test("negativo: rolar até o fim em menos de 5 s não conta como leitura concluída", async ({ page }) => {
  await page.goto("/contos/amara")
  await page.waitForLoadState("networkidle")
  await expect(page.locator('[data-slot="leitura-corpo"]')).toBeVisible()
  const t0 = Date.now()
  while (!(await noFim(page)) && Date.now() - t0 < 4_000) {
    await page.mouse.wheel(0, 3000)
    await page.waitForTimeout(50)
  }
  expect(Date.now() - t0).toBeLessThan(5_000)
  expect(await noFim(page)).toBe(true)
  await page.waitForTimeout(1500)
  await expect
    .poll(async () => {
      await esconderAba(page)
      return soma(await daSessao(page), "reading_progressed", "amara")
    }, { timeout: 15_000 })
    .toBe(3)
  const c = await daSessao(page)
  console.log("ANL-01 negativo (<5 s):", JSON.stringify({ reading_completed: soma(c, "reading_completed", "amara") }))
  expect(soma(c, "reading_completed", "amara")).toBe(0)
})
