# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\mundo\mundo.spec.ts >> MUN-03 · bíblia no esqueleto de leitura >> tabelas rotuladas e página sem rolagem lateral: parte-07
- Location: tests\e2e\mundo\mundo.spec.ts:86:9

# Error details

```
Error: expect(locator).toHaveAttribute(expected) failed

Locator: locator('section[aria-label="Fim do texto"] a').first()
Expected: "/biblia/parte-08"
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toHaveAttribute" locator('section[aria-label="Fim do texto"] a').first() with timeout 10000ms
  - waiting for locator('section[aria-label="Fim do texto"] a').first()

```

```yaml
- link "Pular para o texto":
  - /url: "#conteudo"
- banner:
  - button "Menu"
  - link "Korú · início":
    - /url: /
  - link "Entrar":
    - /url: /entrar
- main:
  - article:
    - paragraph: Bíblia do Mundo
    - heading "Cultura · Como se Vive" [level=1]
    - group "Controles da leitura":
      - button "Ouvir Cultura · Como se Vive"
      - status
      - button "Tamanho da letra e outras ações"
      - button "Sumário"
    - heading "Práticas culturais por Asa" [level=2]
    - paragraph:
      - emphasis:
        - text: A mecânica ecológica dos Asa está documentada na Parte 03. A cultura de Korú responde aos ciclos do
        - button "Akwu"
        - text: com práticas específicas para cada estado.
    - 'region "Tabela: Asa, Estado afetivo, Práticas culturais"':
      - table:
        - rowgroup:
          - row "Asa Estado afetivo Práticas culturais":
            - columnheader "Asa"
            - columnheader "Estado afetivo"
            - columnheader "Práticas culturais"
        - rowgroup:
          - row "Mwanga Estado afetivo Expansão, criação, encontros Práticas culturais Nyame-jo, construção de Chi-Oa, acordos novos":
            - cell "Mwanga":
              - strong: Mwanga
            - cell "Estado afetivo Expansão, criação, encontros"
            - cell "Práticas culturais Nyame-jo, construção de Chi-Oa, acordos novos"
          - row "Rimbi Estado afetivo Interioridade, histórias, luto cotidiano Práticas culturais Contação nas Ima-ri, cozinha longa":
            - cell "Rimbi":
              - strong: Rimbi
            - cell "Estado afetivo Interioridade, histórias, luto cotidiano"
            - cell "Práticas culturais Contação nas Ima-ri, cozinha longa"
          - row "Temu Estado afetivo Luto ritual, memória dos mortos, proteção Práticas culturais Silêncio dos 3 dias, oferendas ao Bomi Veh":
            - cell "Temu":
              - strong: Temu
            - cell "Estado afetivo Luto ritual, memória dos mortos, proteção"
            - cell "Práticas culturais Silêncio dos 3 dias, oferendas ao Bomi Veh"
          - row "Nkosi Estado afetivo Mudança, dispersão, caos gentil Práticas culturais Sementes de Ariku, reuniões entre Chi-Oa":
            - cell "Nkosi":
              - strong: Nkosi
            - cell "Estado afetivo Mudança, dispersão, caos gentil"
            - cell "Práticas culturais Sementes de Ariku, reuniões entre Chi-Oa"
    - paragraph:
      - strong:
        - text: O Asa
        - button "Temu"
        - text: "em detalhe (cultural):"
      - text: Período simultaneamente mais rico (contato com ancestrais no pico) e mais perigoso (maior concentração de
      - button "Azuri"
      - text: nos limiares, conforme Parte 03). O silêncio dos três primeiros dias não é apenas ritual, é organização espacial. Os
      - button "Onkweri"
      - text: permanecem nos
      - button "Chi-Oa"
      - text: . Os Azuri, nos limiares. Sobreposição não-intencional dissolve.
    - paragraph:
      - strong:
        - button "Nyame-jo"
      - text: "(Akan Nyame = o divino presente + Yoruba Jo = dançar): celebração coletiva do Asa"
      - button "Mwanga"
      - text: ", quando o teto do Akwu estabiliza em"
      - button "Oru"
      - text: pleno. Criaturas de múltiplos Chi-Oa convergem no
      - button "Bomi-Weh"
      - text: para acordos novos, trocas entre comunidades e apresentação de Onkweri jovens ao mundo ampliado. Existe desde a Era III. A prática marca o momento em que o mundo "aceita receber", a contraface ritual do Asa Temu (que é aceitar despedir).
    - heading "Habitação, Chi-Oa" [level=2]
    - paragraph:
      - strong: Chi-Oa
      - text: "(Igbo: espírito da comunidade)"
    - paragraph:
      - text: Chi-Oa é a unidade de vida comunitária. A
      - strong: arquitetura
      - text: (mandala em espiral,
      - button "Jobi-Ariku"
      - text: com paredes vivas, pontos de
      - button "Zoeji"
      - text: ) está documentada na
      - link "Parte 02, Geografia":
        - /url: /biblia/parte-02
      - text: . Aqui, o foco é a vida cultural dentro dela.
    - paragraph:
      - strong: "Vida cultural:"
      - text: "decisões no núcleo, memória nas bordas. Pontos de ressonância de Zoeji são transmitidos oralmente, quem vive ali aprende onde o mundo lembra com mais peso. A espiral arquitetônica não é ornamento, é a mesma lógica do Zoeji (espiral) aplicada ao habitar: o coletivo no centro, o privado nas bordas."
    - heading "Educação, Ima-ri" [level=2]
    - paragraph:
      - strong:
        - button "Ima-ri"
      - text: "(Yoruba: lugar do conhecimento), clareiras próximas a"
      - button "Ariku"
      - text: com grandes colônias de
      - button "Ubomi-chi"
      - text: .
    - paragraph: O conhecimento é transmitido por contato com as Ariku, encostar a testa na casca transmite impressões, não palavras. Crianças em Ima-ri emitem memória emocional intensa, alimentando os Ubomi-chi ao redor. O feedback cria ambiente de aprendizado amplificado.
    - heading "Alimentação, Kanda" [level=2]
    - paragraph:
      - strong:
        - button "Kanda"
      - text: "(Bambara: raiz profunda), tubérculo que muda de sabor conforme o estado emocional de quem o prepara."
    - paragraph:
      - text: Cozinhar é prática de autorregulação, criatura que cozinha com raiva produz sabor amargo-metálico. Cuidado emocional no preparo não é sugestão, é parte da receita. O Kanda de
      - button "Temi"
      - text: para
      - button "Temiku"
      - text: "(epílogo): doce, com fundo amargo, com algo sem nome. Sabor de afeto sem exigência."
    - heading "Governo, Oa-Chi" [level=2]
    - paragraph:
      - strong:
        - button "Oa-Chi"
      - text: "(Igbo: comunidade + espírito guardião), conselho que governa por escuta, não por decreto."
    - 'region "Tabela: Cargo, Descrição"':
      - table:
        - rowgroup:
          - row "Cargo Descrição":
            - columnheader "Cargo"
            - columnheader "Descrição"
        - rowgroup:
          - row "Orime Descrição Eleito por cada Chi-Oa. Carrega o destino de todos. Porta-voz, não governante.":
            - cell "Orime":
              - strong: Orime
            - cell "Descrição Eleito por cada Chi-Oa. Carrega o destino de todos. Porta-voz, não governante."
          - 'row "Isilo-Ori Descrição Portadores da marca de eleição. Não governam, aconselham. Papel específico: mediação Azuri/Onkweri no Asa Temu."':
            - cell "Isilo-Ori":
              - strong: Isilo-Ori
            - 'cell "Descrição Portadores da marca de eleição. Não governam, aconselham. Papel específico: mediação Azuri/Onkweri no Asa Temu."'
          - row "Ima-Kwe Descrição Guardiões do conhecimento. Poder buscado, não imposto. Únicos autorizados nas Jobi-Koro com preparação formal.":
            - cell "Ima-Kwe":
              - strong: Ima-Kwe
            - cell "Descrição Guardiões do conhecimento. Poder buscado, não imposto. Únicos autorizados nas Jobi-Koro com preparação formal."
    - paragraph:
      - emphasis:
        - text: A mecânica da marca
        - button "Isilo-Ori"
        - text: (toque de eleição, localização na testa, permanência) está documentada em
        - link "Parte 06, Regra 10":
          - /url: /biblia/parte-06
        - text: . O cargo aqui refere-se à função política; a marca é o pré-requisito físico.
    - paragraph:
      - emphasis:
        - button "Jobi-Koro"
        - text: "como lugar: ver"
        - link "Parte 02, Geografia":
          - /url: /biblia/parte-02
        - text: ". Regra de acesso:"
        - link "Parte 06, Regra 06":
          - /url: /biblia/parte-06
        - text: .
    - heading "O que Korú valoriza" [level=2]
    - list:
      - listitem:
        - strong: Presença
        - text: ", estar completamente no momento"
      - listitem:
        - strong: Memória
        - text: ", honrar o que foi vivido"
      - listitem:
        - strong: Transformação
        - text: ", processar em vez de acumular"
      - listitem:
        - strong: Acordo
        - text: ", declaração como fundamento das relações"
      - listitem:
        - strong: Silêncio
        - text: ", pausa entre coisas, não ausência"
      - listitem:
        - strong: Beleza funcional
        - text: ", a beleza que tem consequência"
    - paragraph:
      - strong: "O desvio ético central:"
      - text: opacidade. Esconder intenções é o maior desvio porque o mundo lê intenção de qualquer forma, esconder é criar ruído no sistema, não proteção.
    - region "Fim desta parte.":
      - paragraph: Fim desta parte.
      - 'link "Próximo: Linha do Tempo · As Seis Eras"':
        - /url: /biblia/parte-08
      - link "Ver todas as partes da Bíblia":
        - /url: /mundo#biblia
- contentinfo:
  - paragraph: Korú
  - paragraph: Um mundo cuja física é baseada em memória.
- alert
- region "Avisos alt+T"
```

