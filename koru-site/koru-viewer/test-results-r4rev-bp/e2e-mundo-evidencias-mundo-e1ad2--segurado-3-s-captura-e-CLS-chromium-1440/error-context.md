# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\mundo\evidencias-mundo.spec.ts >> HEU-02 · /mundo carregando: skeleton sem spinner e CLS na troca >> navegação com o RSC segurado 3 s, captura e CLS
- Location: tests\e2e\mundo\evidencias-mundo.spec.ts:268:7

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('heading', { name: 'Mundo', level: 1 })
Expected: visible
Timeout: 15000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('heading', { name: 'Mundo', level: 1 }) with timeout 15000ms
  - waiting for getByRole('heading', { name: 'Mundo', level: 1 })

```

```yaml
- link "Pular para o texto":
  - /url: "#conteudo"
- banner:
  - link "Korú · início":
    - /url: /
  - navigation "Principal":
    - list:
      - listitem:
        - link "Bíblia":
          - /url: /mundo
      - listitem:
        - link "Contos":
          - /url: /#contos
      - listitem:
        - link "Livro":
          - /url: /livro/01
      - listitem:
        - link "Perguntas":
          - /url: /perguntas-ao-mundo
  - link "Entrar":
    - /url: /entrar
- main:
  - article "Amara":
    - paragraph: Personagem
    - heading "Amara" [level=1]
    - paragraph: Onkweri que se dissolveu no Rimba Ngozi; o círculo azul-frio do Bomi Veh guarda onde ela esteve.
    - link "Ler o conto de Amara":
      - /url: /contos/amara
    - region "Sobre Amara":
      - group: Espécie
      - group: Corpo
      - group: Marcas
      - group: Estado
      - group: Conexões
      - link "Todos os personagens":
        - /url: /mundo#personagens
- contentinfo:
  - paragraph: Korú
  - paragraph: Um mundo cuja física é baseada em memória.
