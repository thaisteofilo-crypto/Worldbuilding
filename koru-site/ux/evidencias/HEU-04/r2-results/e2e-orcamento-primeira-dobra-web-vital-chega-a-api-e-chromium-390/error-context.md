# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\orcamento\primeira-dobra.spec.ts >> web_vital chega a /api/e
- Location: tests\e2e\orcamento\primeira-dobra.spec.ts:42:5

# Error details

```
Error: expect(received).toContain(expected) // indexOf

Expected substring: "web_vital"
Received string:    ""

Call Log:
- Timeout 10000ms exceeded while waiting on the predicate
```

# Test source

```ts
  1   | import { expect, test } from "@playwright/test"
  2   | 
  3   | /*
  4   |  * PERF-02 / PERF-03 (frente desempenho, ciclo 1). Contra `next start`
  5   |  * (E2E_BASE_URL=http://localhost:3300), projeto chromium-390.
  6   |  *
  7   |  * 1. Capa e título no HTML inicial: o <h1> e a imagem fetchpriority=high
  8   |  *    vêm antes de qualquer <div hidden id="S:…"> (conteúdo terceirizado
  9   |  *    pelo React e revelado depois por script). O corpo pode vir depois.
  10  |  * 2. Nenhum <img> de next/image (o componente cliente sai do JS inicial):
  11  |  *    imagens vêm de components/ui/imagem.tsx, sem data-nimg.
  12  |  * 3. Uma fonte só (Inter, 2026-11-03), com preload.
  13  |  * 4. web_vital chega a /api/e (campo de PERF-02).
  14  |  *
  15  |  * Ciclo 2:
  16  |  * 5. A Inter tem <link rel=preload> no HTML (no Windows o manifesto do
  17  |  *    next/font saía vazio; ver ManifestoDeFontes em next.config.mjs).
  18  |  * 6. A lista do glossário não vai no JS da primeira carga (o termo é
  19  |  *    resolvido no servidor, components/lore/glossario-termo.tsx).
  20  |  * 7. A raiz do áudio monta depois da hidratação (components/audio/
  21  |  *    audio-tardio.tsx): o <audio> não vem no HTML e aparece em seguida.
  22  |  */
  23  | 
  24  | const LEITURA = ["/livro/01", "/contos/amara"]
  25  | 
  26  | for (const rota of LEITURA) {
  27  |   test(`${rota}: capa e título antes do conteúdo terceirizado`, async ({ request }) => {
  28  |     const html = await (await request.get(rota)).text()
  29  |     const h1 = html.indexOf("<h1")
  30  |     const capa = html.indexOf('fetchPriority="high"')
  31  |     const oculto = html.indexOf('<div hidden id="S:')
  32  |     expect(h1).toBeGreaterThan(0)
  33  |     expect(capa).toBeGreaterThan(0)
  34  |     if (oculto >= 0) {
  35  |       expect(h1).toBeLessThan(oculto)
  36  |       expect(capa).toBeLessThan(oculto)
  37  |     }
  38  |     expect(html).not.toContain("data-nimg")
  39  |   })
  40  | }
  41  | 
  42  | test("web_vital chega a /api/e", async ({ page }) => {
  43  |   // O lote sai por sendBeacon (Blob), cujo corpo o Playwright não expõe:
  44  |   // o embrulho guarda o texto de cada envio para /api/e.
  45  |   await page.addInitScript(() => {
  46  |     const w = window as unknown as { __beacons: Promise<string>[] }
  47  |     w.__beacons = []
  48  |     const original = navigator.sendBeacon.bind(navigator)
  49  |     navigator.sendBeacon = (url: string | URL, dados?: BodyInit | null) => {
  50  |       if (String(url).includes("/api/e") && dados instanceof Blob) w.__beacons.push(dados.text())
  51  |       return original(url, dados)
  52  |     }
  53  |   })
  54  |   await page.goto("/livro/01", { waitUntil: "networkidle" })
  55  |   // A medição monta no idle (lib/analytics/root-tardio.tsx) e enfileira; a
  56  |   // fila sai quando a aba fica oculta (LCP e CLS também).
  57  |   await page.waitForTimeout(3000)
  58  |   await page.evaluate(() => {
  59  |     Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true })
  60  |     document.dispatchEvent(new Event("visibilitychange", { bubbles: true }))
  61  |   })
  62  |   const ler = () => page.evaluate(async () => (await Promise.all((window as unknown as { __beacons: Promise<string>[] }).__beacons)).join(" "))
> 63  |   await expect.poll(ler, { timeout: 10_000 }).toContain("web_vital")
      |                                               ^ Error: expect(received).toContain(expected) // indexOf
  64  |   expect(await ler()).toMatch(/"(FCP|TTFB|LCP)"/)
  65  | })
  66  | 
  67  | test("Inter com preload", async ({ request }) => {
  68  |   const html = await (await request.get("/livro/01")).text()
  69  |   const preloads = [...html.matchAll(/<link rel="preload"[^>]*as="font"[^>]*>/g)].map((m) => m[0])
  70  |   expect(preloads.length).toBe(1)
  71  |   expect(preloads[0]).toMatch(/\.p\.woff2/)
  72  | })
  73  | 
  74  | test("glossário fora do JS da primeira carga", async ({ request }) => {
  75  |   for (const rota of ["/livro/01", "/biblia/parte-01"]) {
  76  |     const html = await (await request.get(rota)).text()
  77  |     expect(html, "a página tem termos marcados").toContain("data-glossario-termo")
  78  |     const srcs = [...new Set([...html.matchAll(/<script[^>]*src="([^"]+)"/g)].map((m) => m[1]))]
  79  |     for (const s of srcs) {
  80  |       const js = await (await request.get(s)).text()
  81  |       expect(js, s).not.toContain("Frequência emitida pelos Azuri")
  82  |     }
  83  |   }
  84  | })
  85  | 
  86  | test("raiz do áudio monta depois da hidratação", async ({ page, request }) => {
  87  |   const html = await (await request.get("/livro/01")).text()
  88  |   expect(html).not.toContain("<audio")
  89  |   await page.goto("/livro/01")
  90  |   await expect(page.locator("audio")).toHaveCount(1, { timeout: 10_000 })
  91  | })
  92  | 
  93  | test("chat: fora da primeira carga e o primeiro toque abre o painel", async ({ page }) => {
  94  |   await page.setViewportSize({ width: 1280, height: 900 })
  95  |   const scripts: string[] = []
  96  |   page.on("response", (r) => {
  97  |     if (r.request().resourceType() === "script") scripts.push(r.url())
  98  |   })
  99  |   await page.goto("/livro/01", { waitUntil: "networkidle" })
  100 |   const corpos = await Promise.all(scripts.map((u) => page.request.get(u).then((r) => r.text())))
  101 |   expect(corpos.some((t) => t.includes("/api/koru-chat")), "chat no JS da carga").toBe(false)
  102 |   const gatilho = page.locator('[data-slot="abrir-chat"]:visible').first()
  103 |   await expect(gatilho).toHaveAttribute("aria-haspopup", "dialog")
  104 |   await gatilho.click()
  105 |   await expect(page.getByRole("dialog", { name: "Conversar" })).toBeVisible()
  106 | })
  107 | 
```