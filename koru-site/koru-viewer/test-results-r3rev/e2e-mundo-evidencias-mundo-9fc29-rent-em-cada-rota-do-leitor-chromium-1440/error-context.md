# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\mundo\evidencias-mundo.spec.ts >> NAV-01 · rotas internas e aria-current >> curl nas rotas proibidas e aria-current em cada rota do leitor
- Location: tests\e2e\mundo\evidencias-mundo.spec.ts:229:7

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: true
Received: false
```

# Page snapshot

```yaml
- generic [active] [ref=f9e1]:
  - link "Pular para o conteúdo" [ref=f9e2] [cursor=pointer]:
    - /url: "#conteudo"
  - main [ref=f9e13]:
    - generic [ref=f9e20]:
      - link "Voltar" [ref=f9e21] [cursor=pointer]:
        - /url: /
      - generic [ref=f9e25]:
        - heading "Entrar no Korú A memória guarda onde você parou" [level=1] [ref=f9e26]:
          - generic [ref=f9e27]: Entrar no Korú
          - generic [ref=f9e28]: A memória guarda onde você parou
        - generic [ref=f9e29]:
          - generic [ref=f9e30]:
            - generic [ref=f9e31]:
              - generic [ref=f9e32]: E-mail
              - textbox "E-mail" [ref=f9e33]
            - generic [ref=f9e34]:
              - generic [ref=f9e35]: Senha
              - textbox "Senha" [ref=f9e36]
            - button "Entrar" [ref=f9e37]
          - link "Continuar com Google" [ref=f9e39] [cursor=pointer]:
            - /url: /api/auth/google
          - paragraph [ref=f9e41]:
            - text: Ainda não tem conta?
            - link "Criar conta" [ref=f9e42] [cursor=pointer]:
              - /url: /entrar?criar=1
  - button "Open Next.js Dev Tools" [ref=f9e48] [cursor=pointer]
  - alert [ref=f9e52]
  - generic:
    - region "Avisos alt+T"
```

# Test source

```ts
  163 |       conversasDeTesteNaLista: testesPublicos,
  164 |       aprovado,
  165 |     })
  166 |     expect(aprovado).toBe(true)
  167 |   })
  168 | })
  169 | 
  170 | test.describe("MUN-06 · busca: campo visível com teclado e axe combobox/listbox", () => {
  171 |   test("abre, digita, mede o campo contra o visualViewport e roda axe", async ({ page, browserName }) => {
  172 |     await page.goto("/livro/01")
  173 |     await page.waitForLoadState("networkidle")
  174 |     const campo = page.getByRole("dialog").getByRole("combobox")
  175 |     // WebKit hidrata mais devagar: repete o gesto até o diálogo de busca abrir.
  176 |     await expect(async () => {
  177 |       if (!(await campo.isVisible())) {
  178 |         if (ehMobile(page)) await page.locator("header").getByRole("button", { name: /menu/i }).click()
  179 |         else await page.keyboard.press("/")
  180 |       }
  181 |       await expect(campo).toBeVisible({ timeout: 2000 })
  182 |     }).toPass({ timeout: 30_000 })
  183 |     await campo.click()
  184 |     await campo.fill("bomi veh")
  185 |     await expect(page.getByRole("option").first()).toBeVisible()
  186 |     // Teclado virtual simulado: o visualViewport encolhe ~45% (iPhone 390×844 → ~460px úteis).
  187 |     const alturaTeclado = ehMobile(page) ? Math.round(844 * 0.45) : 0
  188 |     const campoCaixa = await campo.boundingBox()
  189 |     const vv = await page.evaluate(() => ({ altura: window.visualViewport?.height ?? innerHeight, topo: window.visualViewport?.offsetTop ?? 0 }))
  190 |     const alturaUtil = vv.altura - alturaTeclado
  191 |     const visivel = Boolean(campoCaixa && campoCaixa.y >= vv.topo && campoCaixa.y + campoCaixa.height <= vv.topo + alturaUtil)
  192 |     const usaDvh = await page.getByRole("dialog").evaluate((d) => {
  193 |       let el: HTMLElement | null = d as HTMLElement
  194 |       while (el) {
  195 |         const h = getComputedStyle(el).height
  196 |         if (el.style.height.includes("dvh") || el.className.toString().includes("dvh")) return true
  197 |         if (h && Math.round(parseFloat(h)) === innerHeight && el !== document.documentElement && el !== document.body) return true
  198 |         el = el.parentElement
  199 |       }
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
> 263 |     expect(aprovado).toBe(true)
      |                      ^ Error: expect(received).toBe(expected) // Object.is equality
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
  300 |     await expect(page.getByRole("heading", { level: 1, name: "Mundo" })).toBeVisible({ timeout: 15_000 })
  301 |     await page.waitForTimeout(1000)
  302 |     const cls = await page.evaluate(() => Math.round((window as unknown as { __cls: number }).__cls * 1000) / 1000)
  303 |     const aprovado = spinners === 0 && cls < 0.05
  304 |     gravar("HEU-02", { tela: "/mundo", estado: "carregando", rscSegurado: "3000 ms", spinners, skeletonMundoVisivel: skeleton > 0, conteudoJaVisivel, clsNaTroca: cls, captura: `mundo-carregando-${projeto}.png`, aprovado })
  305 |     expect(aprovado).toBe(true)
  306 |   })
  307 | })
  308 | 
```