- button "Conversar com a história"
- alert
- region "Avisos alt+T"
```

# Test source

```ts
  200 |       return false
  201 |     })
  202 |     const violacoes = await varrerAxe(page, {
  203 |       incluir: "[role=dialog]",
  204 |       regras: ["aria-allowed-attr", "aria-required-attr", "aria-required-children", "aria-required-parent", "aria-valid-attr", "aria-valid-attr-value", "aria-input-field-name", "list", "listitem", "label", "nested-interactive"],
  205 |     })
  206 |     await campo.fill("xyzzq")
  207 |     const vazio = await page
  208 |       .getByText(/Nada encontrado para .+ Tente/)
  209 |       .waitFor({ timeout: 8000 })
  210 |       .then(() => true)
  211 |       .catch(() => false)
  212 |     const aprovado = visivel && violacoes.length === 0 && vazio
  213 |     gravar("MUN-06", {
  214 |       navegador: browserName,
  215 |       tecladoSimuladoPx: alturaTeclado,
  216 |       visualViewport: vv,
  217 |       campo: campoCaixa,
  218 |       campoVisivelComTeclado: visivel,
  219 |       telaCheiaDvhOuInnerHeight: usaDvh,
  220 |       axeComboboxListbox: violacoes.map((v) => `${v.id} (${v.impact}): ${v.nodes.length}`),
  221 |       estadoVazio: vazio,
  222 |       aprovado,
  223 |     })
  224 |     expect(aprovado).toBe(true)
  225 |   })
  226 | })
  227 | 
  228 | test.describe("NAV-01 · rotas internas e aria-current", () => {
  229 |   test("curl nas rotas proibidas e aria-current em cada rota do leitor", async ({ page, request }) => {
  230 |     test.setTimeout(150_000)
  231 |     const proibidas: Record<string, unknown>[] = []
  232 |     for (const rota of ["/workflow", "/briefing", "/conversar", "/site-login"]) {
  233 |       const r = await request.get(rota, { maxRedirects: 0 })
  234 |       proibidas.push({ rota, status: r.status(), location: r.headers()["location"] ?? null })
  235 |     }
  236 |     const rotas = ["/", "/mundo", "/livro/01", "/livro/epilogo", "/contos/amara", "/contos/temi", "/biblia/parte-01", "/personagens/temiku", "/perguntas-ao-mundo", "/entrar"]
  237 |     const correntes: Record<string, unknown>[] = []
  238 |     for (const rota of rotas) {
  239 |       await page.goto(rota, { waitUntil: "domcontentloaded" })
  240 |       await page.waitForLoadState("networkidle").catch(() => {})
  241 |       let atual = await page.locator("header [aria-current=page]").evaluateAll((els) =>
  242 |         els.filter((e) => (e as HTMLElement).offsetParent !== null).map((e) => ({ texto: e.textContent?.trim(), italico: getComputedStyle(e).fontStyle === "italic" }))
  243 |       )
  244 |       let onde = "header"
  245 |       if (!atual.length) {
  246 |         const menu = page.locator("header button[aria-haspopup=dialog]").first()
  247 |         if (await menu.isVisible().catch(() => false)) {
  248 |           await menu.click()
  249 |           await expect(page.getByRole("dialog")).toBeVisible()
  250 |           atual = await page.getByRole("dialog").locator("[aria-current=page]").evaluateAll((els) =>
  251 |             els.map((e) => ({ texto: e.textContent?.trim(), italico: getComputedStyle(e).fontStyle === "italic" }))
  252 |           )
  253 |           onde = "menu"
  254 |           await page.keyboard.press("Escape")
  255 |         }
  256 |       }
  257 |       correntes.push({ rota, onde, atual })
  258 |     }
  259 |     const comCurrent = correntes.filter((c) => (c.atual as unknown[]).length > 0).length
  260 |     const italicos = correntes.flatMap((c) => (c.atual as { italico: boolean }[]).filter((a) => a.italico)).length
  261 |     const aprovado = proibidas.every((p) => p.status === 404 || p.status === 308) && italicos === 0 && comCurrent === rotas.length
  262 |     gravar("NAV-01", { proibidas, ariaCurrent: { rotas: rotas.length, comCurrent, italicos, detalhes: correntes }, aprovado })
  263 |     expect(aprovado).toBe(true)
  264 |   })
  265 | })
  266 | 
  267 | test.describe("HEU-02 · /mundo carregando: skeleton sem spinner e CLS na troca", () => {
  268 |   test("navegação com o RSC segurado 3 s, captura e CLS", async ({ page }) => {
  269 |     // Segura também o prefetch: com ele pronto, a troca é instantânea.
  270 |     // RSC e prefetch por segmento de /mundo (/mundo?_rsc=, /mundo.segments/...).
  271 |     await page.route(/\/mundo([.?/]|$)/, async (rota) => {
  272 |       if (rota.request().resourceType() !== "document") await new Promise((r) => setTimeout(r, 3000))
  273 |       await rota.continue()
  274 |     })
  275 |     await page.goto("/personagens/amara")
  276 |     await page.waitForLoadState("networkidle")
  277 |     await page.evaluate(() => {
  278 |       const w = window as unknown as { __cls: number }
  279 |       w.__cls = 0
  280 |       new PerformanceObserver((l) => {
  281 |         for (const e of l.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) {
  282 |           if (!e.hadRecentInput) w.__cls += e.value
  283 |         }
  284 |       }).observe({ type: "layout-shift", buffered: false })
  285 |     })
  286 |     if (ehMobile(page)) {
  287 |       await page.locator("header button[aria-haspopup=dialog]").first().click()
  288 |       await page.getByRole("dialog").locator('a[href="/mundo"]').first().click()
  289 |     } else {
  290 |       await page.locator('header a[href="/mundo"]').first().click()
  291 |     }
  292 |     await page.waitForTimeout(800)
  293 |     const conteudoJaVisivel = await page.getByRole("heading", { level: 1, name: "Mundo" }).isVisible()
  294 |     const pasta = path.join(EVIDENCIAS, "HEU-02")
  295 |     mkdirSync(pasta, { recursive: true })
  296 |     const projeto = test.info().project.name
  297 |     await page.screenshot({ path: path.join(pasta, `mundo-carregando-${projeto}.png`) })
  298 |     const spinners = await page.locator(".animate-spin, [role=progressbar]").count()
  299 |     const skeleton = await page.locator('[aria-label="Carregando o Mundo"]').count()
> 300 |     await expect(page.getByRole("heading", { level: 1, name: "Mundo" })).toBeVisible({ timeout: 15_000 })
      |                                                                          ^ Error: expect(locator).toBeVisible() failed
  301 |     await page.waitForTimeout(1000)
  302 |     const cls = await page.evaluate(() => Math.round((window as unknown as { __cls: number }).__cls * 1000) / 1000)
  303 |     const aprovado = spinners === 0 && cls < 0.05
  304 |     gravar("HEU-02", { tela: "/mundo", estado: "carregando", rscSegurado: "3000 ms", spinners, skeletonMundoVisivel: skeleton > 0, conteudoJaVisivel, clsNaTroca: cls, captura: `mundo-carregando-${projeto}.png`, aprovado })
  305 |     expect(aprovado).toBe(true)
  306 |   })
  307 | })
  308 | 
```