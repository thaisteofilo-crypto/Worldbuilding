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
  await page.waitForTimeout(4000)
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
