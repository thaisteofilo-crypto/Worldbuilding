import { expect, test } from "@playwright/test"

/*
 * PERF-02 / PERF-03 (frente desempenho, ciclo 1). Contra `next start`
 * (E2E_BASE_URL=http://localhost:3300), projeto chromium-390.
 *
 * 1. Capa e título no HTML inicial: o <h1> e a imagem fetchpriority=high
 *    vêm antes de qualquer <div hidden id="S:…"> (conteúdo terceirizado
 *    pelo React e revelado depois por script). O corpo pode vir depois.
 * 2. Nenhum <img> de next/image (o componente cliente sai do JS inicial):
 *    imagens vêm de components/ui/imagem.tsx, sem data-nimg.
 * 3. Newsreader só depois do load: o HTML nasce com --font-newsreader no
 *    fallback ajustado e o woff2 de 130 KB só é pedido depois do evento
 *    load (fora da disputa com o LCP).
 * 4. web_vital chega a /api/e (campo de PERF-02).
 *
 * Ciclo 2:
 * 5. As fontes da marca (Instrument Sans, Bricolage) têm <link rel=preload>
 *    no HTML (no Windows o manifesto do next/font saía vazio; ver
 *    ManifestoDeFontes em next.config.mjs) e a Newsreader não.
 * 6. A lista do glossário não vai no JS da primeira carga (o termo é
 *    resolvido no servidor, components/lore/glossario-termo.tsx).
 * 7. A raiz do áudio monta depois da hidratação (components/audio/
 *    audio-tardio.tsx): o <audio> não vem no HTML e aparece em seguida.
 */

const LEITURA = ["/livro/01", "/contos/amara"]

for (const rota of LEITURA) {
  test(`${rota}: capa e título antes do conteúdo terceirizado`, async ({ request }) => {
    const html = await (await request.get(rota)).text()
    const h1 = html.indexOf("<h1")
    const capa = html.indexOf('fetchPriority="high"')
    const oculto = html.indexOf('<div hidden id="S:')
    expect(h1).toBeGreaterThan(0)
    expect(capa).toBeGreaterThan(0)
    if (oculto >= 0) {
      expect(h1).toBeLessThan(oculto)
      expect(capa).toBeLessThan(oculto)
    }
    expect(html).not.toContain("data-nimg")
  })
}

test("Newsreader (130 KB) só é pedida depois do load", async ({ page, request }) => {
  const html = await (await request.get("/livro/01")).text()
  expect(html).toMatch(/<html[^>]*style="--font-newsreader:[^"]*Fallback/)
  const eventos: string[] = []
  page.on("request", (r) => {
    if (r.resourceType() === "font") eventos.push(`fonte:${r.url()}`)
  })
  page.on("load", () => eventos.push("load"))
  await page.goto("/livro/01", { waitUntil: "load" })
  // Ciclo 2: a carga espera o 1º gesto ou 4 s depois do load, e o idle.
  await page.waitForTimeout(8000)
  // O woff2 da Newsreader é o único acima de 100 KB em app/fonts.
  const tamanhos = await page.evaluate(() =>
    performance.getEntriesByType("resource").filter((e) => /\.woff2/.test(e.name)).map((e) => ({ url: e.name, kb: (e as PerformanceResourceTiming).decodedBodySize / 1024 }))
  )
  const grande = tamanhos.find((t) => t.kb > 100)
  expect(grande, "Newsreader baixada depois do load").toBeTruthy()
  expect(eventos.indexOf("load")).toBeGreaterThanOrEqual(0)
  expect(eventos.indexOf(`fonte:${grande!.url}`)).toBeGreaterThan(eventos.indexOf("load"))
})

test("web_vital chega a /api/e", async ({ page }) => {
  // O lote sai por sendBeacon (Blob), cujo corpo o Playwright não expõe:
  // o embrulho guarda o texto de cada envio para /api/e.
  await page.addInitScript(() => {
    const w = window as unknown as { __beacons: Promise<string>[] }
    w.__beacons = []
    const original = navigator.sendBeacon.bind(navigator)
    navigator.sendBeacon = (url: string | URL, dados?: BodyInit | null) => {
      if (String(url).includes("/api/e") && dados instanceof Blob) w.__beacons.push(dados.text())
      return original(url, dados)
    }
  })
  await page.goto("/livro/01", { waitUntil: "networkidle" })
  // A medição monta no idle (lib/analytics/root-tardio.tsx) e enfileira; a
  // fila sai quando a aba fica oculta (LCP e CLS também).
  await page.waitForTimeout(3000)
  await page.evaluate(() => {
    Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true })
    document.dispatchEvent(new Event("visibilitychange", { bubbles: true }))
  })
  const ler = () => page.evaluate(async () => (await Promise.all((window as unknown as { __beacons: Promise<string>[] }).__beacons)).join(" "))
  await expect.poll(ler, { timeout: 10_000 }).toContain("web_vital")
  expect(await ler()).toMatch(/"(FCP|TTFB|LCP)"/)
})

test("fontes da marca com preload; Newsreader sem", async ({ request }) => {
  const html = await (await request.get("/livro/01")).text()
  const preloads = [...html.matchAll(/<link rel="preload"[^>]*as="font"[^>]*>/g)].map((m) => m[0])
  expect(preloads.length).toBe(2)
  for (const p of preloads) expect(p).toMatch(/\.p\.woff2/)
  const css = [...html.matchAll(/href="(\/_next\/static\/css\/[^"]+)"/g)].map((m) => m[1])
  let newsreader = ""
  for (const href of css) {
    const txt = await (await request.get(href)).text()
    const m = txt.match(/font-family:newsreader;[^}]*src:url\(([^)]+)\)/)
    if (m) newsreader = m[1].split("/").pop()!
  }
  expect(newsreader).not.toBe("")
  expect(html).not.toContain(newsreader)
})

test("glossário fora do JS da primeira carga", async ({ request }) => {
  for (const rota of ["/livro/01", "/biblia/parte-01"]) {
    const html = await (await request.get(rota)).text()
    expect(html, "a página tem termos marcados").toContain("data-glossario-termo")
    const srcs = [...new Set([...html.matchAll(/<script[^>]*src="([^"]+)"/g)].map((m) => m[1]))]
    for (const s of srcs) {
      const js = await (await request.get(s)).text()
      expect(js, s).not.toContain("Frequência emitida pelos Azuri")
    }
  }
})

test("raiz do áudio monta depois da hidratação", async ({ page, request }) => {
  const html = await (await request.get("/livro/01")).text()
  expect(html).not.toContain("<audio")
  await page.goto("/livro/01")
  await expect(page.locator("audio")).toHaveCount(1, { timeout: 10_000 })
})

test("chat: fora da primeira carga e o primeiro toque abre o painel", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  const scripts: string[] = []
  page.on("response", (r) => {
    if (r.request().resourceType() === "script") scripts.push(r.url())
  })
  await page.goto("/livro/01", { waitUntil: "networkidle" })
  const corpos = await Promise.all(scripts.map((u) => page.request.get(u).then((r) => r.text())))
  expect(corpos.some((t) => t.includes("/api/koru-chat")), "chat no JS da carga").toBe(false)
  const gatilho = page.locator('[data-slot="abrir-chat"]:visible').first()
  await expect(gatilho).toHaveAttribute("aria-haspopup", "dialog")
  await gatilho.click()
  await expect(page.getByRole("dialog", { name: "Conversar" })).toBeVisible()
})
