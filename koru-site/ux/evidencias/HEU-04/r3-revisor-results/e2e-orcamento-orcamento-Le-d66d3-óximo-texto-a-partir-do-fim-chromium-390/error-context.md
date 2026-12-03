# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\orcamento\orcamento.spec.ts >> Leitora >> 3 · ir ao próximo texto a partir do fim
- Location: tests\e2e\orcamento\orcamento.spec.ts:183:7

# Error details

```
TimeoutError: page.goto: Timeout 45000ms exceeded.
Call log:
  - navigating to "http://localhost:3200/livro/12", waiting until "domcontentloaded"

```

```
Test timeout of 60000ms exceeded while running "afterEach" hook.
```

# Test source

```ts
  275 |   test("10 · ficha de qualquer personagem a partir da home", async ({ page }) => {
  276 |     await page.goto("/")
  277 |     await page.waitForLoadState("networkidle")
  278 |     await medir(page, 10, "ficha a partir de /", { mobile: 2, desktop: 2 }, async (t) => {
  279 |       // A home (Figma 55:150) já traz o carrossel de personagens: 1 toque.
  280 |       // Sem ele, o caminho é Mundo → ficha (2 toques).
  281 |       const direto = page.locator("main a[href^='/personagens/']").first()
  282 |       if (!(await direto.isVisible().catch(() => false))) {
  283 |         await t.tocar(page.locator("main a[href='/mundo']").first())
  284 |         await page.waitForURL(/\/mundo/)
  285 |       }
  286 |       await t.tocar(page.locator("main a[href^='/personagens/']").first())
  287 |     })
  288 |     await page.waitForURL(/\/personagens\//)
  289 |   })
  290 | 
  291 |   test("11 · ler o conto a partir da ficha", async ({ page }) => {
  292 |     await page.goto("/personagens/amara")
  293 |     await medir(page, 11, "conto a partir da ficha", { mobile: 1, desktop: 1 }, async (t) => {
  294 |       await t.tocar(page.getByRole("link", { name: "Ler o conto de Amara" }))
  295 |     })
  296 |     await expect(page).toHaveURL(/\/contos\/amara$/)
  297 |   })
  298 | 
  299 |   test("12 · buscar um termo e abrir o resultado", async ({ page }) => {
  300 |     await page.goto("/livro/01")
  301 |     await page.waitForLoadState("networkidle")
  302 |     const t = await medir(page, 12, "busca", { mobile: 3, desktop: 2 }, async (t) => {
  303 |       if (ehMobile(page)) {
  304 |         await t.tocar(page.locator("header").getByRole("button", { name: /menu/i }))
  305 |         await t.tocar(page.getByRole("combobox"))
  306 |       } else {
  307 |         await t.tecla(page, "/")
  308 |       }
  309 |       await t.preencher(page.getByRole("combobox"), "bomi veh")
  310 |       const opcao = page.getByRole("option", { name: /Bomi Veh/ }).first()
  311 |       await expect(opcao).toBeVisible()
  312 |       await t.tocar(opcao)
  313 |     })
  314 |     await expect(page).toHaveURL(/glossario-de-koru/)
  315 |     expect(t.campos).toBe(1)
  316 |   })
  317 | 
  318 |   test("13 · perguntar ao mundo", async ({ page }) => {
  319 |     // Sem simulação: no dev offline o mundo guarda a pergunta e oferece
  320 |     // "Tentar de novo"; com a IA ligada, a resposta chega e o aviso de
  321 |     // moderação aparece. Os dois fecham a tarefa em 2 toques.
  322 |     await page.goto("/perguntas-ao-mundo", { timeout: NAVEGACAO_DEV_MS })
  323 |     await medir(page, 13, "perguntar ao mundo", { mobile: 2, desktop: 2 }, async (t) => {
  324 |       const campo = page.getByLabel("Pergunte ao mundo")
  325 |       await t.tocar(campo)
  326 |       await campo.fill("O que é o Bomi Veh?")
  327 |       await t.tocar(page.getByRole("button", { name: "Enviar" }))
  328 |     })
  329 |     await expect(page.getByText(/sua pergunta fic(a|ou) guardada/i)).toBeVisible({ timeout: 20_000 })
  330 |   })
  331 | 
  332 |   test("14 · galeria (N/A: removida por decisão da autora)", async ({ request }) => {
  333 |     // MUN-04 sem objeto vivo: a rota deixou de existir e responde 404.
  334 |     expect((await request.get("/galeria", { maxRedirects: 0 })).status()).toBe(404)
  335 |     registrar(test.info().project.name, { tarefa: 14, nome: "galeria removida (N/A)", limite: 0, medido: 0, campos: 0 })
  336 |   })
  337 | })
  338 | 
  339 | /* ─── Admin ───────────────────────────────────────────────────────── */
  340 | 
  341 | /** Rascunhos criados pelos testes: apagados no fim para não vazarem na lista do admin (ADM-01). */
  342 | const criados: { url: string; titulo: string }[] = []
  343 | 
  344 | async function criarRascunho(page: Page, titulo: string) {
  345 |   await page.goto("/admin/texto/novo")
  346 |   await page.getByLabel("Título").fill(titulo)
  347 |   await page.getByRole("button", { name: "Criar rascunho" }).click()
  348 |   await page.waitForURL(/\/admin\/texto\/contos\//)
  349 |   criados.push({ url: page.url(), titulo })
  350 |   return page.url()
  351 | }
  352 | 
  353 | /** Arquiva e exclui para sempre (o modo offline grava na memória do processo, nunca em content/). */
  354 | async function apagarCriados(page: Page) {
  355 |   while (criados.length) {
  356 |     const { url, titulo } = criados.pop()!
  357 |     try {
  358 |       await page.goto(url)
  359 |       const b = barra(page)
  360 |       if (!(await b.getByText("Arquivado").count())) {
  361 |         await b.getByRole("button", { name: "Publicar" }).click({ timeout: 5000 })
  362 |         await page.getByRole("dialog").getByRole("button", { name: "Arquivar" }).click({ timeout: 5000 })
  363 |         await expect(b).toContainText("Arquivado")
  364 |       }
  365 |       await b.getByRole("button", { name: "Opções" }).click({ timeout: 5000 })
  366 |       await page.getByRole("dialog").getByRole("button", { name: "Excluir para sempre" }).click({ timeout: 5000 })
  367 |       await page.getByRole("alertdialog").getByRole("button", { name: `Excluir “${titulo}”` }).click({ timeout: 5000 })
  368 |       await page.waitForURL(/\/admin$/, { timeout: 10_000 })
  369 |     } catch {
  370 |       /* limpeza é melhor esforço: não derruba o teste que já passou */
  371 |     }
  372 |   }
  373 | }
  374 | 
> 375 | test.afterEach(async ({ page }) => {
      |      ^ Test timeout of 60000ms exceeded while running "afterEach" hook.
  376 |   await apagarCriados(page)
  377 |   // Rede de segurança (ADM-06): sobras de execuções antigas saem da entrada.
  378 |   await page.request.delete("/api/admin/textos-teste").catch(() => undefined)
  379 | })
  380 | 
  381 | const barra = (page: Page) => page.locator("[data-slot=barra-publicar]")
  382 | const navAdmin = (page: Page) => page.getByRole("navigation", { name: "Admin" })
  383 | 
  384 | /** Link da navegação do admin; no celular ela pode morar num sheet (conta +1 toque). */
  385 | async function irNoAdmin(page: Page, t: Contador, nome: string) {
  386 |   const link = navAdmin(page).getByRole("link", { name: nome })
  387 |   if (!(await link.isVisible())) await t.tocar(page.getByRole("button", { name: /menu/i }))
  388 |   await t.tocar(navAdmin(page).getByRole("link", { name: nome }))
  389 | }
  390 | 
  391 | function wav(segundos: number): Buffer {
  392 |   const taxa = 8000
  393 |   const n = taxa * segundos
  394 |   const b = Buffer.alloc(44 + n * 2)
  395 |   b.write("RIFF", 0)
  396 |   b.writeUInt32LE(36 + n * 2, 4)
  397 |   b.write("WAVE", 8)
  398 |   b.write("fmt ", 12)
  399 |   b.writeUInt32LE(16, 16)
  400 |   b.writeUInt16LE(1, 20)
  401 |   b.writeUInt16LE(1, 22)
  402 |   b.writeUInt32LE(taxa, 24)
  403 |   b.writeUInt32LE(taxa * 2, 28)
  404 |   b.writeUInt16LE(2, 32)
  405 |   b.writeUInt16LE(16, 34)
  406 |   b.write("data", 36)
  407 |   b.writeUInt32LE(n * 2, 40)
  408 |   for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(2000 * Math.sin(i / 10)), 44 + i * 2)
  409 |   return b
  410 | }
  411 | 
  412 | /**
  413 |  * MP3 de silêncio (MPEG-1 Layer III, 128 kbps, 44,1 kHz): quadros de 417
  414 |  * bytes com cabeçalho e o resto zerado. O teste 19 usa MP3 porque o
  415 |  * Chromium do Playwright não tem codificador AAC: um WAV ali cai, de
  416 |  * propósito, no aviso "Este navegador não consegue converter WAV".
  417 |  */
  418 | function mp3(segundos: number): Buffer {
  419 |   const quadros = Math.ceil((segundos * 44100) / 1152)
  420 |   const quadro = Buffer.alloc(417)
  421 |   quadro.set([0xff, 0xfb, 0x90, 0x64])
  422 |   return Buffer.concat(Array.from({ length: quadros }, () => quadro))
  423 | }
  424 | 
  425 | const PNG = Buffer.from(
  426 |   "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  427 |   "base64"
  428 | )
  429 | 
  430 | test.describe("Admin", () => {
  431 |   test.beforeEach(async ({ page }) => {
  432 |     if (!test.info().title.startsWith("15")) await exigirAdmin(page)
  433 |   })
  434 | 
  435 |   test("15 · entrar no admin com 1 login", async ({ page }) => {
  436 |     const producao = Boolean(process.env.E2E_PRODUCAO)
  437 |     const email = process.env.E2E_ADMIN_EMAIL ?? "autora@exemplo.com"
  438 |     const senha = process.env.E2E_ADMIN_SENHA ?? "senha-de-teste-123"
  439 |     if (producao) {
  440 |       await page.goto("/admin")
  441 |       await page.waitForURL(/\/entrar/)
  442 |     } else {
  443 |       // Sem Supabase: a rota de login responde como a de produção (200) e o
  444 |       // offline já libera /admin. Mede-se o mesmo formulário, com os mesmos toques.
  445 |       await page.route("**/api/auth/user-login", (r) =>
  446 |         r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true }) })
  447 |       )
  448 |       await page.goto("/entrar?next=/admin")
  449 |       await page.waitForLoadState("networkidle")
  450 |     }
  451 |     await medir(page, 15, "entrar no admin", { mobile: 1, desktop: 1 }, async (t) => {
  452 |       await t.preencher(page.getByLabel("E-mail"), email)
  453 |       await t.preencher(page.getByLabel("Senha"), senha)
  454 |       await t.tocar(page.getByRole("button", { name: "Entrar" }))
  455 |     })
  456 |     await page.waitForURL(/\/admin$/)
  457 |   })
  458 | 
  459 |   test("16 e 18 · publicar em 3 e desfazer em 1", async ({ page }, info) => {
  460 |     const titulo = `Orçamento publicar ${info.project.name} ${Date.now()}`
  461 |     await criarRascunho(page, titulo)
  462 |     await page.goto("/admin")
  463 |     await medir(page, 16, "publicar", { mobile: 3, desktop: 3 }, async (t) => {
  464 |       await t.tocar(page.getByRole("link", { name: new RegExp(titulo) }))
  465 |       await t.tocar(barra(page).getByRole("button", { name: "Publicar" }))
  466 |       await t.tocar(page.getByRole("dialog").getByRole("button", { name: "Agora" }))
  467 |     })
  468 |     await expect(barra(page)).toContainText("No ar")
  469 |     await medir(page, 18, "desfazer", { mobile: 1, desktop: 1 }, async (t) => {
  470 |       // O Desfazer do aviso "Publicado." (pode haver outro aviso na pilha).
  471 |       await t.tocar(
  472 |         page.locator("[data-sonner-toast]").filter({ hasText: "Publicado." }).getByRole("button", { name: "Desfazer" })
  473 |       )
  474 |     })
  475 |     await expect(barra(page)).toContainText("Rascunho")
```