# Test source

```ts
  8   | /*
  9   |  * P3 · Mundo: MUN-01 a MUN-05 e LEI-08 (tarefas 8, 10, 11, 13 e 14 da §4).
  10  |  * Roda contra `next dev` com KORU_OFFLINE=1 (amostras da galeria e exemplos
  11  |  * de perguntas) ou contra E2E_BASE_URL.
  12  |  */
  13  | 
  14  | const PERSONAGENS = ["temiku", "amara", "oruku", "beku", "obaru", "kemdi", "temi", "orike", "kairo"]
  15  | const PARTES = [
  16  |   "manifesto",
  17  |   "parte-00",
  18  |   "parte-01",
  19  |   "parte-02",
  20  |   "parte-03",
  21  |   "parte-04",
  22  |   "parte-05",
  23  |   "parte-06",
  24  |   "parte-07",
  25  |   "parte-08",
  26  |   "glossario-de-koru",
  27  |   "glossario-de-lugares",
  28  | ]
  29  | 
  30  | /** Verificações de diálogo de A11Y-05 com o foco no gatilho. */
  31  | async function conferirDialogo(page: Page, gatilho: ReturnType<Page["locator"]>) {
  32  |   await expect(gatilho).toHaveAttribute("aria-expanded", "true")
  33  |   await expect(gatilho).toHaveAttribute("aria-controls", /.+/)
  34  |   const dialogo = page.getByRole("dialog")
  35  |   await expect(dialogo).toBeVisible()
  36  |   await expect(dialogo).toHaveAttribute("aria-modal", "true")
  37  |   await expect(dialogo).toHaveAttribute("aria-labelledby", /.+/)
  38  |   expect(await dialogo.evaluate((d) => d.contains(document.activeElement))).toBe(true)
  39  |   for (let i = 0; i < 20; i++) await page.keyboard.press("Tab")
  40  |   expect(await dialogo.evaluate((d) => d.contains(document.activeElement))).toBe(true)
  41  |   await page.keyboard.press("Escape")
  42  |   await expect(dialogo).toBeHidden()
  43  |   await expect(gatilho).toBeFocused()
  44  | }
  45  | 
  46  | test.describe("MUN-03 · /mundo", () => {
  47  |   test("índice único, ≤ 36 focáveis no corpo, sem rolagem lateral", async ({ page }) => {
  48  |     await page.goto("/mundo")
  49  |     await expect(page.getByRole("heading", { level: 1, name: "Bíblia do Mundo" })).toBeVisible()
  50  |     // R8 (M8-HIE-01): Partes da Bíblia → Personagens → Livro → As 13 regras, cada bloco com h2 visível.
  51  |     const h2 = await page.locator("main h2").allTextContents()
  52  |     expect(h2.map((t) => t.trim())).toEqual(["Partes da Bíblia", "Personagens", "Livro", "As 13 regras"])
  53  |     // Galeria removida por decisão da autora (MUN-04 N/A).
  54  |     await expect(page.getByRole("heading", { name: /Galeria/ })).toHaveCount(0)
  55  |     // M8-PAR-03: busca, 1 parada por trilho (tabindex itinerante) e 1 por regra.
  56  |     const focaveisNoCorpo = await page
  57  |       .locator("main")
  58  |       .locator("a[href], button:not([disabled]), input, summary, [tabindex]")
  59  |       .evaluateAll((els) =>
  60  |         els.filter((e) => (e as HTMLElement).tabIndex >= 0 && e.getBoundingClientRect().width > 0).length,
  61  |       )
  62  |     expect(focaveisNoCorpo).toBeLessThanOrEqual(36)
  63  |     // As partes da bíblia seguem em ordem no trilho (cards, sem controle extra).
  64  |     const partes = await page
  65  |       .locator('#biblia li a[href^="/biblia/"]')
  66  |       .evaluateAll((as) => as.map((a) => a.getAttribute("href")))
  67  |     expect(partes).toEqual(PARTES.map((p) => `/biblia/${p}`))
  68  |     expect(await excessoHorizontal(page)).toBe(0)
  69  |     await esperarSemViolacoes(page, { excluir: ["[data-slot=ilustracao]"] })
  70  |   })
  71  | 
  72  |   test("tarefa 10: ficha a partir de /mundo em 1 toque", async ({ page }) => {
  73  |     for (const slug of ["amara", "orike", "kairo"]) {
  74  |       await page.goto("/mundo")
  75  |       const { toques } = await countTaps(page, async (t) => {
  76  |         await t.tocar(page.locator(`a[href="/personagens/${slug}"]`).first())
  77  |       })
  78  |       await expect(page).toHaveURL(new RegExp(`/personagens/${slug}$`))
  79  |       expect(toques).toBe(1)
  80  |     }
  81  |   })
  82  | })
  83  | 
  84  | test.describe("MUN-03 · bíblia no esqueleto de leitura", () => {
  85  |   for (const parte of PARTES) {
  86  |     test(`tabelas rotuladas e página sem rolagem lateral: ${parte}`, async ({ page }) => {
  87  |       await page.goto(`/biblia/${parte}`)
  88  |       expect(await excessoHorizontal(page)).toBe(0)
  89  |       const tabelas = await page.locator("article table").evaluateAll((ts) =>
  90  |         ts.map((t) => {
  91  |           const r = t.parentElement
  92  |           return Boolean(r?.matches('[role="region"][aria-label][tabindex="0"]'))
  93  |         })
  94  |       )
  95  |       expect(tabelas.every(Boolean)).toBe(true)
  96  |       // landmark-unique: cada região de tabela com rótulo próprio.
  97  |       const rotulos = await page.locator('article [role="region"]').evaluateAll((rs) => rs.map((r) => r.getAttribute("aria-label")))
  98  |       expect(rotulos.length).toBe(new Set(rotulos).size)
  99  |       expect(await page.locator("article th:not([scope])").count()).toBe(0)
  100 |       // LEI-08: no máximo uma marcação por termo
  101 |       const marcas = await page.locator("[data-glossario-termo]").evaluateAll((ms) =>
  102 |         ms.map((m) => (m as HTMLElement).dataset.glossarioTermo)
  103 |       )
  104 |       expect(marcas.length).toBe(new Set(marcas).size)
  105 |       // LEI-03: Próximo de N para N+1, a última para Mundo
  106 |       const proximo = page.locator('section[aria-label="Fim do texto"] a').first()
  107 |       const i = PARTES.indexOf(parte)
> 108 |       await expect(proximo).toHaveAttribute("href", i === PARTES.length - 1 ? "/mundo" : `/biblia/${PARTES[i + 1]}`)
      |                             ^ Error: expect(locator).toHaveAttribute(expected) failed
  109 |     })
  110 |   }
  111 | })
  112 | 
  113 | test.describe("MUN-02 · fichas", () => {
  114 |   test("primeira dobra enxuta, details fechados, vocabulário quadrúpede", async ({ page }) => {
  115 |     for (const slug of PERSONAGENS) {
  116 |       await page.goto(`/personagens/${slug}`)
  117 |       const ficha = page.locator("[data-slot=ficha]")
  118 |       await expect(ficha.getByRole("heading", { level: 1 })).toBeVisible()
  119 |       expect(await ficha.locator("details[open]").count()).toBe(0)
  120 |       const texto = (await ficha.textContent()) ?? ""
  121 |       expect(texto).not.toMatch(/(^|[^\p{L}])(m[ãa]os?|palmas?|antebra[çc]os?)(?![\p{L}])/iu)
  122 |       expect(texto).not.toMatch(/Especie|Conexoes/)
  123 |       if (slug === "oruku") expect(await ficha.locator("img").count()).toBe(0)
  124 |       if (ehMobile(page)) {
  125 |         const topoDetalhes = await ficha.locator("details").first().evaluate((d) => d.getBoundingClientRect().top)
  126 |         expect(topoDetalhes).toBeGreaterThanOrEqual(await page.evaluate(() => innerHeight))
  127 |       }
  128 |     }
  129 |   })
  130 | 
  131 |   test("tarefa 11: conto a partir da ficha em 1 toque", async ({ page }) => {
  132 |     await page.goto("/personagens/amara")
  133 |     const { toques } = await countTaps(page, async (t) => {
  134 |       await t.tocar(page.getByRole("link", { name: "Ler o conto de Amara" }))
  135 |     })
  136 |     await expect(page).toHaveURL(/\/contos\/amara$/, { timeout: 60_000 })
  137 |     expect(toques).toBe(1)
  138 |   })
  139 | })
  140 | 
  141 | test.describe("LEI-08 · glossário", () => {
  142 |   test("tarefa 8: 5 termos abrem sem navegar, sheet ≤ 40%, Esc devolve o foco", async ({ page }) => {
  143 |     await page.goto("/biblia/parte-05")
  144 |     // Os termos são trocados na hidratação: espera a página assentar.
  145 |     await page.waitForLoadState("networkidle")
  146 |     const url = page.url()
  147 |     const termos = page.locator("[data-glossario-termo]")
  148 |     expect(await termos.count()).toBeGreaterThanOrEqual(5)
  149 |     for (let i = 0; i < 5; i++) {
  150 |       const termo = termos.nth(i)
  151 |       await termo.scrollIntoViewIfNeeded()
  152 |       await termo.focus()
  153 |       await page.keyboard.press("Enter")
  154 |       const dialogo = page.getByRole("dialog")
  155 |       await expect(dialogo).toBeVisible()
  156 |       await expect(dialogo.getByRole("link", { name: "Ver no Mundo" })).toBeVisible()
  157 |       if (ehMobile(page)) {
  158 |         const altura = await dialogo.evaluate((d) => d.getBoundingClientRect().height / innerHeight)
  159 |         expect(altura).toBeLessThanOrEqual(0.4)
  160 |       }
  161 |       expect(page.url()).toBe(url)
  162 |       await conferirDialogo(page, termo)
  163 |     }
  164 |   })
  165 | })
  166 | 
  167 | test.describe("MUN-04 · galeria (N/A: removida por decisão da autora)", () => {
  168 |   test("/galeria responde 404 e nenhuma navegação aponta para ela", async ({ page, request }) => {
  169 |     expect((await request.get("/galeria", { maxRedirects: 0 })).status()).toBe(404)
  170 |     for (const rota of ["/", "/mundo"]) {
  171 |       await page.goto(rota)
  172 |       await expect(page.locator('a[href="/galeria"], a[href^="/galeria/"]')).toHaveCount(0)
  173 |     }
  174 |   })
  175 | })
  176 | 
  177 | test.describe("MUN-05 · perguntas ao mundo", () => {
  178 |   test("/conversar responde 308", async ({ request }) => {
  179 |     const r = await request.get("/conversar", { maxRedirects: 0 })
  180 |     expect(r.status()).toBe(308)
  181 |     expect(r.headers()["location"]).toMatch(/\/perguntas-ao-mundo$/)
  182 |   })
  183 | 
  184 |   test("campo no topo, acordeão sem contadores e sem chat flutuante", async ({ page }) => {
  185 |     await page.goto("/perguntas-ao-mundo")
  186 |     const campo = page.getByLabel("Pergunte ao mundo")
  187 |     await expect(campo).toBeVisible()
  188 |     await expect(page.getByRole("button", { name: "Enviar" })).toBeVisible()
  189 |     const lista = page.locator("[data-slot=accordion]")
  190 |     test.skip((await lista.count()) === 0, "nenhuma pergunta aprovada neste servidor (sem banco)")
  191 |     const texto = (await lista.textContent()) ?? ""
  192 |     expect(texto).not.toMatch(/\d+\s*(mensage|pergunta|resposta)/i)
  193 |     expect(await page.locator("[data-slot=koru-chat], [aria-label*='chat' i]").count()).toBe(0)
  194 |     const gatilho = page.locator("[data-slot=accordion-trigger]").first()
  195 |     await gatilho.focus()
  196 |     await page.keyboard.press("Enter")
  197 |     await expect(gatilho).toHaveAttribute("aria-expanded", "true")
  198 |     await esperarSemViolacoes(page)
  199 |   })
  200 | 
  201 |   test("conversa nova: guardada oculta, fora do público até aprovar; aprovada, aparece", async ({ page }, info) => {
  202 |     test.setTimeout(90_000)
  203 |     // Pergunta única pela UI: se a moderação falhasse, ela apareceria no acordeão.
  204 |     // Marca só com letras: mesmo se vazasse, não traria dígitos à lista pública.
  205 |     const marca = Date.now().toString(36).replace(/\d/g, (d) => "abcdefghij"[Number(d)])
  206 |     const pergunta = `Moderação ${info.project.name.replace(/\d/g, "")} ${marca}: o que guarda o Bomi Veh?`
  207 |     await page.goto("/perguntas-ao-mundo")
  208 |     await page.waitForLoadState("networkidle")
```