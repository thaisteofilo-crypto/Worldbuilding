# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\orcamento\orcamento.spec.ts >> Leitora >> 11 · ler o conto a partir da ficha
- Location: tests\e2e\orcamento\orcamento.spec.ts:284:7

# Error details

```
Error: expect(page).toHaveURL(expected) failed

Expected pattern: /\/contos\/amara$/
Received string:  "http://localhost:3200/personagens/amara"
Timeout: 10000ms

Call log:
  - Expect "toHaveURL" with timeout 10000ms
    23 × locator resolved to <html lang="pt-BR" class="__variable_365cbc">…</html>
       - unexpected value "http://localhost:3200/personagens/amara"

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
          - /url: /contos/amara
      - listitem:
        - link "Livro":
          - /url: /livro/01
  - button "Buscar"
  - link "Entrar":
    - /url: /entrar
- main:
  - article "Amara":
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
  - link "Korú":
    - /url: /
  - paragraph: Um mundo cuja física é baseada em memória.
- alert
- region "Avisos alt+T"
```

# Test source

```ts
  189 |     await medir(page, 4, "seção N", { mobile: 2, desktop: 1 }, async (t) => {
  190 |       await abrirPainelSeMobile(page, t)
  191 |       await t.tocar(painel(page).getByRole("navigation", { name: "Sumário" }).getByRole("link", { name: /^IV\./ }))
  192 |     })
  193 |     await expect
  194 |       .poll(() => page.evaluate(() => document.getElementById("iv-o-que-chegou-perto-sem-chegar")!.getBoundingClientRect().top), {
  195 |         timeout: 3000,
  196 |       })
  197 |       .toBeLessThan(140)
  198 |   })
  199 | 
  200 |   test("5 · ajustar o tamanho do texto", async ({ page }) => {
  201 |     await abrirLeitura(page, "/contos/amara")
  202 |     await rolarAte(page, 8)
  203 |     const tamanho = () => page.locator(`${CORPO} p`).first().evaluate((p) => parseFloat(getComputedStyle(p).fontSize))
  204 |     const antes = await tamanho()
  205 |     await medir(page, 5, "tamanho do texto", { mobile: 2, desktop: 2 }, async (t) => {
  206 |       await abrirPainelSeMobile(page, t)
  207 |       await t.tocar(painel(page).getByRole("button", { name: /aumentar o texto/i }))
  208 |     })
  209 |     await expect.poll(tamanho).toBeGreaterThan(antes)
  210 |   })
  211 | 
  212 |   test("6 · ouvir o texto", async ({ page }) => {
  213 |     await abrirLeitura(page, "/contos/amara")
  214 |     await exigirAudio(page)
  215 |     await medir(page, 6, "ouvir", { mobile: 1, desktop: 1 }, async (t) => {
  216 |       const botao = ehMobile(page)
  217 |         ? page.getByRole("button", { name: /^Ouvir Amara/ })
  218 |         : page.locator("aside").getByRole("button", { name: /^Ouvir Amara/ })
  219 |       await t.tocar(botao)
  220 |     })
  221 |     await expect.poll(() => page.evaluate(() => !document.querySelector("audio")?.paused)).toBe(true)
  222 |   })
  223 | 
  224 |   test("7 · ouvir a partir do parágrafo visível", async ({ page }) => {
  225 |     await abrirLeitura(page, "/contos/amara")
  226 |     await exigirAudio(page)
  227 |     await rolarAte(page, 25)
  228 |     await medir(page, 7, "ouvir daqui", { mobile: 2, desktop: 2 }, async (t) => {
  229 |       await abrirPainelSeMobile(page, t)
  230 |       await t.tocar(painel(page).getByRole("button", { name: "Ouvir daqui" }))
  231 |     })
  232 |     await expect.poll(() => page.evaluate(() => !document.querySelector("audio")?.paused)).toBe(true)
  233 |   })
  234 | 
  235 |   test("8 · significado de um termo do mundo", async ({ page }) => {
  236 |     await page.goto("/biblia/parte-05")
  237 |     await page.waitForLoadState("networkidle")
  238 |     const termo = page.locator("[data-glossario-termo]").first()
  239 |     await termo.scrollIntoViewIfNeeded()
  240 |     const url = page.url()
  241 |     await medir(page, 8, "termo do glossário", { mobile: 1, desktop: 1 }, async (t) => {
  242 |       await t.tocar(termo)
  243 |     })
  244 |     await expect(page.getByRole("dialog")).toBeVisible()
  245 |     expect(page.url()).toBe(url)
  246 |   })
  247 | 
  248 |   test("9 · ficha de um personagem citado no texto", async ({ page }) => {
  249 |     await abrirLeitura(page, "/contos/amara")
  250 |     await rolarAte(page, 8)
  251 |     await page.waitForTimeout(300)
  252 |     const antes = await paragrafoNoTopo(page)
  253 |     await medir(page, 9, "personagem citado", { mobile: 2, desktop: 2 }, async (t) => {
  254 |       await abrirPainelSeMobile(page, t)
  255 |       const lista = painel(page).locator('[data-slot="neste-conto"]')
  256 |       await lista.scrollIntoViewIfNeeded()
  257 |       await t.tocar(lista.getByRole("link").first())
  258 |     })
  259 |     await page.waitForURL(/\/personagens\//)
  260 |     // MUN-01: voltar devolve o mesmo ponto da leitura (desvio ≤ 1 parágrafo).
  261 |     await page.goBack()
  262 |     await page.waitForURL(/\/contos\/amara/)
  263 |     await page.waitForTimeout(800)
  264 |     const depois = await paragrafoNoTopo(page)
  265 |     expect(Math.abs(depois - antes)).toBeLessThanOrEqual(1)
  266 |   })
  267 | 
  268 |   test("10 · ficha de qualquer personagem a partir da home", async ({ page }) => {
  269 |     await page.goto("/")
  270 |     await page.waitForLoadState("networkidle")
  271 |     await medir(page, 10, "ficha a partir de /", { mobile: 2, desktop: 2 }, async (t) => {
  272 |       // A home (Figma 55:150) já traz o carrossel de personagens: 1 toque.
  273 |       // Sem ele, o caminho é Mundo → ficha (2 toques).
  274 |       const direto = page.locator("main a[href^='/personagens/']").first()
  275 |       if (!(await direto.isVisible().catch(() => false))) {
  276 |         await t.tocar(page.locator("main a[href='/mundo']").first())
  277 |         await page.waitForURL(/\/mundo/)
  278 |       }
  279 |       await t.tocar(page.locator("main a[href^='/personagens/']").first())
  280 |     })
  281 |     await page.waitForURL(/\/personagens\//)
  282 |   })
  283 | 
  284 |   test("11 · ler o conto a partir da ficha", async ({ page }) => {
  285 |     await page.goto("/personagens/amara")
  286 |     await medir(page, 11, "conto a partir da ficha", { mobile: 1, desktop: 1 }, async (t) => {
  287 |       await t.tocar(page.getByRole("link", { name: "Ler o conto de Amara" }))
  288 |     })
> 289 |     await expect(page).toHaveURL(/\/contos\/amara$/)
      |                        ^ Error: expect(page).toHaveURL(expected) failed
  290 |   })
  291 | 
  292 |   test("12 · buscar um termo e abrir o resultado", async ({ page }) => {
  293 |     await page.goto("/livro/01")
  294 |     await page.waitForLoadState("networkidle")
  295 |     const t = await medir(page, 12, "busca", { mobile: 3, desktop: 2 }, async (t) => {
  296 |       if (ehMobile(page)) {
  297 |         await t.tocar(page.locator("header").getByRole("button", { name: /menu/i }))
  298 |         await t.tocar(page.getByRole("combobox"))
  299 |       } else {
  300 |         await t.tecla(page, "/")
  301 |       }
  302 |       await t.preencher(page.getByRole("combobox"), "bomi veh")
  303 |       const opcao = page.getByRole("option", { name: /Bomi Veh/ }).first()
  304 |       await expect(opcao).toBeVisible()
  305 |       await t.tocar(opcao)
  306 |     })
  307 |     await expect(page).toHaveURL(/glossario-de-koru/)
  308 |     expect(t.campos).toBe(1)
  309 |   })
  310 | 
  311 |   test("13 · perguntar ao mundo", async ({ page }) => {
  312 |     // Resposta simulada: o teste mede a interface, não a IA.
  313 |     await page.route("**/api/koru-chat", (rota) =>
  314 |       rota.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ reply: "O Bomi Veh guarda o que passou." }) })
  315 |     )
  316 |     await page.goto("/perguntas-ao-mundo")
  317 |     await medir(page, 13, "perguntar ao mundo", { mobile: 2, desktop: 2 }, async (t) => {
  318 |       const campo = page.getByLabel("Pergunte ao mundo")
  319 |       await t.tocar(campo)
  320 |       await campo.fill("O que é o Bomi Veh?")
  321 |       await t.tocar(page.getByRole("button", { name: "Enviar" }))
  322 |     })
  323 |     await expect(page.getByText("O Bomi Veh guarda o que passou.")).toBeVisible()
  324 |   })
  325 | 
  326 |   test("14 · galeria (N/A: removida por decisão da autora)", async ({ request }) => {
  327 |     // MUN-04 sem objeto vivo: a rota deixou de existir e responde 404.
  328 |     expect((await request.get("/galeria", { maxRedirects: 0 })).status()).toBe(404)
  329 |     registrar(test.info().project.name, { tarefa: 14, nome: "galeria removida (N/A)", limite: 0, medido: 0, campos: 0 })
  330 |   })
  331 | })
  332 | 
  333 | /* ─── Admin ───────────────────────────────────────────────────────── */
  334 | 
  335 | /** Rascunhos criados pelos testes: apagados no fim para não vazarem na lista do admin (ADM-01). */
  336 | const criados: { url: string; titulo: string }[] = []
  337 | 
  338 | async function criarRascunho(page: Page, titulo: string) {
  339 |   await page.goto("/admin/texto/novo")
  340 |   await page.getByLabel("Título").fill(titulo)
  341 |   await page.getByRole("button", { name: "Criar rascunho" }).click()
  342 |   await page.waitForURL(/\/admin\/texto\/contos\//)
  343 |   criados.push({ url: page.url(), titulo })
  344 |   return page.url()
  345 | }
  346 | 
  347 | /** Arquiva e exclui para sempre (o modo offline grava na memória do processo, nunca em content/). */
  348 | async function apagarCriados(page: Page) {
  349 |   while (criados.length) {
  350 |     const { url, titulo } = criados.pop()!
  351 |     try {
  352 |       await page.goto(url)
  353 |       const b = barra(page)
  354 |       if (!(await b.getByText("Arquivado").count())) {
  355 |         await b.getByRole("button", { name: "Publicar" }).click({ timeout: 5000 })
  356 |         await page.getByRole("dialog").getByRole("button", { name: "Arquivar" }).click({ timeout: 5000 })
  357 |         await expect(b).toContainText("Arquivado")
  358 |       }
  359 |       await b.getByRole("button", { name: "Opções" }).click({ timeout: 5000 })
  360 |       await page.getByRole("dialog").getByRole("button", { name: "Excluir para sempre" }).click({ timeout: 5000 })
  361 |       await page.getByRole("alertdialog").getByRole("button", { name: `Excluir “${titulo}”` }).click({ timeout: 5000 })
  362 |       await page.waitForURL(/\/admin$/, { timeout: 10_000 })
  363 |     } catch {
  364 |       /* limpeza é melhor esforço: não derruba o teste que já passou */
  365 |     }
  366 |   }
  367 | }
  368 | 
  369 | test.afterEach(async ({ page }) => {
  370 |   await apagarCriados(page)
  371 |   // Rede de segurança (ADM-06): sobras de execuções antigas saem da entrada.
  372 |   await page.request.delete("/api/admin/textos-teste").catch(() => undefined)
  373 | })
  374 | 
  375 | const barra = (page: Page) => page.locator("[data-slot=barra-publicar]")
  376 | const navAdmin = (page: Page) => page.getByRole("navigation", { name: "Admin" })
  377 | 
  378 | /** Link da navegação do admin; no celular ela pode morar num sheet (conta +1 toque). */
  379 | async function irNoAdmin(page: Page, t: Contador, nome: string) {
  380 |   const link = navAdmin(page).getByRole("link", { name: nome })
  381 |   if (!(await link.isVisible())) await t.tocar(page.getByRole("button", { name: /menu/i }))
  382 |   await t.tocar(navAdmin(page).getByRole("link", { name: nome }))
  383 | }
  384 | 
  385 | function wav(segundos: number): Buffer {
  386 |   const taxa = 8000
  387 |   const n = taxa * segundos
  388 |   const b = Buffer.alloc(44 + n * 2)
  389 |   b.write("RIFF", 0)
```