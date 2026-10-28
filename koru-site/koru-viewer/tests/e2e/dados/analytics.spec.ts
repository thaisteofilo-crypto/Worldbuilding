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
