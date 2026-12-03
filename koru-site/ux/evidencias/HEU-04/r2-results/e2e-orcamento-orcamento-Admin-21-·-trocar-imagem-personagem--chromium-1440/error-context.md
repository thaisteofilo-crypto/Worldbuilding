# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\orcamento\orcamento.spec.ts >> Admin >> 21 · trocar imagem (personagem)
- Location: tests\e2e\orcamento\orcamento.spec.ts:529:9

# Error details

```
Test timeout of 60000ms exceeded.
```

```
Error: page.waitForURL: Test timeout of 60000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
============================================================
```

# Page snapshot

```yaml
- generic [ref=f1e1]:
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
              - link "Arquivo" [active] [ref=f1e17] [cursor=pointer]:
                - /url: /admin/arquivo
    - main [ref=f1e19]:
      - generic [ref=f1e21]:
        - generic [ref=f1e22]:
          - generic [ref=f1e23]:
            - heading "Bom dia, Thais." [level=1] [ref=f1e24]
            - link "Novo texto" [ref=f1e25] [cursor=pointer]:
              - /url: /admin/texto/novo
          - paragraph [ref=f1e26]: Escreva, publique e acompanhe seus textos. Comece por um novo ou abra um da lista.
          - status [ref=f1e27]:
            - generic [ref=f1e29]: Tudo no ar
          - region [ref=f1e30]:
            - 'heading "Próximo passo: Subir o primeiro áudio" [level=2] [ref=f1e31]'
            - paragraph [ref=f1e32]: Abra um texto e toque em Áudio, logo abaixo do título.
            - group [ref=f1e33]:
              - generic "Ver os passos" [ref=f1e34] [cursor=pointer]
        - region "Textos" [ref=f1e35]:
          - generic [ref=f1e36]:
            - generic [ref=f1e37]:
              - generic [ref=f1e38]: Buscar texto pelo título
              - searchbox "Buscar texto pelo título" [ref=f1e39]
              - group "Tipo de texto" [ref=f1e40]:
                - button "Todos" [pressed] [ref=f1e41]
                - button "Contos" [ref=f1e42]
                - button "Livro" [ref=f1e43]
                - button "Bíblia" [ref=f1e44]
            - region [ref=f1e45]:
              - heading "No ar (34)" [level=2] [ref=f1e47]
              - list [ref=f1e48]:
                - listitem [ref=f1e49]:
                  - link "O que ela é Capítulo 01" [ref=f1e50] [cursor=pointer]:
                    - /url: /admin/texto/livro/01
                    - generic [ref=f1e53]:
                      - generic [ref=f1e54]: O que ela é
                      - generic [ref=f1e55]: Capítulo 01
                  - 'button "Opções: O que ela é" [ref=f1e56]'
                - listitem [ref=f1e59]:
                  - link "Manhãs Capítulo 02" [ref=f1e60] [cursor=pointer]:
                    - /url: /admin/texto/livro/02
                    - generic [ref=f1e63]:
                      - generic [ref=f1e64]: Manhãs
                      - generic [ref=f1e65]: Capítulo 02
                  - 'button "Opções: Manhãs" [ref=f1e66]'
                - listitem [ref=f1e69]:
                  - link "A cidade Capítulo 03" [ref=f1e70] [cursor=pointer]:
                    - /url: /admin/texto/livro/03
                    - generic [ref=f1e73]:
                      - generic [ref=f1e74]: A cidade
                      - generic [ref=f1e75]: Capítulo 03
                  - 'button "Opções: A cidade" [ref=f1e76]'
                - listitem [ref=f1e79]:
                  - link "A mentira silenciosa Capítulo 04" [ref=f1e80] [cursor=pointer]:
                    - /url: /admin/texto/livro/04
                    - generic [ref=f1e83]:
                      - generic [ref=f1e84]: A mentira silenciosa
                      - generic [ref=f1e85]: Capítulo 04
                  - 'button "Opções: A mentira silenciosa" [ref=f1e86]'
                - listitem [ref=f1e89]:
                  - link "Entre o lilás e o cinza Capítulo 05" [ref=f1e90] [cursor=pointer]:
                    - /url: /admin/texto/livro/05
                    - generic [ref=f1e93]:
                      - generic [ref=f1e94]: Entre o lilás e o cinza
                      - generic [ref=f1e95]: Capítulo 05
                  - 'button "Opções: Entre o lilás e o cinza" [ref=f1e96]'
                - listitem [ref=f1e99]:
                  - link "O que a floresta guarda Capítulo 06" [ref=f1e100] [cursor=pointer]:
                    - /url: /admin/texto/livro/06
                    - generic [ref=f1e103]:
                      - generic [ref=f1e104]: O que a floresta guarda
                      - generic [ref=f1e105]: Capítulo 06
                  - 'button "Opções: O que a floresta guarda" [ref=f1e106]'
                - listitem [ref=f1e109]:
                  - link "O projeto do fim do luto Capítulo 07" [ref=f1e110] [cursor=pointer]:
                    - /url: /admin/texto/livro/07
                    - generic [ref=f1e113]:
                      - generic [ref=f1e114]: O projeto do fim do luto
                      - generic [ref=f1e115]: Capítulo 07
                  - 'button "Opções: O projeto do fim do luto" [ref=f1e116]'
                - listitem [ref=f1e119]:
                  - link "A chuva Capítulo 08" [ref=f1e120] [cursor=pointer]:
                    - /url: /admin/texto/livro/08
                    - generic [ref=f1e123]:
                      - generic [ref=f1e124]: A chuva
                      - generic [ref=f1e125]: Capítulo 08
                  - 'button "Opções: A chuva" [ref=f1e126]'
                - listitem [ref=f1e129]:
                  - link "O limiar como morada Capítulo 09" [ref=f1e130] [cursor=pointer]:
                    - /url: /admin/texto/livro/09
                    - generic [ref=f1e133]:
                      - generic [ref=f1e134]: O limiar como morada
                      - generic [ref=f1e135]: Capítulo 09
                  - 'button "Opções: O limiar como morada" [ref=f1e136]'
                - listitem [ref=f1e139]:
                  - link "A noite antes Capítulo 10" [ref=f1e140] [cursor=pointer]:
                    - /url: /admin/texto/livro/10
                    - generic [ref=f1e143]:
                      - generic [ref=f1e144]: A noite antes
                      - generic [ref=f1e145]: Capítulo 10
                  - 'button "Opções: A noite antes" [ref=f1e146]'
                - listitem [ref=f1e149]:
                  - link "O que ela paga Capítulo 11" [ref=f1e150] [cursor=pointer]:
                    - /url: /admin/texto/livro/11
                    - generic [ref=f1e153]:
                      - generic [ref=f1e154]: O que ela paga
                      - generic [ref=f1e155]: Capítulo 11
                  - 'button "Opções: O que ela paga" [ref=f1e156]'
                - listitem [ref=f1e159]:
                  - link "O retorno Capítulo 12" [ref=f1e160] [cursor=pointer]:
                    - /url: /admin/texto/livro/12
                    - generic [ref=f1e163]:
                      - generic [ref=f1e164]: O retorno
                      - generic [ref=f1e165]: Capítulo 12
                  - 'button "Opções: O retorno" [ref=f1e166]'
                - listitem [ref=f1e169]:
                  - link "Epílogo Epílogo" [ref=f1e170] [cursor=pointer]:
                    - /url: /admin/texto/livro/epilogo
                    - generic [ref=f1e173]:
                      - generic [ref=f1e174]: Epílogo
                      - generic [ref=f1e175]: Epílogo
                  - 'button "Opções: Epílogo" [ref=f1e176]'
                - listitem [ref=f1e179]:
                  - link "Amara · Conto de Origem Conto" [ref=f1e180] [cursor=pointer]:
                    - /url: /admin/texto/contos/amara
                    - generic [ref=f1e183]:
                      - generic [ref=f1e184]: Amara · Conto de Origem
                      - generic [ref=f1e185]: Conto
                  - 'button "Opções: Amara · Conto de Origem" [ref=f1e186]'
                - listitem [ref=f1e189]:
                  - link "Oruku · Conto de Origem Conto" [ref=f1e190] [cursor=pointer]:
                    - /url: /admin/texto/contos/oruku
                    - generic [ref=f1e193]:
                      - generic [ref=f1e194]: Oruku · Conto de Origem
                      - generic [ref=f1e195]: Conto
                  - 'button "Opções: Oruku · Conto de Origem" [ref=f1e196]'
                - listitem [ref=f1e199]:
                  - link "Beku · Conto de Contexto Conto" [ref=f1e200] [cursor=pointer]:
                    - /url: /admin/texto/contos/beku
                    - generic [ref=f1e203]:
                      - generic [ref=f1e204]: Beku · Conto de Contexto
                      - generic [ref=f1e205]: Conto
                  - 'button "Opções: Beku · Conto de Contexto" [ref=f1e206]'
                - listitem [ref=f1e209]:
                  - link "Obaru · Conto de Contexto Conto" [ref=f1e210] [cursor=pointer]:
                    - /url: /admin/texto/contos/obaru
                    - generic [ref=f1e213]:
                      - generic [ref=f1e214]: Obaru · Conto de Contexto
                      - generic [ref=f1e215]: Conto
                  - 'button "Opções: Obaru · Conto de Contexto" [ref=f1e216]'
                - listitem [ref=f1e219]:
                  - link "Kemdi · Conto de Contexto Conto" [ref=f1e220] [cursor=pointer]:
                    - /url: /admin/texto/contos/kemdi
                    - generic [ref=f1e223]:
                      - generic [ref=f1e224]: Kemdi · Conto de Contexto
                      - generic [ref=f1e225]: Conto
                  - 'button "Opções: Kemdi · Conto de Contexto" [ref=f1e226]'
                - listitem [ref=f1e229]:
                  - link "Temi · Conto de Contexto Conto" [ref=f1e230] [cursor=pointer]:
                    - /url: /admin/texto/contos/temi
                    - generic [ref=f1e233]:
                      - generic [ref=f1e234]: Temi · Conto de Contexto
                      - generic [ref=f1e235]: Conto
                  - 'button "Opções: Temi · Conto de Contexto" [ref=f1e236]'
                - listitem [ref=f1e239]:
                  - link "Orike · Conto Especial Conto" [ref=f1e240] [cursor=pointer]:
                    - /url: /admin/texto/contos/orike
                    - generic [ref=f1e243]:
                      - generic [ref=f1e244]: Orike · Conto Especial
                      - generic [ref=f1e245]: Conto
                  - 'button "Opções: Orike · Conto Especial" [ref=f1e246]'
                - listitem [ref=f1e249]:
                  - link "Temiku · Conto de Origem Conto" [ref=f1e250] [cursor=pointer]:
                    - /url: /admin/texto/contos/temiku
                    - generic [ref=f1e253]:
                      - generic [ref=f1e254]: Temiku · Conto de Origem
                      - generic [ref=f1e255]: Conto
                  - 'button "Opções: Temiku · Conto de Origem" [ref=f1e256]'
                - listitem [ref=f1e259]:
                  - link "Kairo · Conto de Origem Conto" [ref=f1e260] [cursor=pointer]:
                    - /url: /admin/texto/contos/kairo
                    - generic [ref=f1e263]:
                      - generic [ref=f1e264]: Kairo · Conto de Origem
                      - generic [ref=f1e265]: Conto
                  - 'button "Opções: Kairo · Conto de Origem" [ref=f1e266]'
                - listitem [ref=f1e269]:
                  - link "Manifesto Bíblia" [ref=f1e270] [cursor=pointer]:
                    - /url: /admin/texto/biblia/manifesto
                    - generic [ref=f1e273]:
                      - generic [ref=f1e274]: Manifesto
                      - generic [ref=f1e275]: Bíblia
                  - 'button "Opções: Manifesto" [ref=f1e276]'
                - listitem [ref=f1e279]:
                  - link "Introdução · A Língua de Korú Bíblia" [ref=f1e280] [cursor=pointer]:
                    - /url: /admin/texto/biblia/parte-00
                    - generic [ref=f1e283]:
                      - generic [ref=f1e284]: Introdução · A Língua de Korú
                      - generic [ref=f1e285]: Bíblia
                  - 'button "Opções: Introdução · A Língua de Korú" [ref=f1e286]'
                - listitem [ref=f1e289]:
                  - link "Física · A Natureza do Akwu Bíblia" [ref=f1e290] [cursor=pointer]:
                    - /url: /admin/texto/biblia/parte-01
                    - generic [ref=f1e293]:
                      - generic [ref=f1e294]: Física · A Natureza do Akwu
                      - generic [ref=f1e295]: Bíblia
                  - 'button "Opções: Física · A Natureza do Akwu" [ref=f1e296]'
                - listitem [ref=f1e299]:
                  - link "Geografia · Ikwe e seus Lugares Bíblia" [ref=f1e300] [cursor=pointer]:
                    - /url: /admin/texto/biblia/parte-02
                    - generic [ref=f1e303]:
                      - generic [ref=f1e304]: Geografia · Ikwe e seus Lugares
                      - generic [ref=f1e305]: Bíblia
                  - 'button "Opções: Geografia · Ikwe e seus Lugares" [ref=f1e306]'
                - listitem [ref=f1e309]:
                  - link "Ecossistema · O Ciclo da Memória Bíblia" [ref=f1e310] [cursor=pointer]:
                    - /url: /admin/texto/biblia/parte-03
                    - generic [ref=f1e313]:
                      - generic [ref=f1e314]: Ecossistema · O Ciclo da Memória
                      - generic [ref=f1e315]: Bíblia
                  - 'button "Opções: Ecossistema · O Ciclo da Memória" [ref=f1e316]'
                - listitem [ref=f1e319]:
                  - link "Criaturas · Os Seres de Korú Bíblia" [ref=f1e320] [cursor=pointer]:
                    - /url: /admin/texto/biblia/parte-04
                    - generic [ref=f1e323]:
                      - generic [ref=f1e324]: Criaturas · Os Seres de Korú
                      - generic [ref=f1e325]: Bíblia
                  - 'button "Opções: Criaturas · Os Seres de Korú" [ref=f1e326]'
                - listitem [ref=f1e329]:
                  - link "Personagens · Quem Habita Bíblia" [ref=f1e330] [cursor=pointer]:
                    - /url: /admin/texto/biblia/parte-05
                    - generic [ref=f1e333]:
                      - generic [ref=f1e334]: Personagens · Quem Habita
                      - generic [ref=f1e335]: Bíblia
                  - 'button "Opções: Personagens · Quem Habita" [ref=f1e336]'
                - listitem [ref=f1e339]:
                  - link "Regras · Os 13 Acordos Bíblia" [ref=f1e340] [cursor=pointer]:
                    - /url: /admin/texto/biblia/parte-06
                    - generic [ref=f1e343]:
                      - generic [ref=f1e344]: Regras · Os 13 Acordos
                      - generic [ref=f1e345]: Bíblia
                  - 'button "Opções: Regras · Os 13 Acordos" [ref=f1e346]'
                - listitem [ref=f1e349]:
                  - link "Cultura · Como se Vive Bíblia" [ref=f1e350] [cursor=pointer]:
                    - /url: /admin/texto/biblia/parte-07
                    - generic [ref=f1e353]:
                      - generic [ref=f1e354]: Cultura · Como se Vive
                      - generic [ref=f1e355]: Bíblia
                  - 'button "Opções: Cultura · Como se Vive" [ref=f1e356]'
                - listitem [ref=f1e359]:
                  - link "Linha do Tempo · As Seis Eras Bíblia" [ref=f1e360] [cursor=pointer]:
                    - /url: /admin/texto/biblia/parte-08
                    - generic [ref=f1e363]:
                      - generic [ref=f1e364]: Linha do Tempo · As Seis Eras
                      - generic [ref=f1e365]: Bíblia
                  - 'button "Opções: Linha do Tempo · As Seis Eras" [ref=f1e366]'
                - listitem [ref=f1e369]:
                  - link "Glossário de Korú Bíblia" [ref=f1e370] [cursor=pointer]:
                    - /url: /admin/texto/biblia/glossario-de-koru
                    - generic [ref=f1e373]:
                      - generic [ref=f1e374]: Glossário de Korú
                      - generic [ref=f1e375]: Bíblia
                  - 'button "Opções: Glossário de Korú" [ref=f1e376]'
                - listitem [ref=f1e379]:
                  - link "Glossário de Lugares Bíblia" [ref=f1e380] [cursor=pointer]:
                    - /url: /admin/texto/biblia/glossario-de-lugares
                    - generic [ref=f1e383]:
                      - generic [ref=f1e384]: Glossário de Lugares
                      - generic [ref=f1e385]: Bíblia
                  - 'button "Opções: Glossário de Lugares" [ref=f1e386]'
  - button "Open Next.js Dev Tools" [ref=f1e394] [cursor=pointer]:
    - generic [ref=f1e397]:
      - text: Compiling
      - generic [ref=f1e398]:
        - generic [ref=f1e399]: .
        - generic [ref=f1e400]: .
        - generic [ref=f1e401]: .
  - alert [ref=f1e402]
  - generic:
    - region "Avisos alt+T"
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