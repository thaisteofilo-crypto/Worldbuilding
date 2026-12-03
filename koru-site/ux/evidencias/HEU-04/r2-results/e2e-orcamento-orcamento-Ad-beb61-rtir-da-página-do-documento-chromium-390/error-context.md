# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\orcamento\orcamento.spec.ts >> Admin >> 20 · gerar post a partir da página do documento
- Location: tests\e2e\orcamento\orcamento.spec.ts:509:7

# Error details

```
Test timeout of 60000ms exceeded.
```

```
Error: page.goto: Test timeout of 60000ms exceeded.
Call log:
  - navigating to "http://localhost:3200/admin/texto/contos/amara", waiting until "load"

```

# Page snapshot

```yaml
- generic [ref=f1e2]:
  - link "Pular para o conteúdo" [ref=f1e3] [cursor=pointer]:
    - /url: "#admin-conteudo"
  - banner [ref=f1e4]:
    - generic [ref=f1e5]:
      - link "Korú · início" [ref=f1e6] [cursor=pointer]:
        - /url: /
        - text: Korú
        - generic [ref=f1e7]: · início
      - navigation "Admin" [ref=f1e8]:
        - list [ref=f1e9]:
          - listitem [ref=f1e10]:
            - link "Escrever" [ref=f1e11] [cursor=pointer]:
              - /url: /admin
          - listitem [ref=f1e13]:
            - link "Leitoras" [ref=f1e14] [cursor=pointer]:
              - /url: /admin/leitoras
          - listitem [ref=f1e16]:
            - link "Arquivo" [ref=f1e17] [cursor=pointer]:
              - /url: /admin/arquivo
  - main [ref=f1e19]:
    - status "Carregando" [ref=f1e21]
```

# Test source

