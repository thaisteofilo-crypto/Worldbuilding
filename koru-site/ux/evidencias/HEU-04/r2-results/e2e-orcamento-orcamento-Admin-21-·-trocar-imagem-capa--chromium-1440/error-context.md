# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\orcamento\orcamento.spec.ts >> Admin >> 21 · trocar imagem (capa)
- Location: tests\e2e\orcamento\orcamento.spec.ts:529:9

# Error details

```
Test timeout of 60000ms exceeded.
```

```
Error: page.waitForURL: Test timeout of 60000ms exceeded.
=========================== logs ===========================
  "domcontentloaded" event fired
============================================================
```

# Page snapshot

```yaml
- generic [ref=f2e2]:
  - link "Pular para o conteúdo" [ref=f2e3] [cursor=pointer]:
    - /url: "#admin-conteudo"
  - banner [ref=f2e4]:
    - generic [ref=f2e5]:
      - link "Korú · início" [ref=f2e6] [cursor=pointer]:
        - /url: /
        - text: Korú
        - generic [ref=f2e7]: · início
      - navigation "Admin" [ref=f2e8]:
        - list [ref=f2e9]:
          - listitem [ref=f2e10]:
            - link "Escrever" [ref=f2e11] [cursor=pointer]:
              - /url: /admin
          - listitem [ref=f2e13]:
            - link "Leitoras" [ref=f2e14] [cursor=pointer]:
              - /url: /admin/leitoras
          - listitem [ref=f2e16]:
            - link "Arquivo" [ref=f2e17] [cursor=pointer]:
              - /url: /admin/arquivo
  - main [ref=f2e19]:
    - generic [ref=f2e21]:
      - generic [ref=f2e22]:
        - generic [ref=f2e23]:
          - heading "Arquivo" [level=1] [ref=f2e24]
          - paragraph [ref=f2e25]: "O que muda pouco: imagens, banners, perguntas e configurações."
        - list "Seções do Arquivo" [ref=f2e26]:
          - listitem [ref=f2e27]:
            - link "Imagens Capas dos textos e retratos dos personagens" [ref=f2e28] [cursor=pointer]:
              - /url: /admin/arquivo/imagens
              - generic [ref=f2e31]: Imagens
              - generic [ref=f2e32]: Capas dos textos e retratos dos personagens
          - listitem [ref=f2e33]:
            - link "Perguntas e cadastros Aprovar perguntas ao mundo e ver quem criou conta Há perguntas esperando você" [ref=f2e34] [cursor=pointer]:
              - /url: /admin/arquivo/conversas
              - generic [ref=f2e37]: Perguntas e cadastros
              - generic [ref=f2e38]: Aprovar perguntas ao mundo e ver quem criou conta
              - generic [ref=f2e39]: Há perguntas esperando você
          - listitem [ref=f2e40]:
            - link "Configurações Título do site, frase de abertura e chamadas" [ref=f2e41] [cursor=pointer]:
              - /url: /admin/arquivo/configuracoes
              - generic [ref=f2e44]: Configurações
              - generic [ref=f2e45]: Título do site, frase de abertura e chamadas
      - region [ref=f2e46]:
        - generic [ref=f2e47]:
          - heading "Banners" [level=2] [ref=f2e48]
          - paragraph [ref=f2e49]: A imagem de cada área do site. Trocar dá para desfazer.
        - region "Página inicial" [ref=f2e50]:
          - heading "Página inicial" [level=3] [ref=f2e51]
          - list [ref=f2e52]:
            - listitem [ref=f2e53]:
              - generic [ref=f2e56]:
                - heading "Abertura da home" [level=4] [ref=f2e57]
                - paragraph [ref=f2e58]: A imagem grande no topo da página inicial.
                - 'button "Enviar imagem: Abertura da home" [ref=f2e59]': Enviar imagem
                - group [ref=f2e60]:
                  - 'generic "Descrição : Abertura da home" [ref=f2e61] [cursor=pointer]':
                    - text: Descrição
                    - generic [ref=f2e62]: ": Abertura da home"
              - button [aria-hidden] [ref=f2e63]
            - listitem [ref=f2e64]:
              - generic [ref=f2e67]:
                - heading "Cartão do Livro" [level=4] [ref=f2e68]
                - paragraph [ref=f2e69]: O cartão do Livro, na página inicial.
                - 'button "Enviar imagem: Cartão do Livro" [ref=f2e70]': Enviar imagem
              - button [aria-hidden] [ref=f2e71]
            - listitem [ref=f2e72]:
              - generic [ref=f2e75]:
                - heading "Cartão dos Contos" [level=4] [ref=f2e76]
                - paragraph [ref=f2e77]: O cartão dos Contos, na página inicial.
                - 'button "Enviar imagem: Cartão dos Contos" [ref=f2e78]': Enviar imagem
              - button [aria-hidden] [ref=f2e79]
            - listitem [ref=f2e80]:
              - generic [ref=f2e83]:
                - heading "Cartão do Mundo" [level=4] [ref=f2e84]
                - paragraph [ref=f2e85]: O cartão do Mundo, na página inicial.
                - 'button "Enviar imagem: Cartão do Mundo" [ref=f2e86]': Enviar imagem
              - button [aria-hidden] [ref=f2e87]
        - region "Abertura de cada obra" [ref=f2e88]:
          - heading "Abertura de cada obra" [level=3] [ref=f2e89]
          - list [ref=f2e90]:
            - listitem [ref=f2e91]:
              - generic [ref=f2e94]:
                - heading "Abertura do Livro" [level=4] [ref=f2e95]
                - paragraph [ref=f2e96]: A abertura da página do Livro.
                - 'button "Enviar imagem: Abertura do Livro" [ref=f2e97]': Enviar imagem
                - group [ref=f2e98]:
                  - 'generic "Descrição : Abertura do Livro" [ref=f2e99] [cursor=pointer]':
                    - text: Descrição
                    - generic [ref=f2e100]: ": Abertura do Livro"
              - button [aria-hidden] [ref=f2e101]
            - listitem [ref=f2e102]:
              - generic [ref=f2e105]:
                - heading "Abertura dos Contos" [level=4] [ref=f2e106]
                - paragraph [ref=f2e107]: A abertura da página dos Contos.
                - 'button "Enviar imagem: Abertura dos Contos" [ref=f2e108]': Enviar imagem
                - group [ref=f2e109]:
                  - 'generic "Descrição : Abertura dos Contos" [ref=f2e110] [cursor=pointer]':
                    - text: Descrição
                    - generic [ref=f2e111]: ": Abertura dos Contos"
              - button [aria-hidden] [ref=f2e112]
            - listitem [ref=f2e113]:
              - generic [ref=f2e116]:
                - heading "Abertura do Mundo" [level=4] [ref=f2e117]
                - paragraph [ref=f2e118]: A abertura da página do Mundo.
                - 'button "Enviar imagem: Abertura do Mundo" [ref=f2e119]': Enviar imagem
                - group [ref=f2e120]:
                  - 'generic "Descrição : Abertura do Mundo" [ref=f2e121] [cursor=pointer]':
                    - text: Descrição
                    - generic [ref=f2e122]: ": Abertura do Mundo"
              - button [aria-hidden] [ref=f2e123]
        - region "Outras telas" [ref=f2e124]:
          - heading "Outras telas" [level=3] [ref=f2e125]
          - list [ref=f2e126]:
            - listitem [ref=f2e127]:
              - generic [ref=f2e130]:
                - heading "Tela de entrar" [level=4] [ref=f2e131]
                - paragraph [ref=f2e132]: A tela de entrar.
                - 'button "Enviar imagem: Tela de entrar" [ref=f2e133]': Enviar imagem
                - group [ref=f2e134]:
                  - 'generic "Descrição : Tela de entrar" [ref=f2e135] [cursor=pointer]':
                    - text: Descrição
                    - generic [ref=f2e136]: ": Tela de entrar"
              - button [aria-hidden] [ref=f2e137]
            - listitem [ref=f2e138]:
              - generic [ref=f2e141]:
                - heading "Aviso de lista vazia" [level=4] [ref=f2e142]
                - paragraph [ref=f2e143]: O aviso de quando não há nada para mostrar.
                - 'button "Enviar imagem: Aviso de lista vazia" [ref=f2e144]': Enviar imagem
                - group [ref=f2e145]:
                  - 'generic "Descrição : Aviso de lista vazia" [ref=f2e146] [cursor=pointer]':
                    - text: Descrição
                    - generic [ref=f2e147]: ": Aviso de lista vazia"
              - button [aria-hidden] [ref=f2e148]
            - listitem [ref=f2e149]:
              - generic [ref=f2e152]:
                - heading "Página não encontrada" [level=4] [ref=f2e153]
                - paragraph [ref=f2e154]: A página que aparece quando o endereço não existe.
                - 'button "Enviar imagem: Página não encontrada" [ref=f2e155]': Enviar imagem
                - group [ref=f2e156]:
                  - 'generic "Descrição : Página não encontrada" [ref=f2e157] [cursor=pointer]':
                    - text: Descrição
                    - generic [ref=f2e158]: ": Página não encontrada"
              - button [aria-hidden] [ref=f2e159]
            - listitem [ref=f2e160]:
              - generic [ref=f2e163]:
                - heading "Manutenção" [level=4] [ref=f2e164]
                - paragraph [ref=f2e165]: A tela de quando o site está em manutenção.
                - 'button "Enviar imagem: Manutenção" [ref=f2e166]': Enviar imagem
                - group [ref=f2e167]:
                  - 'generic "Descrição : Manutenção" [ref=f2e168] [cursor=pointer]':
                    - text: Descrição
                    - generic [ref=f2e169]: ": Manutenção"
              - button [aria-hidden] [ref=f2e170]
```

# Test source

```ts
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
  510 |     await page.goto("/admin/texto/contos/amara")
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
> 533 |         await page.waitForURL(/\/admin\/arquivo$/)
      |                    ^ Error: page.waitForURL: Test timeout of 60000ms exceeded.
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