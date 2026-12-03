# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\orcamento\orcamento.spec.ts >> Admin >> 22 · abrir o painel de leitoras
- Location: tests\e2e\orcamento\orcamento.spec.ts:555:7

# Error details

```
Test timeout of 60000ms exceeded while running "beforeEach" hook.
```

```
Test timeout of 60000ms exceeded while running "afterEach" hook.
```

# Page snapshot

```yaml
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
            - heading "Rascunhos (2)" [level=2] [ref=e47]
            - list [ref=e48]:
              - listitem [ref=e49]:
                - link "Teste URL 1793796821440 Conto" [ref=e50] [cursor=pointer]:
                  - /url: /admin/texto/contos/teste-url-1793796821440
                  - generic [ref=e53]:
                    - generic [ref=e54]: Teste URL 1793796821440
                    - generic [ref=e55]: Conto
                - 'button "Opções: Teste URL 1793796821440" [ref=e56]'
              - listitem [ref=e59]:
                - link "Teste URL 1793796839540 Conto" [ref=e60] [cursor=pointer]:
                  - /url: /admin/texto/contos/teste-url-1793796839540
                  - generic [ref=e63]:
                    - generic [ref=e64]: Teste URL 1793796839540
                    - generic [ref=e65]: Conto
                - 'button "Opções: Teste URL 1793796839540" [ref=e66]'
          - region [ref=e69]:
            - heading "No ar (34)" [level=2] [ref=e71]
            - list [ref=e72]:
              - listitem [ref=e73]:
                - link "O que ela é Capítulo 01" [ref=e74] [cursor=pointer]:
                  - /url: /admin/texto/livro/01
                  - generic [ref=e77]:
                    - generic [ref=e78]: O que ela é
                    - generic [ref=e79]: Capítulo 01
                - 'button "Opções: O que ela é" [ref=e80]'
              - listitem [ref=e83]:
                - link "Manhãs Capítulo 02" [ref=e84] [cursor=pointer]:
                  - /url: /admin/texto/livro/02
                  - generic [ref=e87]:
                    - generic [ref=e88]: Manhãs
                    - generic [ref=e89]: Capítulo 02
                - 'button "Opções: Manhãs" [ref=e90]'
              - listitem [ref=e93]:
                - link "A cidade Capítulo 03" [ref=e94] [cursor=pointer]:
                  - /url: /admin/texto/livro/03
                  - generic [ref=e97]:
                    - generic [ref=e98]: A cidade
                    - generic [ref=e99]: Capítulo 03
                - 'button "Opções: A cidade" [ref=e100]'
              - listitem [ref=e103]:
                - link "A mentira silenciosa Capítulo 04" [ref=e104] [cursor=pointer]:
                  - /url: /admin/texto/livro/04
                  - generic [ref=e107]:
                    - generic [ref=e108]: A mentira silenciosa
                    - generic [ref=e109]: Capítulo 04
                - 'button "Opções: A mentira silenciosa" [ref=e110]'
              - listitem [ref=e113]:
                - link "Entre o lilás e o cinza Capítulo 05" [ref=e114] [cursor=pointer]:
                  - /url: /admin/texto/livro/05
                  - generic [ref=e117]:
                    - generic [ref=e118]: Entre o lilás e o cinza
                    - generic [ref=e119]: Capítulo 05
                - 'button "Opções: Entre o lilás e o cinza" [ref=e120]'
              - listitem [ref=e123]:
                - link "O que a floresta guarda Capítulo 06" [ref=e124] [cursor=pointer]:
                  - /url: /admin/texto/livro/06
                  - generic [ref=e127]:
                    - generic [ref=e128]: O que a floresta guarda
                    - generic [ref=e129]: Capítulo 06
                - 'button "Opções: O que a floresta guarda" [ref=e130]'
              - listitem [ref=e133]:
                - link "O projeto do fim do luto Capítulo 07" [ref=e134] [cursor=pointer]:
                  - /url: /admin/texto/livro/07
                  - generic [ref=e137]:
                    - generic [ref=e138]: O projeto do fim do luto
                    - generic [ref=e139]: Capítulo 07
                - 'button "Opções: O projeto do fim do luto" [ref=e140]'
              - listitem [ref=e143]:
                - link "A chuva Capítulo 08" [ref=e144] [cursor=pointer]:
                  - /url: /admin/texto/livro/08
                  - generic [ref=e147]:
                    - generic [ref=e148]: A chuva
                    - generic [ref=e149]: Capítulo 08
                - 'button "Opções: A chuva" [ref=e150]'
              - listitem [ref=e153]:
                - link "O limiar como morada Capítulo 09" [ref=e154] [cursor=pointer]:
                  - /url: /admin/texto/livro/09
                  - generic [ref=e157]:
                    - generic [ref=e158]: O limiar como morada
                    - generic [ref=e159]: Capítulo 09
                - 'button "Opções: O limiar como morada" [ref=e160]'
              - listitem [ref=e163]:
                - link "A noite antes Capítulo 10" [ref=e164] [cursor=pointer]:
                  - /url: /admin/texto/livro/10
                  - generic [ref=e167]:
                    - generic [ref=e168]: A noite antes
                    - generic [ref=e169]: Capítulo 10
                - 'button "Opções: A noite antes" [ref=e170]'
              - listitem [ref=e173]:
                - link "O que ela paga Capítulo 11" [ref=e174] [cursor=pointer]:
                  - /url: /admin/texto/livro/11
                  - generic [ref=e177]:
                    - generic [ref=e178]: O que ela paga
                    - generic [ref=e179]: Capítulo 11
                - 'button "Opções: O que ela paga" [ref=e180]'
              - listitem [ref=e183]:
                - link "O retorno Capítulo 12" [ref=e184] [cursor=pointer]:
                  - /url: /admin/texto/livro/12
                  - generic [ref=e187]:
                    - generic [ref=e188]: O retorno
                    - generic [ref=e189]: Capítulo 12
                - 'button "Opções: O retorno" [ref=e190]'
              - listitem [ref=e193]:
                - link "Epílogo Epílogo" [ref=e194] [cursor=pointer]:
                  - /url: /admin/texto/livro/epilogo
                  - generic [ref=e197]:
                    - generic [ref=e198]: Epílogo
                    - generic [ref=e199]: Epílogo
                - 'button "Opções: Epílogo" [ref=e200]'
              - listitem [ref=e203]:
                - link "Amara · Conto de Origem Conto · Amara" [ref=e204] [cursor=pointer]:
                  - /url: /admin/texto/contos/amara
                  - generic [ref=e207]:
                    - generic [ref=e208]: Amara · Conto de Origem
                    - generic [ref=e209]: Conto · Amara
                - 'button "Opções: Amara · Conto de Origem" [ref=e210]'
              - listitem [ref=e213]:
                - link "Oruku · Conto de Origem Conto · Oruku" [ref=e214] [cursor=pointer]:
                  - /url: /admin/texto/contos/oruku
                  - generic [ref=e217]:
                    - generic [ref=e218]: Oruku · Conto de Origem
                    - generic [ref=e219]: Conto · Oruku
                - 'button "Opções: Oruku · Conto de Origem" [ref=e220]'
              - listitem [ref=e223]:
                - link "Beku · Conto de Contexto Conto · Beku" [ref=e224] [cursor=pointer]:
                  - /url: /admin/texto/contos/beku
                  - generic [ref=e227]:
                    - generic [ref=e228]: Beku · Conto de Contexto
                    - generic [ref=e229]: Conto · Beku
                - 'button "Opções: Beku · Conto de Contexto" [ref=e230]'
              - listitem [ref=e233]:
                - link "Obaru · Conto de Contexto Conto · Obaru" [ref=e234] [cursor=pointer]:
                  - /url: /admin/texto/contos/obaru
                  - generic [ref=e237]:
                    - generic [ref=e238]: Obaru · Conto de Contexto
                    - generic [ref=e239]: Conto · Obaru
                - 'button "Opções: Obaru · Conto de Contexto" [ref=e240]'
              - listitem [ref=e243]:
                - link "Kemdi · Conto de Contexto Conto · Kemdi" [ref=e244] [cursor=pointer]:
                  - /url: /admin/texto/contos/kemdi
                  - generic [ref=e247]:
                    - generic [ref=e248]: Kemdi · Conto de Contexto
                    - generic [ref=e249]: Conto · Kemdi
                - 'button "Opções: Kemdi · Conto de Contexto" [ref=e250]'
              - listitem [ref=e253]:
                - link "Temi · Conto de Contexto Conto · Temi" [ref=e254] [cursor=pointer]:
                  - /url: /admin/texto/contos/temi
                  - generic [ref=e257]:
                    - generic [ref=e258]: Temi · Conto de Contexto
                    - generic [ref=e259]: Conto · Temi
                - 'button "Opções: Temi · Conto de Contexto" [ref=e260]'
              - listitem [ref=e263]:
                - link "Orike · Conto Especial Conto · Orike" [ref=e264] [cursor=pointer]:
                  - /url: /admin/texto/contos/orike
                  - generic [ref=e267]:
                    - generic [ref=e268]: Orike · Conto Especial
                    - generic [ref=e269]: Conto · Orike
                - 'button "Opções: Orike · Conto Especial" [ref=e270]'
              - listitem [ref=e273]:
                - link "Temiku · Conto de Origem Conto · Temiku" [ref=e274] [cursor=pointer]:
                  - /url: /admin/texto/contos/temiku
                  - generic [ref=e277]:
                    - generic [ref=e278]: Temiku · Conto de Origem
                    - generic [ref=e279]: Conto · Temiku
                - 'button "Opções: Temiku · Conto de Origem" [ref=e280]'
              - listitem [ref=e283]:
                - link "Kairo · Conto de Origem Conto · Kairo" [ref=e284] [cursor=pointer]:
                  - /url: /admin/texto/contos/kairo
                  - generic [ref=e287]:
                    - generic [ref=e288]: Kairo · Conto de Origem
                    - generic [ref=e289]: Conto · Kairo
                - 'button "Opções: Kairo · Conto de Origem" [ref=e290]'
              - listitem [ref=e293]:
                - link "Manifesto Bíblia" [ref=e294] [cursor=pointer]:
                  - /url: /admin/texto/biblia/manifesto
                  - generic [ref=e297]:
                    - generic [ref=e298]: Manifesto
                    - generic [ref=e299]: Bíblia
                - 'button "Opções: Manifesto" [ref=e300]'
              - listitem [ref=e303]:
                - link "Introdução · A Língua de Korú Bíblia" [ref=e304] [cursor=pointer]:
                  - /url: /admin/texto/biblia/parte-00
                  - generic [ref=e307]:
                    - generic [ref=e308]: Introdução · A Língua de Korú
                    - generic [ref=e309]: Bíblia
                - 'button "Opções: Introdução · A Língua de Korú" [ref=e310]'
              - listitem [ref=e313]:
                - link "Física · A Natureza do Akwu Bíblia" [ref=e314] [cursor=pointer]:
                  - /url: /admin/texto/biblia/parte-01
                  - generic [ref=e317]:
                    - generic [ref=e318]: Física · A Natureza do Akwu
                    - generic [ref=e319]: Bíblia
                - 'button "Opções: Física · A Natureza do Akwu" [ref=e320]'
              - listitem [ref=e323]:
                - link "Geografia · Ikwe e seus Lugares Bíblia" [ref=e324] [cursor=pointer]:
                  - /url: /admin/texto/biblia/parte-02
                  - generic [ref=e327]:
                    - generic [ref=e328]: Geografia · Ikwe e seus Lugares
                    - generic [ref=e329]: Bíblia
                - 'button "Opções: Geografia · Ikwe e seus Lugares" [ref=e330]'
              - listitem [ref=e333]:
                - link "Ecossistema · O Ciclo da Memória Bíblia" [ref=e334] [cursor=pointer]:
                  - /url: /admin/texto/biblia/parte-03
                  - generic [ref=e337]:
                    - generic [ref=e338]: Ecossistema · O Ciclo da Memória
                    - generic [ref=e339]: Bíblia
                - 'button "Opções: Ecossistema · O Ciclo da Memória" [ref=e340]'
              - listitem [ref=e343]:
                - link "Criaturas · Os Seres de Korú Bíblia" [ref=e344] [cursor=pointer]:
                  - /url: /admin/texto/biblia/parte-04
                  - generic [ref=e347]:
                    - generic [ref=e348]: Criaturas · Os Seres de Korú
                    - generic [ref=e349]: Bíblia
                - 'button "Opções: Criaturas · Os Seres de Korú" [ref=e350]'
              - listitem [ref=e353]:
                - link "Personagens · Quem Habita Bíblia" [ref=e354] [cursor=pointer]:
                  - /url: /admin/texto/biblia/parte-05
                  - generic [ref=e357]:
                    - generic [ref=e358]: Personagens · Quem Habita
                    - generic [ref=e359]: Bíblia
                - 'button "Opções: Personagens · Quem Habita" [ref=e360]'
              - listitem [ref=e363]:
                - link "Regras · Os 13 Acordos Bíblia" [ref=e364] [cursor=pointer]:
                  - /url: /admin/texto/biblia/parte-06
                  - generic [ref=e367]:
                    - generic [ref=e368]: Regras · Os 13 Acordos
                    - generic [ref=e369]: Bíblia
                - 'button "Opções: Regras · Os 13 Acordos" [ref=e370]'
              - listitem [ref=e373]:
                - link "Cultura · Como se Vive Bíblia" [ref=e374] [cursor=pointer]:
                  - /url: /admin/texto/biblia/parte-07
                  - generic [ref=e377]:
                    - generic [ref=e378]: Cultura · Como se Vive
                    - generic [ref=e379]: Bíblia
                - 'button "Opções: Cultura · Como se Vive" [ref=e380]'
              - listitem [ref=e383]:
                - link "Linha do Tempo · As Seis Eras Bíblia" [ref=e384] [cursor=pointer]:
                  - /url: /admin/texto/biblia/parte-08
                  - generic [ref=e387]:
                    - generic [ref=e388]: Linha do Tempo · As Seis Eras
                    - generic [ref=e389]: Bíblia
                - 'button "Opções: Linha do Tempo · As Seis Eras" [ref=e390]'
              - listitem [ref=e393]:
                - link "Glossário de Korú Bíblia" [ref=e394] [cursor=pointer]:
                  - /url: /admin/texto/biblia/glossario-de-koru
                  - generic [ref=e397]:
                    - generic [ref=e398]: Glossário de Korú
                    - generic [ref=e399]: Bíblia
                - 'button "Opções: Glossário de Korú" [ref=e400]'
              - listitem [ref=e403]:
                - link "Glossário de Lugares Bíblia" [ref=e404] [cursor=pointer]:
                  - /url: /admin/texto/biblia/glossario-de-lugares
                  - generic [ref=e407]:
                    - generic [ref=e408]: Glossário de Lugares
                    - generic [ref=e409]: Bíblia
                - 'button "Opções: Glossário de Lugares" [ref=e410]'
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