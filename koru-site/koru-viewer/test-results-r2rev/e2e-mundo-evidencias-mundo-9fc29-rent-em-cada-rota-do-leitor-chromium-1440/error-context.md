# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\mundo\evidencias-mundo.spec.ts >> NAV-01 · rotas internas e aria-current >> curl nas rotas proibidas e aria-current em cada rota do leitor
- Location: tests\e2e\mundo\evidencias-mundo.spec.ts:217:7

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
  151 |       conversasDeTesteNaLista: testesPublicos,
  152 |       aprovado,
  153 |     })
  154 |     expect(aprovado).toBe(true)
  155 |   })
  156 | })
  157 | 
  158 | test.describe("MUN-06 · busca: campo visível com teclado e axe combobox/listbox", () => {
  159 |   test("abre, digita, mede o campo contra o visualViewport e roda axe", async ({ page, browserName }) => {
  160 |     await page.goto("/livro/01")
  161 |     await page.waitForLoadState("networkidle")
  162 |     const campo = page.getByRole("dialog").getByRole("combobox")
  163 |     // WebKit hidrata mais devagar: repete o gesto até o diálogo de busca abrir.
  164 |     await expect(async () => {
  165 |       if (!(await campo.isVisible())) {
  166 |         if (ehMobile(page)) await page.locator("header").getByRole("button", { name: /menu/i }).click()
  167 |         else await page.keyboard.press("/")
  168 |       }
  169 |       await expect(campo).toBeVisible({ timeout: 2000 })
  170 |     }).toPass({ timeout: 30_000 })
  171 |     await campo.click()
  172 |     await campo.fill("bomi veh")
  173 |     await expect(page.getByRole("option").first()).toBeVisible()
  174 |     // Teclado virtual simulado: o visualViewport encolhe ~45% (iPhone 390×844 → ~460px úteis).
  175 |     const alturaTeclado = ehMobile(page) ? Math.round(844 * 0.45) : 0
  176 |     const campoCaixa = await campo.boundingBox()
  177 |     const vv = await page.evaluate(() => ({ altura: window.visualViewport?.height ?? innerHeight, topo: window.visualViewport?.offsetTop ?? 0 }))
  178 |     const alturaUtil = vv.altura - alturaTeclado
  179 |     const visivel = Boolean(campoCaixa && campoCaixa.y >= vv.topo && campoCaixa.y + campoCaixa.height <= vv.topo + alturaUtil)
  180 |     const usaDvh = await page.getByRole("dialog").evaluate((d) => {
  181 |       let el: HTMLElement | null = d as HTMLElement
  182 |       while (el) {
  183 |         const h = getComputedStyle(el).height
  184 |         if (el.style.height.includes("dvh") || el.className.toString().includes("dvh")) return true
  185 |         if (h && Math.round(parseFloat(h)) === innerHeight && el !== document.documentElement && el !== document.body) return true
  186 |         el = el.parentElement
  187 |       }
  188 |       return false
  189 |     })
  190 |     const violacoes = await varrerAxe(page, {
  191 |       incluir: "[role=dialog]",
  192 |       regras: ["aria-allowed-attr", "aria-required-attr", "aria-required-children", "aria-required-parent", "aria-valid-attr", "aria-valid-attr-value", "aria-input-field-name", "list", "listitem", "label", "nested-interactive"],
  193 |     })
  194 |     await campo.fill("xyzzq")
  195 |     const vazio = await page
  196 |       .getByText(/Nada encontrado para .+ Tente/)
  197 |       .waitFor({ timeout: 8000 })
  198 |       .then(() => true)
  199 |       .catch(() => false)
  200 |     const aprovado = visivel && violacoes.length === 0 && vazio
  201 |     gravar("MUN-06", {
  202 |       navegador: browserName,
  203 |       tecladoSimuladoPx: alturaTeclado,
  204 |       visualViewport: vv,
  205 |       campo: campoCaixa,
  206 |       campoVisivelComTeclado: visivel,
  207 |       telaCheiaDvhOuInnerHeight: usaDvh,
  208 |       axeComboboxListbox: violacoes.map((v) => `${v.id} (${v.impact}): ${v.nodes.length}`),
  209 |       estadoVazio: vazio,
  210 |       aprovado,
  211 |     })
  212 |     expect(aprovado).toBe(true)
  213 |   })
  214 | })
  215 | 
  216 | test.describe("NAV-01 · rotas internas e aria-current", () => {
  217 |   test("curl nas rotas proibidas e aria-current em cada rota do leitor", async ({ page, request }) => {
  218 |     test.setTimeout(150_000)
  219 |     const proibidas: Record<string, unknown>[] = []
  220 |     for (const rota of ["/workflow", "/briefing", "/conversar", "/site-login"]) {
  221 |       const r = await request.get(rota, { maxRedirects: 0 })
  222 |       proibidas.push({ rota, status: r.status(), location: r.headers()["location"] ?? null })
  223 |     }
  224 |     const rotas = ["/", "/mundo", "/livro/01", "/livro/epilogo", "/contos/amara", "/contos/temi", "/biblia/parte-01", "/personagens/temiku", "/perguntas-ao-mundo", "/entrar"]
  225 |     const correntes: Record<string, unknown>[] = []
  226 |     for (const rota of rotas) {
  227 |       await page.goto(rota, { waitUntil: "domcontentloaded" })
  228 |       await page.waitForLoadState("networkidle").catch(() => {})
  229 |       let atual = await page.locator("header [aria-current=page]").evaluateAll((els) =>
  230 |         els.filter((e) => (e as HTMLElement).offsetParent !== null).map((e) => ({ texto: e.textContent?.trim(), italico: getComputedStyle(e).fontStyle === "italic" }))
  231 |       )
  232 |       let onde = "header"
  233 |       if (!atual.length) {
  234 |         const menu = page.locator("header button[aria-haspopup=dialog]").first()
  235 |         if (await menu.isVisible().catch(() => false)) {
  236 |           await menu.click()
  237 |           await expect(page.getByRole("dialog")).toBeVisible()
  238 |           atual = await page.getByRole("dialog").locator("[aria-current=page]").evaluateAll((els) =>
  239 |             els.map((e) => ({ texto: e.textContent?.trim(), italico: getComputedStyle(e).fontStyle === "italic" }))
  240 |           )
  241 |           onde = "menu"
  242 |           await page.keyboard.press("Escape")
  243 |         }
  244 |       }
  245 |       correntes.push({ rota, onde, atual })
  246 |     }
  247 |     const comCurrent = correntes.filter((c) => (c.atual as unknown[]).length > 0).length
  248 |     const italicos = correntes.flatMap((c) => (c.atual as { italico: boolean }[]).filter((a) => a.italico)).length
  249 |     const aprovado = proibidas.every((p) => p.status === 404 || p.status === 308) && italicos === 0 && comCurrent === rotas.length
  250 |     gravar("NAV-01", { proibidas, ariaCurrent: { rotas: rotas.length, comCurrent, italicos, detalhes: correntes }, aprovado })
> 251 |     expect(aprovado).toBe(true)
      |                      ^ Error: expect(received).toBe(expected) // Object.is equality
  252 |   })
  253 | })
  254 | 
  255 | test.describe("HEU-02 · /mundo carregando: skeleton sem spinner e CLS na troca", () => {
  256 |   test("navegação com o RSC segurado 3 s, captura e CLS", async ({ page }) => {
  257 |     // Segura também o prefetch: com ele pronto, a troca é instantânea.
  258 |     // RSC e prefetch por segmento de /mundo (/mundo?_rsc=, /mundo.segments/...).
  259 |     await page.route(/\/mundo([.?/]|$)/, async (rota) => {
  260 |       if (rota.request().resourceType() !== "document") await new Promise((r) => setTimeout(r, 3000))
  261 |       await rota.continue()
  262 |     })
  263 |     await page.goto("/personagens/amara")
  264 |     await page.waitForLoadState("networkidle")
  265 |     await page.evaluate(() => {
  266 |       const w = window as unknown as { __cls: number }
  267 |       w.__cls = 0
  268 |       new PerformanceObserver((l) => {
  269 |         for (const e of l.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) {
  270 |           if (!e.hadRecentInput) w.__cls += e.value
  271 |         }
  272 |       }).observe({ type: "layout-shift", buffered: false })
  273 |     })
  274 |     if (ehMobile(page)) {
  275 |       await page.locator("header button[aria-haspopup=dialog]").first().click()
  276 |       await page.getByRole("dialog").locator('a[href="/mundo"]').first().click()
  277 |     } else {
  278 |       await page.locator('header a[href="/mundo"]').first().click()
  279 |     }
  280 |     await page.waitForTimeout(800)
  281 |     const conteudoJaVisivel = await page.getByRole("heading", { level: 1, name: "Mundo" }).isVisible()
  282 |     const pasta = path.join(EVIDENCIAS, "HEU-02")
  283 |     mkdirSync(pasta, { recursive: true })
  284 |     const projeto = test.info().project.name
  285 |     await page.screenshot({ path: path.join(pasta, `mundo-carregando-${projeto}.png`) })
  286 |     const spinners = await page.locator(".animate-spin, [role=progressbar]").count()
  287 |     const skeleton = await page.locator('[aria-label="Carregando o Mundo"]').count()
  288 |     await expect(page.getByRole("heading", { level: 1, name: "Mundo" })).toBeVisible({ timeout: 15_000 })
  289 |     await page.waitForTimeout(1000)
  290 |     const cls = await page.evaluate(() => Math.round((window as unknown as { __cls: number }).__cls * 1000) / 1000)
  291 |     const aprovado = spinners === 0 && cls < 0.05
  292 |     gravar("HEU-02", { tela: "/mundo", estado: "carregando", rscSegurado: "3000 ms", spinners, skeletonMundoVisivel: skeleton > 0, conteudoJaVisivel, clsNaTroca: cls, captura: `mundo-carregando-${projeto}.png`, aprovado })
  293 |     expect(aprovado).toBe(true)
  294 |   })
  295 | })
  296 | 
```