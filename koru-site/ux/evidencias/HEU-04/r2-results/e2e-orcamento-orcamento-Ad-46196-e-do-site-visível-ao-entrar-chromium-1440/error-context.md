# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\orcamento\orcamento.spec.ts >> Admin >> 26 · saúde do site visível ao entrar
- Location: tests\e2e\orcamento\orcamento.spec.ts:583:7

# Error details

```
Test timeout of 60000ms exceeded while running "beforeEach" hook.
```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic [ref=e2]:
    - link "Pular para o conteúdo" [ref=e3] [cursor=pointer]:
      - /url: "#admin-conteudo"
    - banner [ref=e4]:
      - generic [ref=e5]:
        - link "Korú · início" [ref=e6] [cursor=pointer]:
          - /url: /
          - text: Korú
          - generic [ref=e7]: · início
        - navigation "Admin" [ref=e8]:
          - list [ref=e9]:
            - listitem [ref=e10]:
              - link "Escrever" [ref=e11] [cursor=pointer]:
                - /url: /admin
            - listitem [ref=e13]:
              - link "Leitoras" [ref=e14] [cursor=pointer]:
                - /url: /admin/leitoras
            - listitem [ref=e16]:
              - link "Arquivo" [ref=e17] [cursor=pointer]:
                - /url: /admin/arquivo
    - main [ref=e19]:
      - generic [ref=e21]:
        - generic [ref=e22]:
          - generic [ref=e23]:
            - heading "Bom dia, Thais." [level=1] [ref=e24]
            - link "Novo texto" [ref=e25] [cursor=pointer]:
              - /url: /admin/texto/novo
          - paragraph [ref=e26]: Escreva, publique e acompanhe seus textos. Comece por um novo ou abra um da lista.
          - status [ref=e27]:
            - generic [ref=e29]: Tudo no ar
          - region [ref=e30]:
            - 'heading "Próximo passo: Subir o primeiro áudio" [level=2] [ref=e31]'
            - paragraph [ref=e32]: Abra um texto e toque em Áudio, logo abaixo do título.
            - group [ref=e33]:
              - generic "Ver os passos" [ref=e34] [cursor=pointer]
        - region "Textos" [ref=e35]:
          - generic [ref=e36]:
            - generic [ref=e37]:
              - generic [ref=e38]: Buscar texto pelo título
              - searchbox "Buscar texto pelo título" [ref=e39]
              - group "Tipo de texto" [ref=e40]:
                - button "Todos" [pressed] [ref=e41]
                - button "Contos" [ref=e42]
                - button "Livro" [ref=e43]
                - button "Bíblia" [ref=e44]
            - region [ref=e45]:
              - heading "Rascunhos (1)" [level=2] [ref=e47]
              - list [ref=e48]:
                - listitem [ref=e49]:
                  - link "Teste r2rev 390 1793784248748 Conto" [ref=e50] [cursor=pointer]:
                    - /url: /admin/texto/contos/teste-r2rev-390-1793784248748
                    - generic [ref=e53]:
                      - generic [ref=e54]: Teste r2rev 390 1793784248748
                      - generic [ref=e55]: Conto
                  - 'button "Opções: Teste r2rev 390 1793784248748" [ref=e56]'
            - region [ref=e59]:
              - heading "No ar (34)" [level=2] [ref=e61]
              - list [ref=e62]:
                - listitem [ref=e63]:
                  - link "O que ela é Capítulo 01" [ref=e64] [cursor=pointer]:
                    - /url: /admin/texto/livro/01
                    - generic [ref=e67]:
                      - generic [ref=e68]: O que ela é
                      - generic [ref=e69]: Capítulo 01
                  - 'button "Opções: O que ela é" [ref=e70]'
                - listitem [ref=e73]:
                  - link "Manhãs Capítulo 02" [ref=e74] [cursor=pointer]:
                    - /url: /admin/texto/livro/02
                    - generic [ref=e77]:
                      - generic [ref=e78]: Manhãs
                      - generic [ref=e79]: Capítulo 02
                  - 'button "Opções: Manhãs" [ref=e80]'
                - listitem [ref=e83]:
                  - link "A cidade Capítulo 03" [ref=e84] [cursor=pointer]:
                    - /url: /admin/texto/livro/03
                    - generic [ref=e87]:
                      - generic [ref=e88]: A cidade
                      - generic [ref=e89]: Capítulo 03
                  - 'button "Opções: A cidade" [ref=e90]'
                - listitem [ref=e93]:
                  - link "A mentira silenciosa Capítulo 04" [ref=e94] [cursor=pointer]:
                    - /url: /admin/texto/livro/04
                    - generic [ref=e97]:
                      - generic [ref=e98]: A mentira silenciosa
                      - generic [ref=e99]: Capítulo 04
                  - 'button "Opções: A mentira silenciosa" [ref=e100]'
                - listitem [ref=e103]:
                  - link "Entre o lilás e o cinza Capítulo 05" [ref=e104] [cursor=pointer]:
                    - /url: /admin/texto/livro/05
                    - generic [ref=e107]:
                      - generic [ref=e108]: Entre o lilás e o cinza
                      - generic [ref=e109]: Capítulo 05
                  - 'button "Opções: Entre o lilás e o cinza" [ref=e110]'
                - listitem [ref=e113]:
                  - link "O que a floresta guarda Capítulo 06" [ref=e114] [cursor=pointer]:
                    - /url: /admin/texto/livro/06
                    - generic [ref=e117]:
                      - generic [ref=e118]: O que a floresta guarda
                      - generic [ref=e119]: Capítulo 06
                  - 'button "Opções: O que a floresta guarda" [ref=e120]'
                - listitem [ref=e123]:
                  - link "O projeto do fim do luto Capítulo 07" [ref=e124] [cursor=pointer]:
                    - /url: /admin/texto/livro/07
                    - generic [ref=e127]:
                      - generic [ref=e128]: O projeto do fim do luto
                      - generic [ref=e129]: Capítulo 07
                  - 'button "Opções: O projeto do fim do luto" [ref=e130]'
                - listitem [ref=e133]:
                  - link "A chuva Capítulo 08" [ref=e134] [cursor=pointer]:
                    - /url: /admin/texto/livro/08
                    - generic [ref=e137]:
                      - generic [ref=e138]: A chuva
                      - generic [ref=e139]: Capítulo 08
                  - 'button "Opções: A chuva" [ref=e140]'
                - listitem [ref=e143]:
                  - link "O limiar como morada Capítulo 09" [ref=e144] [cursor=pointer]:
                    - /url: /admin/texto/livro/09
                    - generic [ref=e147]:
                      - generic [ref=e148]: O limiar como morada
                      - generic [ref=e149]: Capítulo 09
                  - 'button "Opções: O limiar como morada" [ref=e150]'
                - listitem [ref=e153]:
                  - link "A noite antes Capítulo 10" [ref=e154] [cursor=pointer]:
                    - /url: /admin/texto/livro/10
                    - generic [ref=e157]:
                      - generic [ref=e158]: A noite antes
                      - generic [ref=e159]: Capítulo 10
                  - 'button "Opções: A noite antes" [ref=e160]'
                - listitem [ref=e163]:
                  - link "O que ela paga Capítulo 11" [ref=e164] [cursor=pointer]:
                    - /url: /admin/texto/livro/11
                    - generic [ref=e167]:
                      - generic [ref=e168]: O que ela paga
                      - generic [ref=e169]: Capítulo 11
                  - 'button "Opções: O que ela paga" [ref=e170]'
                - listitem [ref=e173]:
                  - link "O retorno Capítulo 12" [ref=e174] [cursor=pointer]:
                    - /url: /admin/texto/livro/12
                    - generic [ref=e177]:
                      - generic [ref=e178]: O retorno
                      - generic [ref=e179]: Capítulo 12
                  - 'button "Opções: O retorno" [ref=e180]'
                - listitem [ref=e183]:
                  - link "Epílogo Epílogo" [ref=e184] [cursor=pointer]:
                    - /url: /admin/texto/livro/epilogo
                    - generic [ref=e187]:
                      - generic [ref=e188]: Epílogo
                      - generic [ref=e189]: Epílogo
                  - 'button "Opções: Epílogo" [ref=e190]'
                - listitem [ref=e193]:
                  - link "Amara · Conto de Origem Conto" [ref=e194] [cursor=pointer]:
                    - /url: /admin/texto/contos/amara
                    - generic [ref=e197]:
                      - generic [ref=e198]: Amara · Conto de Origem
                      - generic [ref=e199]: Conto
                  - 'button "Opções: Amara · Conto de Origem" [ref=e200]'
                - listitem [ref=e203]:
                  - link "Oruku · Conto de Origem Conto" [ref=e204] [cursor=pointer]:
                    - /url: /admin/texto/contos/oruku
                    - generic [ref=e207]:
                      - generic [ref=e208]: Oruku · Conto de Origem
                      - generic [ref=e209]: Conto
                  - 'button "Opções: Oruku · Conto de Origem" [ref=e210]'
                - listitem [ref=e213]:
                  - link "Beku · Conto de Contexto Conto" [ref=e214] [cursor=pointer]:
                    - /url: /admin/texto/contos/beku
                    - generic [ref=e217]:
                      - generic [ref=e218]: Beku · Conto de Contexto
                      - generic [ref=e219]: Conto
                  - 'button "Opções: Beku · Conto de Contexto" [ref=e220]'
                - listitem [ref=e223]:
                  - link "Obaru · Conto de Contexto Conto" [ref=e224] [cursor=pointer]:
                    - /url: /admin/texto/contos/obaru
                    - generic [ref=e227]:
                      - generic [ref=e228]: Obaru · Conto de Contexto
                      - generic [ref=e229]: Conto
                  - 'button "Opções: Obaru · Conto de Contexto" [ref=e230]'
                - listitem [ref=e233]:
                  - link "Kemdi · Conto de Contexto Conto" [ref=e234] [cursor=pointer]:
                    - /url: /admin/texto/contos/kemdi
                    - generic [ref=e237]:
                      - generic [ref=e238]: Kemdi · Conto de Contexto
                      - generic [ref=e239]: Conto
                  - 'button "Opções: Kemdi · Conto de Contexto" [ref=e240]'
                - listitem [ref=e243]:
                  - link "Temi · Conto de Contexto Conto" [ref=e244] [cursor=pointer]:
                    - /url: /admin/texto/contos/temi
                    - generic [ref=e247]:
                      - generic [ref=e248]: Temi · Conto de Contexto
                      - generic [ref=e249]: Conto
                  - 'button "Opções: Temi · Conto de Contexto" [ref=e250]'
                - listitem [ref=e253]:
                  - link "Orike · Conto Especial Conto" [ref=e254] [cursor=pointer]:
                    - /url: /admin/texto/contos/orike
                    - generic [ref=e257]:
                      - generic [ref=e258]: Orike · Conto Especial
                      - generic [ref=e259]: Conto
                  - 'button "Opções: Orike · Conto Especial" [ref=e260]'
                - listitem [ref=e263]:
                  - link "Temiku · Conto de Origem Conto" [ref=e264] [cursor=pointer]:
                    - /url: /admin/texto/contos/temiku
                    - generic [ref=e267]:
                      - generic [ref=e268]: Temiku · Conto de Origem
                      - generic [ref=e269]: Conto
                  - 'button "Opções: Temiku · Conto de Origem" [ref=e270]'
                - listitem [ref=e273]:
                  - link "Kairo · Conto de Origem Conto" [ref=e274] [cursor=pointer]:
                    - /url: /admin/texto/contos/kairo
                    - generic [ref=e277]:
                      - generic [ref=e278]: Kairo · Conto de Origem
                      - generic [ref=e279]: Conto
                  - 'button "Opções: Kairo · Conto de Origem" [ref=e280]'
                - listitem [ref=e283]:
                  - link "Manifesto Bíblia" [ref=e284] [cursor=pointer]:
                    - /url: /admin/texto/biblia/manifesto
                    - generic [ref=e287]:
                      - generic [ref=e288]: Manifesto
                      - generic [ref=e289]: Bíblia
                  - 'button "Opções: Manifesto" [ref=e290]'
                - listitem [ref=e293]:
                  - link "Introdução · A Língua de Korú Bíblia" [ref=e294] [cursor=pointer]:
                    - /url: /admin/texto/biblia/parte-00
                    - generic [ref=e297]:
                      - generic [ref=e298]: Introdução · A Língua de Korú
                      - generic [ref=e299]: Bíblia
                  - 'button "Opções: Introdução · A Língua de Korú" [ref=e300]'
                - listitem [ref=e303]:
                  - link "Física · A Natureza do Akwu Bíblia" [ref=e304] [cursor=pointer]:
                    - /url: /admin/texto/biblia/parte-01
                    - generic [ref=e307]:
                      - generic [ref=e308]: Física · A Natureza do Akwu
                      - generic [ref=e309]: Bíblia
                  - 'button "Opções: Física · A Natureza do Akwu" [ref=e310]'
                - listitem [ref=e313]:
                  - link "Geografia · Ikwe e seus Lugares Bíblia" [ref=e314] [cursor=pointer]:
                    - /url: /admin/texto/biblia/parte-02
                    - generic [ref=e317]:
                      - generic [ref=e318]: Geografia · Ikwe e seus Lugares
                      - generic [ref=e319]: Bíblia
                  - 'button "Opções: Geografia · Ikwe e seus Lugares" [ref=e320]'
                - listitem [ref=e323]:
                  - link "Ecossistema · O Ciclo da Memória Bíblia" [ref=e324] [cursor=pointer]:
                    - /url: /admin/texto/biblia/parte-03
                    - generic [ref=e327]:
                      - generic [ref=e328]: Ecossistema · O Ciclo da Memória
                      - generic [ref=e329]: Bíblia
                  - 'button "Opções: Ecossistema · O Ciclo da Memória" [ref=e330]'
                - listitem [ref=e333]:
                  - link "Criaturas · Os Seres de Korú Bíblia" [ref=e334] [cursor=pointer]:
                    - /url: /admin/texto/biblia/parte-04
                    - generic [ref=e337]:
                      - generic [ref=e338]: Criaturas · Os Seres de Korú
                      - generic [ref=e339]: Bíblia
                  - 'button "Opções: Criaturas · Os Seres de Korú" [ref=e340]'
                - listitem [ref=e343]:
                  - link "Personagens · Quem Habita Bíblia" [ref=e344] [cursor=pointer]:
                    - /url: /admin/texto/biblia/parte-05
                    - generic [ref=e347]:
                      - generic [ref=e348]: Personagens · Quem Habita
                      - generic [ref=e349]: Bíblia
                  - 'button "Opções: Personagens · Quem Habita" [ref=e350]'
                - listitem [ref=e353]:
                  - link "Regras · Os 13 Acordos Bíblia" [ref=e354] [cursor=pointer]:
                    - /url: /admin/texto/biblia/parte-06
                    - generic [ref=e357]:
                      - generic [ref=e358]: Regras · Os 13 Acordos
                      - generic [ref=e359]: Bíblia
                  - 'button "Opções: Regras · Os 13 Acordos" [ref=e360]'
                - listitem [ref=e363]:
                  - link "Cultura · Como se Vive Bíblia" [ref=e364] [cursor=pointer]:
                    - /url: /admin/texto/biblia/parte-07
                    - generic [ref=e367]:
                      - generic [ref=e368]: Cultura · Como se Vive
                      - generic [ref=e369]: Bíblia
                  - 'button "Opções: Cultura · Como se Vive" [ref=e370]'
                - listitem [ref=e373]:
                  - link "Linha do Tempo · As Seis Eras Bíblia" [ref=e374] [cursor=pointer]:
                    - /url: /admin/texto/biblia/parte-08
                    - generic [ref=e377]:
                      - generic [ref=e378]: Linha do Tempo · As Seis Eras
                      - generic [ref=e379]: Bíblia
                  - 'button "Opções: Linha do Tempo · As Seis Eras" [ref=e380]'
                - listitem [ref=e383]:
                  - link "Glossário de Korú Bíblia" [ref=e384] [cursor=pointer]:
                    - /url: /admin/texto/biblia/glossario-de-koru
                    - generic [ref=e387]:
                      - generic [ref=e388]: Glossário de Korú
                      - generic [ref=e389]: Bíblia
                  - 'button "Opções: Glossário de Korú" [ref=e390]'
                - listitem [ref=e393]:
                  - link "Glossário de Lugares Bíblia" [ref=e394] [cursor=pointer]:
                    - /url: /admin/texto/biblia/glossario-de-lugares
                    - generic [ref=e397]:
                      - generic [ref=e398]: Glossário de Lugares
                      - generic [ref=e399]: Bíblia
                  - 'button "Opções: Glossário de Lugares" [ref=e400]'
  - button "Open Next.js Dev Tools" [ref=e408] [cursor=pointer]
  - alert [ref=e412]
  - generic:
    - region "Avisos alt+T"
```

# Test source

```ts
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
> 425 |   test.beforeEach(async ({ page }) => {
      |        ^ Test timeout of 60000ms exceeded while running "beforeEach" hook.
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
```