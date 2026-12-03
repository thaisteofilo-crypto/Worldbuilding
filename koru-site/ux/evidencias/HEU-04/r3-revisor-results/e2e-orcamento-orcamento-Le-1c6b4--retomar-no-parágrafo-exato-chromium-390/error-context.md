# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\orcamento\orcamento.spec.ts >> Leitora >> 2 · retomar no parágrafo exato
- Location: tests\e2e\orcamento\orcamento.spec.ts:166:7

# Error details

```
Test timeout of 60000ms exceeded.
```

```
Test timeout of 60000ms exceeded while running "afterEach" hook.
```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - link "Pular para o texto" [ref=e2] [cursor=pointer]:
    - /url: "#conteudo"
  - banner [ref=e3]:
    - generic [ref=e4]:
      - button "Menu" [ref=e6]
      - link "Korú · início" [ref=e10] [cursor=pointer]:
        - /url: /
        - text: Korú
        - generic [ref=e11]: · início
      - link "Entrar" [ref=e13] [cursor=pointer]:
        - /url: /entrar
  - main [ref=e18]:
    - generic [ref=e20]:
      - region [ref=e21]:
        - heading "Korú" [level=1] [ref=e22]
        - paragraph [ref=e23]: Um mundo cuja física é feita de memória.
        - link "Ir direto ao Livro" [ref=e24] [cursor=pointer]:
          - /url: /livro/01
        - region "Obras de Korú" [ref=e27]:
          - generic [ref=e28]:
            - 'group "1 de 4: As regras" [ref=e29]':
              - generic [ref=e31]:
                - paragraph [ref=e32]: Mundo
                - heading "As regras" [level=2] [ref=e33]
                - paragraph [ref=e34]: Os treze acordos com o mundo, e o que acontece quando um deles se quebra.
                - generic [ref=e35]:
                  - link "Começar pelo Mundo" [ref=e36] [cursor=pointer]:
                    - /url: /mundo
                  - button "Ouvir as regras" [ref=e37]
            - 'group "2 de 4: A Bíblia de Korú" [ref=e43]':
              - generic [ref=e45]:
                - paragraph [ref=e46]: Bíblia
                - heading "A Bíblia de Korú" [level=2] [ref=e47]
                - paragraph [ref=e48]: "Partes 00 a 08: a língua, a física, a geografia, o ciclo da memória e as seis eras."
                - link "Ler" [ref=e50] [cursor=pointer]:
                  - /url: /biblia/parte-00
            - 'group "3 de 4: Nove personagens" [ref=e54]':
              - generic [ref=e56]:
                - paragraph [ref=e57]: Contos
                - heading "Nove personagens" [level=2] [ref=e58]
                - paragraph [ref=e59]: Um conto para cada um deles, escrito do lugar onde a memória pesa.
                - link "Ver os personagens" [ref=e61] [cursor=pointer]:
                  - /url: /mundo#personagens
            - 'group "4 de 4: A História de Temiku" [ref=e63]':
              - generic [ref=e65]:
                - paragraph [ref=e66]: Livro
                - heading "A História de Temiku" [level=2] [ref=e67]
                - paragraph [ref=e68]: Doze capítulos e um epílogo.
                - link "Começar a ler" [ref=e70] [cursor=pointer]:
                  - /url: /livro/01
          - generic [ref=e72]:
            - list "Escolher obra" [ref=e73]:
              - listitem [ref=e74]:
                - button "As regras" [ref=e75]
              - listitem [ref=e77]:
                - button "A Bíblia de Korú" [ref=e78]
              - listitem [ref=e80]:
                - button "Nove personagens" [ref=e81]
              - listitem [ref=e83]:
                - button "A História de Temiku" [ref=e84]
            - generic [ref=e86]:
              - button "Obra anterior" [ref=e87]
              - button "Próxima obra" [disabled] [ref=e90]
          - paragraph [ref=e93]: As regras, 1 de 4
      - generic [ref=e94]:
        - region [ref=e95]:
          - heading "Comece por aqui" [level=2] [ref=e96]
          - list [ref=e97]:
            - listitem [ref=e98]:
              - link "Mundo · as regras" [ref=e99] [cursor=pointer]:
                - /url: /mundo
            - listitem [ref=e107]:
              - link "Bíblia" [ref=e108] [cursor=pointer]:
                - /url: /biblia/parte-00
            - listitem [ref=e116]:
              - link "Personagens e contos , com Temiku e Amara" [ref=e117] [cursor=pointer]:
                - /url: /mundo#personagens
                - generic [ref=e123]: Personagens e contos
                - generic [ref=e125]: ", com Temiku e Amara"
            - listitem [ref=e126]:
              - link "Livro" [ref=e127] [cursor=pointer]:
                - /url: /livro/01
        - region [ref=e136]:
          - generic [ref=e137]:
            - paragraph [ref=e138]: Bíblia do Mundo
            - generic [ref=e139]:
              - heading "O arquivo vivo" [level=2] [ref=e140]
              - generic [aria-hidden] [ref=e142]:
                - button [disabled] [ref=e143]:
                  - generic [ref=e146]: Anteriores
                - button [ref=e147]:
                  - generic [ref=e150]: Próximos
            - paragraph [ref=e151]: "A bíblia é a fundação. Aqui o mundo se explica por dentro: a física da memória, os ciclos de luz, as criaturas que habitam o Akwu. Comece por aqui se quiser saber em que terreno está pisando."
          - list [ref=e152]:
            - listitem [ref=e153]:
              - link "Manifesto Bíblia" [ref=e154] [cursor=pointer]:
                - /url: /biblia/manifesto
                - heading "Manifesto" [level=3] [ref=e157]
                - paragraph [ref=e160]:
                  - generic [ref=e163]: Bíblia
            - listitem [ref=e164]:
              - link "Introdução · A Língua de Korú Bíblia" [ref=e165] [cursor=pointer]:
                - /url: /biblia/parte-00
                - heading "Introdução · A Língua de Korú" [level=3] [ref=e168]
                - paragraph [ref=e171]:
                  - generic [ref=e174]: Bíblia
            - listitem [ref=e175]:
              - link "Física · A Natureza do Akwu Bíblia" [ref=e176] [cursor=pointer]:
                - /url: /biblia/parte-01
                - heading "Física · A Natureza do Akwu" [level=3] [ref=e179]
                - paragraph [ref=e182]:
                  - generic [ref=e185]: Bíblia
            - listitem [ref=e186]:
              - link "Geografia · Ikwe e seus Lugares Bíblia" [ref=e187] [cursor=pointer]:
                - /url: /biblia/parte-02
                - heading "Geografia · Ikwe e seus Lugares" [level=3] [ref=e190]
                - paragraph [ref=e193]:
                  - generic [ref=e196]: Bíblia
            - listitem [ref=e197]:
              - link "Ecossistema · O Ciclo da Memória Bíblia" [ref=e198] [cursor=pointer]:
                - /url: /biblia/parte-03
                - heading "Ecossistema · O Ciclo da Memória" [level=3] [ref=e201]
                - paragraph [ref=e204]:
                  - generic [ref=e207]: Bíblia
            - listitem [ref=e208]:
              - link "Criaturas · Os Seres de Korú Bíblia" [ref=e209] [cursor=pointer]:
                - /url: /biblia/parte-04
                - heading "Criaturas · Os Seres de Korú" [level=3] [ref=e212]
                - paragraph [ref=e215]:
                  - generic [ref=e218]: Bíblia
            - listitem [ref=e219]:
              - link "Personagens · Quem Habita Bíblia" [ref=e220] [cursor=pointer]:
                - /url: /biblia/parte-05
                - heading "Personagens · Quem Habita" [level=3] [ref=e223]
                - paragraph [ref=e226]:
                  - generic [ref=e229]: Bíblia
            - listitem [ref=e230]:
              - link "Regras · Os 13 Acordos Bíblia" [ref=e231] [cursor=pointer]:
                - /url: /biblia/parte-06
                - heading "Regras · Os 13 Acordos" [level=3] [ref=e234]
                - paragraph [ref=e237]:
                  - generic [ref=e240]: Bíblia
            - listitem [ref=e241]:
              - link "Cultura · Como se Vive Bíblia" [ref=e242] [cursor=pointer]:
                - /url: /biblia/parte-07
                - heading "Cultura · Como se Vive" [level=3] [ref=e245]
                - paragraph [ref=e248]:
                  - generic [ref=e251]: Bíblia
            - listitem [ref=e252]:
              - link "Linha do Tempo · As Seis Eras Bíblia" [ref=e253] [cursor=pointer]:
                - /url: /biblia/parte-08
                - heading "Linha do Tempo · As Seis Eras" [level=3] [ref=e256]
                - paragraph [ref=e259]:
                  - generic [ref=e262]: Bíblia
            - listitem [ref=e263]:
              - link "Glossário de Korú Bíblia" [ref=e264] [cursor=pointer]:
                - /url: /biblia/glossario-de-koru
                - heading "Glossário de Korú" [level=3] [ref=e267]
                - paragraph [ref=e270]:
                  - generic [ref=e273]: Bíblia
            - listitem [ref=e274]:
              - link "Glossário de Lugares Bíblia" [ref=e275] [cursor=pointer]:
                - /url: /biblia/glossario-de-lugares
                - heading "Glossário de Lugares" [level=3] [ref=e278]
                - paragraph [ref=e281]:
                  - generic [ref=e284]: Bíblia
        - region [ref=e286]:
          - generic [ref=e287]:
            - paragraph [ref=e288]: Personagens
            - generic [ref=e289]:
              - heading "Os seres do Akwu" [level=2] [ref=e290]
              - generic [aria-hidden] [ref=e292]:
                - button [disabled] [ref=e293]:
                  - generic [ref=e296]: Anteriores
                - button [ref=e297]:
                  - generic [ref=e300]: Próximos
            - paragraph [ref=e301]: "Os personagens são as ressonâncias do mundo. Amara, Oruku, Temiku, Beku: cada um carrega uma frequência, uma falha, um eco. Conheça-os antes de entrar nas histórias."
          - list [ref=e302]:
            - listitem [ref=e303]:
              - link "Temiku Personagem" [ref=e304] [cursor=pointer]:
                - /url: /personagens/temiku
                - heading "Temiku" [level=3] [ref=e307]
                - paragraph [ref=e310]:
                  - generic [ref=e313]: Personagem
            - listitem [ref=e314]:
              - link "Amara Personagem" [ref=e315] [cursor=pointer]:
                - /url: /personagens/amara
                - heading "Amara" [level=3] [ref=e318]
                - paragraph [ref=e321]:
                  - generic [ref=e324]: Personagem
            - listitem [ref=e325]:
              - link "Oruku Personagem" [ref=e326] [cursor=pointer]:
                - /url: /personagens/oruku
                - heading "Oruku" [level=3] [ref=e329]
                - paragraph [ref=e332]:
                  - generic [ref=e335]: Personagem
            - listitem [ref=e336]:
              - link "Beku Personagem" [ref=e337] [cursor=pointer]:
                - /url: /personagens/beku
                - heading "Beku" [level=3] [ref=e340]
                - paragraph [ref=e343]:
                  - generic [ref=e346]: Personagem
            - listitem [ref=e347]:
              - link "Obaru Personagem" [ref=e348] [cursor=pointer]:
                - /url: /personagens/obaru
                - heading "Obaru" [level=3] [ref=e351]
                - paragraph [ref=e354]:
                  - generic [ref=e357]: Personagem
            - listitem [ref=e358]:
              - link "Kemdi Personagem" [ref=e359] [cursor=pointer]:
                - /url: /personagens/kemdi
                - heading "Kemdi" [level=3] [ref=e362]
                - paragraph [ref=e365]:
                  - generic [ref=e368]: Personagem
            - listitem [ref=e369]:
              - link "Temi Personagem" [ref=e370] [cursor=pointer]:
                - /url: /personagens/temi
                - heading "Temi" [level=3] [ref=e373]
                - paragraph [ref=e376]:
                  - generic [ref=e379]: Personagem
            - listitem [ref=e380]:
              - link "Orike Personagem" [ref=e381] [cursor=pointer]:
                - /url: /personagens/orike
                - heading "Orike" [level=3] [ref=e384]
                - paragraph [ref=e387]:
                  - generic [ref=e390]: Personagem
            - listitem [ref=e391]:
              - link "Kairo Personagem" [ref=e392] [cursor=pointer]:
                - /url: /personagens/kairo
                - heading "Kairo" [level=3] [ref=e395]
                - paragraph [ref=e398]:
                  - generic [ref=e401]: Personagem
        - region [ref=e403]:
          - generic [ref=e404]:
            - paragraph [ref=e405]: Contos
            - generic [ref=e406]:
              - heading "Vozes do Akwu" [level=2] [ref=e407]
              - generic [aria-hidden] [ref=e409]:
                - button [disabled] [ref=e410]:
                  - generic [ref=e413]: Anteriores
                - button [ref=e414]:
                  - generic [ref=e417]: Próximos
            - paragraph [ref=e418]: "Cada conto é um corte rente: uma cena, uma decisão, uma perda. Pequenos textos literários que mostram o mundo por dentro de quem o vive. Comece por Amara e siga na ordem, ou escolha o nome que te chamar."
          - list [ref=e419]:
            - listitem [ref=e420]:
              - link "Amara Conto de origem" [ref=e421] [cursor=pointer]:
                - /url: /contos/amara
                - heading "Amara" [level=3] [ref=e424]
                - paragraph [ref=e427]:
                  - generic [ref=e430]: Conto de origem
            - listitem [ref=e431]:
              - link "Oruku Conto de origem" [ref=e432] [cursor=pointer]:
                - /url: /contos/oruku
                - heading "Oruku" [level=3] [ref=e435]
                - paragraph [ref=e438]:
                  - generic [ref=e441]: Conto de origem
            - listitem [ref=e442]:
              - link "Beku Conto de contexto" [ref=e443] [cursor=pointer]:
                - /url: /contos/beku
                - heading "Beku" [level=3] [ref=e446]
                - paragraph [ref=e449]:
                  - generic [ref=e452]: Conto de contexto
            - listitem [ref=e453]:
              - link "Obaru Conto de contexto" [ref=e454] [cursor=pointer]:
                - /url: /contos/obaru
                - heading "Obaru" [level=3] [ref=e457]
                - paragraph [ref=e460]:
                  - generic [ref=e463]: Conto de contexto
            - listitem [ref=e464]:
              - link "Kemdi Conto de contexto" [ref=e465] [cursor=pointer]:
                - /url: /contos/kemdi
                - heading "Kemdi" [level=3] [ref=e468]
                - paragraph [ref=e471]:
                  - generic [ref=e474]: Conto de contexto
            - listitem [ref=e475]:
              - link "Temi Conto de contexto" [ref=e476] [cursor=pointer]:
                - /url: /contos/temi
                - heading "Temi" [level=3] [ref=e479]
                - paragraph [ref=e482]:
                  - generic [ref=e485]: Conto de contexto
            - listitem [ref=e486]:
              - link "Orike Conto especial" [ref=e487] [cursor=pointer]:
                - /url: /contos/orike
                - heading "Orike" [level=3] [ref=e490]
                - paragraph [ref=e493]:
                  - generic [ref=e496]: Conto especial
            - listitem [ref=e497]:
              - link "Temiku Conto de origem" [ref=e498] [cursor=pointer]:
                - /url: /contos/temiku
                - heading "Temiku" [level=3] [ref=e501]
                - paragraph [ref=e504]:
                  - generic [ref=e507]: Conto de origem
            - listitem [ref=e508]:
              - link "Kairo Conto de origem" [ref=e509] [cursor=pointer]:
                - /url: /contos/kairo
                - heading "Kairo" [level=3] [ref=e512]
                - paragraph [ref=e515]:
                  - generic [ref=e518]: Conto de origem
        - region [ref=e520]:
          - generic [ref=e521]:
            - paragraph [ref=e522]: Livro
            - generic [ref=e523]:
              - heading "O Peso da Luz" [level=2] [ref=e524]
              - generic [aria-hidden] [ref=e526]:
                - button [disabled] [ref=e527]:
                  - generic [ref=e530]: Anteriores
                - button [ref=e531]:
                  - generic [ref=e534]: Próximos
            - paragraph [ref=e535]: A história de Temiku, em capítulos. O fio longo do mundo, do início ao fim, sem atalho. Leia depois dos contos, ou antes, se preferir o caminho largo primeiro.
          - list [ref=e536]:
            - listitem [ref=e537]:
              - link "O que ela é Capítulo 01" [ref=e538] [cursor=pointer]:
                - /url: /livro/01
                - heading "O que ela é" [level=3] [ref=e541]
                - paragraph [ref=e544]:
                  - generic [ref=e547]: Capítulo 01
            - listitem [ref=e548]:
              - link "Manhãs Capítulo 02" [ref=e549] [cursor=pointer]:
                - /url: /livro/02
                - heading "Manhãs" [level=3] [ref=e552]
                - paragraph [ref=e555]:
                  - generic [ref=e558]: Capítulo 02
            - listitem [ref=e559]:
              - link "A cidade Capítulo 03" [ref=e560] [cursor=pointer]:
                - /url: /livro/03
                - heading "A cidade" [level=3] [ref=e563]
                - paragraph [ref=e566]:
                  - generic [ref=e569]: Capítulo 03
            - listitem [ref=e570]:
              - link "A mentira silenciosa Capítulo 04" [ref=e571] [cursor=pointer]:
                - /url: /livro/04
                - heading "A mentira silenciosa" [level=3] [ref=e574]
                - paragraph [ref=e577]:
                  - generic [ref=e580]: Capítulo 04
            - listitem [ref=e581]:
              - link "Entre o lilás e o cinza Capítulo 05" [ref=e582] [cursor=pointer]:
                - /url: /livro/05
                - heading "Entre o lilás e o cinza" [level=3] [ref=e585]
                - paragraph [ref=e588]:
                  - generic [ref=e591]: Capítulo 05
            - listitem [ref=e592]:
              - link "O que a floresta guarda Capítulo 06" [ref=e593] [cursor=pointer]:
                - /url: /livro/06
                - heading "O que a floresta guarda" [level=3] [ref=e596]
                - paragraph [ref=e599]:
                  - generic [ref=e602]: Capítulo 06
            - listitem [ref=e603]:
              - link "O projeto do fim do luto Capítulo 07" [ref=e604] [cursor=pointer]:
                - /url: /livro/07
                - heading "O projeto do fim do luto" [level=3] [ref=e607]
                - paragraph [ref=e610]:
                  - generic [ref=e613]: Capítulo 07
            - listitem [ref=e614]:
              - link "A chuva Capítulo 08" [ref=e615] [cursor=pointer]:
                - /url: /livro/08
                - heading "A chuva" [level=3] [ref=e618]
                - paragraph [ref=e621]:
                  - generic [ref=e624]: Capítulo 08
            - listitem [ref=e625]:
              - link "O limiar como morada Capítulo 09" [ref=e626] [cursor=pointer]:
                - /url: /livro/09
                - heading "O limiar como morada" [level=3] [ref=e629]
                - paragraph [ref=e632]:
                  - generic [ref=e635]: Capítulo 09
            - listitem [ref=e636]:
              - link "A noite antes Capítulo 10" [ref=e637] [cursor=pointer]:
                - /url: /livro/10
                - heading "A noite antes" [level=3] [ref=e640]
                - paragraph [ref=e643]:
                  - generic [ref=e646]: Capítulo 10
            - listitem [ref=e647]:
              - link "O que ela paga Capítulo 11" [ref=e648] [cursor=pointer]:
                - /url: /livro/11
                - heading "O que ela paga" [level=3] [ref=e651]
                - paragraph [ref=e654]:
                  - generic [ref=e657]: Capítulo 11
            - listitem [ref=e658]:
              - link "O retorno Capítulo 12" [ref=e659] [cursor=pointer]:
                - /url: /livro/12
                - heading "O retorno" [level=3] [ref=e662]
                - paragraph [ref=e665]:
                  - generic [ref=e668]: Capítulo 12
            - listitem [ref=e669]:
              - link "Epílogo Epílogo" [ref=e670] [cursor=pointer]:
                - /url: /livro/epilogo
                - heading "Epílogo" [level=3] [ref=e673]
                - paragraph [ref=e676]:
                  - generic [ref=e679]: Epílogo
  - contentinfo [ref=e680]:
    - generic [ref=e681]:
      - link "Korú" [ref=e682] [cursor=pointer]:
        - /url: /
      - paragraph [ref=e683]: Um mundo cuja física é baseada em memória.
  - button "Conversar com a história" [ref=e685]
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