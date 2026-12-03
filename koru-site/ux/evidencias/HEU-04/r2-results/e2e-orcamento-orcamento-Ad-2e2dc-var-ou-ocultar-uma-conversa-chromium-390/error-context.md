# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\orcamento\orcamento.spec.ts >> Admin >> 25 · aprovar ou ocultar uma conversa
- Location: tests\e2e\orcamento\orcamento.spec.ts:571:7

# Error details

```
Test timeout of 60000ms exceeded while running "beforeEach" hook.
```

```
Test timeout of 60000ms exceeded while running "afterEach" hook.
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
              - heading "No ar (34)" [level=2] [ref=e47]
              - list [ref=e48]:
                - listitem [ref=e49]:
                  - link "O que ela é Capítulo 01" [ref=e50] [cursor=pointer]:
                    - /url: /admin/texto/livro/01
                    - generic [ref=e53]:
                      - generic [ref=e54]: O que ela é
                      - generic [ref=e55]: Capítulo 01
                  - 'button "Opções: O que ela é" [ref=e56]'
                - listitem [ref=e59]:
                  - link "Manhãs Capítulo 02" [ref=e60] [cursor=pointer]:
                    - /url: /admin/texto/livro/02
                    - generic [ref=e63]:
                      - generic [ref=e64]: Manhãs
                      - generic [ref=e65]: Capítulo 02
                  - 'button "Opções: Manhãs" [ref=e66]'
                - listitem [ref=e69]:
                  - link "A cidade Capítulo 03" [ref=e70] [cursor=pointer]:
                    - /url: /admin/texto/livro/03
                    - generic [ref=e73]:
                      - generic [ref=e74]: A cidade
                      - generic [ref=e75]: Capítulo 03
                  - 'button "Opções: A cidade" [ref=e76]'
                - listitem [ref=e79]:
                  - link "A mentira silenciosa Capítulo 04" [ref=e80] [cursor=pointer]:
                    - /url: /admin/texto/livro/04
                    - generic [ref=e83]:
                      - generic [ref=e84]: A mentira silenciosa
                      - generic [ref=e85]: Capítulo 04
                  - 'button "Opções: A mentira silenciosa" [ref=e86]'
                - listitem [ref=e89]:
                  - link "Entre o lilás e o cinza Capítulo 05" [ref=e90] [cursor=pointer]:
                    - /url: /admin/texto/livro/05
                    - generic [ref=e93]:
                      - generic [ref=e94]: Entre o lilás e o cinza
                      - generic [ref=e95]: Capítulo 05
                  - 'button "Opções: Entre o lilás e o cinza" [ref=e96]'
                - listitem [ref=e99]:
                  - link "O que a floresta guarda Capítulo 06" [ref=e100] [cursor=pointer]:
                    - /url: /admin/texto/livro/06
                    - generic [ref=e103]:
                      - generic [ref=e104]: O que a floresta guarda
                      - generic [ref=e105]: Capítulo 06
                  - 'button "Opções: O que a floresta guarda" [ref=e106]'
                - listitem [ref=e109]:
                  - link "O projeto do fim do luto Capítulo 07" [ref=e110] [cursor=pointer]:
                    - /url: /admin/texto/livro/07
                    - generic [ref=e113]:
                      - generic [ref=e114]: O projeto do fim do luto
                      - generic [ref=e115]: Capítulo 07
                  - 'button "Opções: O projeto do fim do luto" [ref=e116]'
                - listitem [ref=e119]:
                  - link "A chuva Capítulo 08" [ref=e120] [cursor=pointer]:
                    - /url: /admin/texto/livro/08
                    - generic [ref=e123]:
                      - generic [ref=e124]: A chuva
                      - generic [ref=e125]: Capítulo 08
                  - 'button "Opções: A chuva" [ref=e126]'
                - listitem [ref=e129]:
                  - link "O limiar como morada Capítulo 09" [ref=e130] [cursor=pointer]:
                    - /url: /admin/texto/livro/09
                    - generic [ref=e133]:
                      - generic [ref=e134]: O limiar como morada
                      - generic [ref=e135]: Capítulo 09
                  - 'button "Opções: O limiar como morada" [ref=e136]'
                - listitem [ref=e139]:
                  - link "A noite antes Capítulo 10" [ref=e140] [cursor=pointer]:
                    - /url: /admin/texto/livro/10
                    - generic [ref=e143]:
                      - generic [ref=e144]: A noite antes
                      - generic [ref=e145]: Capítulo 10
                  - 'button "Opções: A noite antes" [ref=e146]'
                - listitem [ref=e149]:
                  - link "O que ela paga Capítulo 11" [ref=e150] [cursor=pointer]:
                    - /url: /admin/texto/livro/11
                    - generic [ref=e153]:
                      - generic [ref=e154]: O que ela paga
                      - generic [ref=e155]: Capítulo 11
                  - 'button "Opções: O que ela paga" [ref=e156]'
                - listitem [ref=e159]:
                  - link "O retorno Capítulo 12" [ref=e160] [cursor=pointer]:
                    - /url: /admin/texto/livro/12
                    - generic [ref=e163]:
                      - generic [ref=e164]: O retorno
                      - generic [ref=e165]: Capítulo 12
                  - 'button "Opções: O retorno" [ref=e166]'
                - listitem [ref=e169]:
                  - link "Epílogo Epílogo" [ref=e170] [cursor=pointer]:
                    - /url: /admin/texto/livro/epilogo
                    - generic [ref=e173]:
                      - generic [ref=e174]: Epílogo
                      - generic [ref=e175]: Epílogo
                  - 'button "Opções: Epílogo" [ref=e176]'
                - listitem [ref=e179]:
                  - link "Amara · Conto de Origem Conto" [ref=e180] [cursor=pointer]:
                    - /url: /admin/texto/contos/amara
                    - generic [ref=e183]:
                      - generic [ref=e184]: Amara · Conto de Origem
                      - generic [ref=e185]: Conto
                  - 'button "Opções: Amara · Conto de Origem" [ref=e186]'
                - listitem [ref=e189]:
                  - link "Oruku · Conto de Origem Conto" [ref=e190] [cursor=pointer]:
                    - /url: /admin/texto/contos/oruku
                    - generic [ref=e193]:
                      - generic [ref=e194]: Oruku · Conto de Origem
                      - generic [ref=e195]: Conto
                  - 'button "Opções: Oruku · Conto de Origem" [ref=e196]'
                - listitem [ref=e199]:
                  - link "Beku · Conto de Contexto Conto" [ref=e200] [cursor=pointer]:
                    - /url: /admin/texto/contos/beku
                    - generic [ref=e203]:
                      - generic [ref=e204]: Beku · Conto de Contexto
                      - generic [ref=e205]: Conto
                  - 'button "Opções: Beku · Conto de Contexto" [ref=e206]'
                - listitem [ref=e209]:
                  - link "Obaru · Conto de Contexto Conto" [ref=e210] [cursor=pointer]:
                    - /url: /admin/texto/contos/obaru
                    - generic [ref=e213]:
                      - generic [ref=e214]: Obaru · Conto de Contexto
                      - generic [ref=e215]: Conto
                  - 'button "Opções: Obaru · Conto de Contexto" [ref=e216]'
                - listitem [ref=e219]:
                  - link "Kemdi · Conto de Contexto Conto" [ref=e220] [cursor=pointer]:
                    - /url: /admin/texto/contos/kemdi
                    - generic [ref=e223]:
                      - generic [ref=e224]: Kemdi · Conto de Contexto
                      - generic [ref=e225]: Conto
                  - 'button "Opções: Kemdi · Conto de Contexto" [ref=e226]'
                - listitem [ref=e229]:
                  - link "Temi · Conto de Contexto Conto" [ref=e230] [cursor=pointer]:
                    - /url: /admin/texto/contos/temi
                    - generic [ref=e233]:
                      - generic [ref=e234]: Temi · Conto de Contexto
                      - generic [ref=e235]: Conto
                  - 'button "Opções: Temi · Conto de Contexto" [ref=e236]'
                - listitem [ref=e239]:
                  - link "Orike · Conto Especial Conto" [ref=e240] [cursor=pointer]:
                    - /url: /admin/texto/contos/orike
                    - generic [ref=e243]:
                      - generic [ref=e244]: Orike · Conto Especial
                      - generic [ref=e245]: Conto
                  - 'button "Opções: Orike · Conto Especial" [ref=e246]'
                - listitem [ref=e249]:
                  - link "Temiku · Conto de Origem Conto" [ref=e250] [cursor=pointer]:
                    - /url: /admin/texto/contos/temiku
                    - generic [ref=e253]:
                      - generic [ref=e254]: Temiku · Conto de Origem
                      - generic [ref=e255]: Conto
                  - 'button "Opções: Temiku · Conto de Origem" [ref=e256]'
                - listitem [ref=e259]:
                  - link "Kairo · Conto de Origem Conto" [ref=e260] [cursor=pointer]:
                    - /url: /admin/texto/contos/kairo
                    - generic [ref=e263]:
                      - generic [ref=e264]: Kairo · Conto de Origem
                      - generic [ref=e265]: Conto
                  - 'button "Opções: Kairo · Conto de Origem" [ref=e266]'
                - listitem [ref=e269]:
                  - link "Manifesto Bíblia" [ref=e270] [cursor=pointer]:
                    - /url: /admin/texto/biblia/manifesto
                    - generic [ref=e273]:
                      - generic [ref=e274]: Manifesto
                      - generic [ref=e275]: Bíblia
                  - 'button "Opções: Manifesto" [ref=e276]'
                - listitem [ref=e279]:
                  - link "Introdução · A Língua de Korú Bíblia" [ref=e280] [cursor=pointer]:
                    - /url: /admin/texto/biblia/parte-00
                    - generic [ref=e283]:
                      - generic [ref=e284]: Introdução · A Língua de Korú
                      - generic [ref=e285]: Bíblia
                  - 'button "Opções: Introdução · A Língua de Korú" [ref=e286]'
                - listitem [ref=e289]:
                  - link "Física · A Natureza do Akwu Bíblia" [ref=e290] [cursor=pointer]:
                    - /url: /admin/texto/biblia/parte-01
                    - generic [ref=e293]:
                      - generic [ref=e294]: Física · A Natureza do Akwu
                      - generic [ref=e295]: Bíblia
                  - 'button "Opções: Física · A Natureza do Akwu" [ref=e296]'
                - listitem [ref=e299]:
                  - link "Geografia · Ikwe e seus Lugares Bíblia" [ref=e300] [cursor=pointer]:
                    - /url: /admin/texto/biblia/parte-02
                    - generic [ref=e303]:
                      - generic [ref=e304]: Geografia · Ikwe e seus Lugares
                      - generic [ref=e305]: Bíblia
                  - 'button "Opções: Geografia · Ikwe e seus Lugares" [ref=e306]'
                - listitem [ref=e309]:
                  - link "Ecossistema · O Ciclo da Memória Bíblia" [ref=e310] [cursor=pointer]:
                    - /url: /admin/texto/biblia/parte-03
                    - generic [ref=e313]:
                      - generic [ref=e314]: Ecossistema · O Ciclo da Memória
                      - generic [ref=e315]: Bíblia
                  - 'button "Opções: Ecossistema · O Ciclo da Memória" [ref=e316]'
                - listitem [ref=e319]:
                  - link "Criaturas · Os Seres de Korú Bíblia" [ref=e320] [cursor=pointer]:
                    - /url: /admin/texto/biblia/parte-04
                    - generic [ref=e323]:
                      - generic [ref=e324]: Criaturas · Os Seres de Korú
                      - generic [ref=e325]: Bíblia
                  - 'button "Opções: Criaturas · Os Seres de Korú" [ref=e326]'
                - listitem [ref=e329]:
                  - link "Personagens · Quem Habita Bíblia" [ref=e330] [cursor=pointer]:
                    - /url: /admin/texto/biblia/parte-05
                    - generic [ref=e333]:
                      - generic [ref=e334]: Personagens · Quem Habita
                      - generic [ref=e335]: Bíblia
                  - 'button "Opções: Personagens · Quem Habita" [ref=e336]'
                - listitem [ref=e339]:
                  - link "Regras · Os 13 Acordos Bíblia" [ref=e340] [cursor=pointer]:
                    - /url: /admin/texto/biblia/parte-06
                    - generic [ref=e343]:
                      - generic [ref=e344]: Regras · Os 13 Acordos
                      - generic [ref=e345]: Bíblia
                  - 'button "Opções: Regras · Os 13 Acordos" [ref=e346]'
                - listitem [ref=e349]:
                  - link "Cultura · Como se Vive Bíblia" [ref=e350] [cursor=pointer]:
                    - /url: /admin/texto/biblia/parte-07
                    - generic [ref=e353]:
                      - generic [ref=e354]: Cultura · Como se Vive
                      - generic [ref=e355]: Bíblia
                  - 'button "Opções: Cultura · Como se Vive" [ref=e356]'
                - listitem [ref=e359]:
                  - link "Linha do Tempo · As Seis Eras Bíblia" [ref=e360] [cursor=pointer]:
                    - /url: /admin/texto/biblia/parte-08
                    - generic [ref=e363]:
                      - generic [ref=e364]: Linha do Tempo · As Seis Eras
                      - generic [ref=e365]: Bíblia
                  - 'button "Opções: Linha do Tempo · As Seis Eras" [ref=e366]'
                - listitem [ref=e369]:
                  - link "Glossário de Korú Bíblia" [ref=e370] [cursor=pointer]:
                    - /url: /admin/texto/biblia/glossario-de-koru
                    - generic [ref=e373]:
                      - generic [ref=e374]: Glossário de Korú
                      - generic [ref=e375]: Bíblia
                  - 'button "Opções: Glossário de Korú" [ref=e376]'
                - listitem [ref=e379]:
                  - link "Glossário de Lugares Bíblia" [ref=e380] [cursor=pointer]:
                    - /url: /admin/texto/biblia/glossario-de-lugares
                    - generic [ref=e383]:
                      - generic [ref=e384]: Glossário de Lugares
                      - generic [ref=e385]: Bíblia
                  - 'button "Opções: Glossário de Lugares" [ref=e386]'
  - button "Open Next.js Dev Tools" [ref=e394] [cursor=pointer]
  - alert [ref=e398]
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