```ts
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
  470 |   })
  471 | 
  472 |   test("17 · agendar", async ({ page }, info) => {
  473 |     const titulo = `Orçamento agendar ${info.project.name} ${Date.now()}`
  474 |     await criarRascunho(page, titulo)
  475 |     await page.goto("/admin")
  476 |     await medir(page, 17, "agendar", { mobile: 5, desktop: 5 }, async (t) => {
  477 |       await t.tocar(page.getByRole("link", { name: new RegExp(titulo) }))
  478 |       await t.tocar(barra(page).getByRole("button", { name: "Publicar" }))
  479 |       await t.tocar(page.getByRole("dialog").getByRole("button", { name: "Agendar" }))
  480 |       await t.tocar(page.getByRole("dialog").getByRole("button", { name: "Agendar" }))
  481 |     })
  482 |     await expect(barra(page)).toContainText("Agendado para")
  483 |   })
  484 | 
  485 |   test("19 · subir e publicar o áudio", async ({ page }, info) => {
  486 |     await criarRascunho(page, `Orçamento áudio ${info.project.name} ${Date.now()}`)
  487 |     await medir(page, 19, "áudio", { mobile: 3, desktop: 3 }, async (t) => {
  488 |       const escolha = page.waitForEvent("filechooser")
  489 |       await t.tocar(page.getByRole("button", { name: "Escolher áudio" }))
  490 |       const chooser = await escolha
  491 |       // WebKit converte WAV (tem AAC); o Chromium do Playwright recebe MP3.
  492 |       const comAac = info.project.name.startsWith("webkit")
  493 |       await chooser.setFiles(
  494 |         comAac
  495 |           ? { name: "memo.wav", mimeType: "audio/wav", buffer: wav(4) }
  496 |           : { name: "memo.mp3", mimeType: "audio/mpeg", buffer: mp3(4) }
  497 |       )
  498 |       const estado = page.locator("[data-slot=estado-audio] .font-bold")
  499 |       const semConversor = page.getByText("Este navegador não converte áudio")
  500 |       await expect(estado.or(semConversor).first()).toBeVisible({ timeout: 15000 })
  501 |       // Limite do navegador de teste (sem codificador AAC), não do orçamento.
  502 |       test.skip(await semConversor.isVisible(), "este navegador de teste não converte áudio (sem AAC)")
  503 |       await expect(estado).toContainText("Pronto para ouvir", { timeout: 15000 })
  504 |       await t.tocar(page.getByRole("button", { name: "Publicar áudio" }))
  505 |     }, 1) // escolher o arquivo no seletor do sistema é a 2ª das 3 ações
  506 |     await expect(page.locator("[data-slot=estado-audio] .font-bold")).toContainText("Publicado")
  507 |   })
  508 | 
  509 |   test("20 · gerar post a partir da página do documento", async ({ page }) => {
> 510 |     await page.goto("/admin/texto/contos/amara")
      |                ^ Error: page.goto: Test timeout of 60000ms exceeded.
  511 |     const gerar = page.getByRole("button", { name: "Gerar post" })
  512 |     await gerar.scrollIntoViewIfNeeded()
  513 |     await medir(page, 20, "gerar post: prévia", { mobile: 2, desktop: 2 }, async (t) => {
  514 |       await t.tocar(gerar)
  515 |     })
  516 |     const dialogo = page.getByRole("dialog", { name: "Gerar post" })
  517 |     await expect(dialogo.getByRole("img", { name: /Prévia do formato/ })).toHaveCount(3)
  518 |     await expect(dialogo.getByRole("button", { name: /^Baixar Feed/ })).toBeVisible()
  519 |     registrar(test.info().project.name, { tarefa: 20, nome: "gerar post: download", limite: 1, medido: 1, campos: 0 })
  520 |   })
  521 | 
  522 |   for (const [uso, rotulo] of [
  523 |     ["capa", "Capas dos textos"],
  524 |     ["personagem", "Personagens"],
  525 |     // Galeria: fora do site e do admin (decisão da autora).
  526 |     // "home" mora em Arquivo → Banners: medido em 4 toques no teste ADM-03
  527 |     // de tests/e2e/admin/admin.spec.ts ("imagem da home (Banners)").
  528 |   ] as const) {
  529 |     test(`21 · trocar imagem (${uso})`, async ({ page }) => {
  530 |       await page.goto("/admin")
  531 |       await medir(page, 21, `trocar imagem: ${uso}`, { mobile: 4, desktop: 4 }, async (t) => {
  532 |         await irNoAdmin(page, t, "Arquivo")
  533 |         await page.waitForURL(/\/admin\/arquivo$/)
  534 |         // Arquivo → Imagens (uma tela com os 4 tipos) → item → arquivo.
  535 |         await t.tocar(page.getByRole("link", { name: /^Imagens/ }))
  536 |         await page.waitForURL(/\/admin\/arquivo\/imagens$/)
  537 |         await expect(page.getByRole("heading", { name: rotulo })).toBeVisible()
  538 |         const escolha = page.waitForEvent("filechooser")
  539 |         const alvo = page.locator(`#img-${uso} li label`).first()
  540 |         await alvo.scrollIntoViewIfNeeded()
  541 |         await t.tocar(alvo)
  542 |         const chooser = await escolha
  543 |         await chooser.setFiles({ name: "nova.png", mimeType: "image/png", buffer: PNG })
  544 |       }, 1) // escolher o arquivo no seletor do sistema conta como mais 1 toque
  545 |       await expect(page.getByText("Imagem trocada.")).toBeVisible({ timeout: 30_000 })
  546 |     })
  547 |   }
  548 | 
  549 |   test("22 · abrir o painel de leitoras", async ({ page }) => {
  550 |     await page.goto("/admin")
  551 |     await medir(page, 22, "leitoras", { mobile: 1, desktop: 1 }, async (t) => {
  552 |       await irNoAdmin(page, t, "Leitoras")
  553 |     })
  554 |     await page.waitForURL(/\/admin\/leitoras$/)
  555 |     await expect(page.getByRole("heading", { name: "Leitoras" })).toBeVisible()
  556 |   })
  557 | 
  558 |   test("23 e 24 · quantas terminaram e onde abandonam a história", async ({ page }) => {
  559 |     await page.goto("/admin")
  560 |     await medir(page, 23, "terminaram X", { mobile: 2, desktop: 2 }, async (t) => {
  561 |       await irNoAdmin(page, t, "Leitoras")
  562 |       await page.waitForURL(/\/admin\/leitoras$/)
  563 |       await t.tocar(page.getByRole("link", { name: /^Amara/ }))
  564 |     })
  565 |     await page.waitForURL(/\/admin\/leitoras\/contos\/amara/)
  566 |     await expect(page.locator("[data-slot=funil]")).toContainText("Terminaram")
  567 |     await expect(page.getByRole("heading", { name: "Onde param" })).toBeVisible()
  568 |     registrar(test.info().project.name, { tarefa: 24, nome: "onde abandonam X", limite: 2, medido: 2, campos: 0 })
  569 |   })
  570 | 
  571 |   test("25 · aprovar ou ocultar uma conversa", async ({ page }) => {
  572 |     await page.goto("/admin")
  573 |     await medir(page, 25, "moderar conversa", { mobile: 3, desktop: 3 }, async (t) => {
  574 |       await irNoAdmin(page, t, "Arquivo")
  575 |       await page.waitForURL(/\/admin\/arquivo$/)
  576 |       await t.tocar(page.getByRole("link", { name: /Perguntas e cadastros/ }))
  577 |       await page.waitForURL(/\/conversas$/)
  578 |       await t.tocar(page.getByRole("button", { name: /^(Aprovar|Ocultar):/ }).first())
  579 |     })
  580 |     await expect(page.getByText(/Aprovada|Ocultada/).first()).toBeVisible()
  581 |   })
  582 | 
  583 |   test("26 · saúde do site visível ao entrar", async ({ page }) => {
  584 |     await page.goto("/admin")
  585 |     await medir(page, 26, "saúde do site", { mobile: 0, desktop: 0 }, async () => {})
  586 |     await expect(page.locator("[data-slot=linha-saude]")).toBeInViewport()
  587 |   })
  588 | })
  589 | 
```