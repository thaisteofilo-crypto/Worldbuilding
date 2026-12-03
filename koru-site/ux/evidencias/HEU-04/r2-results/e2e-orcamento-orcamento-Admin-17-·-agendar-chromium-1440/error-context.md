# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\orcamento\orcamento.spec.ts >> Admin >> 17 · agendar
- Location: tests\e2e\orcamento\orcamento.spec.ts:472:7

# Error details

```
Test timeout of 60000ms exceeded.
```

```
Error: page.goto: net::ERR_ABORTED at http://localhost:3200/admin
Call log:
  - navigating to "http://localhost:3200/admin", waiting until "load"

```

```
Test timeout of 60000ms exceeded while running "afterEach" hook.
```

# Page snapshot

```yaml
- generic [ref=f3e2]:
  - link "Pular para o conteúdo" [ref=f3e3] [cursor=pointer]:
    - /url: "#admin-conteudo"
  - banner [ref=f3e4]:
    - generic [ref=f3e5]:
      - link "Korú · início" [ref=f3e6] [cursor=pointer]:
        - /url: /
      - navigation "Admin" [ref=f3e7]:
        - list [ref=f3e8]:
          - listitem [ref=f3e9]:
            - link "Escrever" [ref=f3e10] [cursor=pointer]:
              - /url: /admin
          - listitem [ref=f3e11]:
            - link "Leitoras" [ref=f3e12] [cursor=pointer]:
              - /url: /admin/leitoras
          - listitem [ref=f3e13]:
            - link "Arquivo" [ref=f3e14] [cursor=pointer]:
              - /url: /admin/arquivo
  - main:
    - generic:
      - status "Carregando"
```

# Test source

```ts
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
  289 |     await expect(page).toHaveURL(/\/contos\/amara$/)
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
> 369 | test.afterEach(async ({ page }) => {
      |      ^ Test timeout of 60000ms exceeded while running "afterEach" hook.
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
  390 |   b.writeUInt32LE(36 + n * 2, 4)
  391 |   b.write("WAVE", 8)
  392 |   b.write("fmt ", 12)
  393 |   b.writeUInt32LE(16, 16)
  394 |   b.writeUInt16LE(1, 20)
  395 |   b.writeUInt16LE(1, 22)
  396 |   b.writeUInt32LE(taxa, 24)
  397 |   b.writeUInt32LE(taxa * 2, 28)
  398 |   b.writeUInt16LE(2, 32)
  399 |   b.writeUInt16LE(16, 34)
  400 |   b.write("data", 36)
  401 |   b.writeUInt32LE(n * 2, 40)
  402 |   for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(2000 * Math.sin(i / 10)), 44 + i * 2)
  403 |   return b
  404 | }
  405 | 
  406 | /**
  407 |  * MP3 de silêncio (MPEG-1 Layer III, 128 kbps, 44,1 kHz): quadros de 417
  408 |  * bytes com cabeçalho e o resto zerado. O teste 19 usa MP3 porque o
  409 |  * Chromium do Playwright não tem codificador AAC: um WAV ali cai, de
  410 |  * propósito, no aviso "Este navegador não consegue converter WAV".
  411 |  */
  412 | function mp3(segundos: number): Buffer {
  413 |   const quadros = Math.ceil((segundos * 44100) / 1152)
  414 |   const quadro = Buffer.alloc(417)
  415 |   quadro.set([0xff, 0xfb, 0x90, 0x64])
  416 |   return Buffer.concat(Array.from({ length: quadros }, () => quadro))
  417 | }
  418 | 
  419 | const PNG = Buffer.from(
  420 |   "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  421 |   "base64"
  422 | )
  423 | 
  424 | test.describe("Admin", () => {
  425 |   test.beforeEach(async ({ page }) => {
  426 |     if (!test.info().title.startsWith("15")) await exigirAdmin(page)
  427 |   })
  428 | 
  429 |   test("15 · entrar no admin com 1 login", async ({ page }) => {
  430 |     const producao = Boolean(process.env.E2E_PRODUCAO)
  431 |     const email = process.env.E2E_ADMIN_EMAIL ?? "autora@exemplo.com"
  432 |     const senha = process.env.E2E_ADMIN_SENHA ?? "senha-de-teste-123"
  433 |     if (producao) {
  434 |       await page.goto("/admin")
  435 |       await page.waitForURL(/\/entrar/)
  436 |     } else {
  437 |       // Sem Supabase: a rota de login responde como a de produção (200) e o
  438 |       // offline já libera /admin. Mede-se o mesmo formulário, com os mesmos toques.
  439 |       await page.route("**/api/auth/user-login", (r) =>
  440 |         r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true }) })
  441 |       )
  442 |       await page.goto("/entrar?next=/admin")
  443 |       await page.waitForLoadState("networkidle")
  444 |     }
  445 |     await medir(page, 15, "entrar no admin", { mobile: 1, desktop: 1 }, async (t) => {
  446 |       await t.preencher(page.getByLabel("E-mail"), email)
  447 |       await t.preencher(page.getByLabel("Senha"), senha)
  448 |       await t.tocar(page.getByRole("button", { name: "Entrar" }))
  449 |     })
  450 |     await page.waitForURL(/\/admin$/)
  451 |   })
  452 | 
  453 |   test("16 e 18 · publicar em 3 e desfazer em 1", async ({ page }, info) => {
  454 |     const titulo = `Orçamento publicar ${info.project.name} ${Date.now()}`
  455 |     await criarRascunho(page, titulo)
  456 |     await page.goto("/admin")
  457 |     await medir(page, 16, "publicar", { mobile: 3, desktop: 3 }, async (t) => {
  458 |       await t.tocar(page.getByRole("link", { name: new RegExp(titulo) }))
  459 |       await t.tocar(barra(page).getByRole("button", { name: "Publicar" }))
  460 |       await t.tocar(page.getByRole("dialog").getByRole("button", { name: "Agora" }))
  461 |     })
  462 |     await expect(barra(page)).toContainText("No ar")
  463 |     await medir(page, 18, "desfazer", { mobile: 1, desktop: 1 }, async (t) => {
  464 |       // O Desfazer do aviso "Publicado." (pode haver outro aviso na pilha).
  465 |       await t.tocar(
  466 |         page.locator("[data-sonner-toast]").filter({ hasText: "Publicado." }).getByRole("button", { name: "Desfazer" })
  467 |       )
  468 |     })
  469 |     await expect(barra(page)).toContainText("Rascunho")
```