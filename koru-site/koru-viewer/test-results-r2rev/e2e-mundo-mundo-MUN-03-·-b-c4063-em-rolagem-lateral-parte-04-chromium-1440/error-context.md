# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\mundo\mundo.spec.ts >> MUN-03 · bíblia no esqueleto de leitura >> tabelas rotuladas e página sem rolagem lateral: parte-04
- Location: tests\e2e\mundo\mundo.spec.ts:86:9

# Error details

```
Error: expect(locator).toHaveAttribute(expected) failed

Locator: locator('section[aria-label="Fim do texto"] a').first()
Expected: "/biblia/parte-05"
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
    - heading "Criaturas · Os Seres de Korú" [level=1]
    - group "Controles da leitura":
      - button "Ouvir Criaturas · Os Seres de Korú"
      - status
      - button "Tamanho da letra e outras ações"
      - button "Sumário"
    - heading "Nota morfológica fundamental" [level=2]
    - paragraph:
      - strong:
        - button "Azuri"
        - text: e
        - button "Onkweri"
        - text: são quadrúpedes com chifres. Sem mãos, sem palmas.
    - list:
      - listitem:
        - text: "Contato intencional: pela"
        - strong: testa
        - text: (fronte) ou pelo
        - strong: focinho
      - listitem:
        - text: Marca do
        - button "Isilo-Ori"
        - text: ": aparece na"
        - strong: testa e nas bordas dos olhos
        - text: ", não nas palmas (mecânica completa na"
        - link "Regra 10, Parte 06":
          - /url: /biblia/parte-06
        - text: )
      - listitem:
        - text: Gesto padrão de contato com
        - button "Ariku"
        - text: ": \"encostou a testa no tronco\""
      - listitem: Toda menção a "palma" ou "mão" em versões anteriores do documento é inconsistência corrigida nesta versão
    - heading "Azuri" [level=2]
    - paragraph:
      - strong: "Classificação:"
      - text: Criatura de limiar. Tradutora. Não-material no sentido Onkweri.
    - paragraph:
      - strong: "Morfologia:"
    - list:
      - listitem: Cervídeo longo e leve
      - listitem: Chifres geométricos, muito ramificados, bifurcam como galhos secos
      - listitem:
        - text: Patas finas que não deixam rastro no
        - button "Bomi Veh"
      - listitem: Sem peso visual, proporções que sugerem ausência de gravidade
    - paragraph:
      - strong: "Paleta:"
    - list:
      - listitem: "Base: branco-creme, amarelo-quente suave"
      - listitem: "Halo: translúcido ao redor do corpo inteiro, presença, não claridade"
      - listitem: A luz deles não ilumina o ambiente, altera a frequência do ar ao redor
    - paragraph:
      - strong: "Movimento:"
      - text: flutuante. Não porque levitam, porque não pressionam. O Bomi Veh não registra o peso deles.
    - paragraph:
      - strong: "Luz:"
      - text: constante, não emocional. Os Azuris não têm "interior" que produz emoção, têm função. A
      - button "Luz Limiar"
      - text: que emitem é um terceiro tipo, não
      - button "Oru"
      - text: ", não"
      - button "Temu"
      - text: .
    - paragraph:
      - strong: "Física do toque (resumo visual):"
    - list:
      - listitem: Toque não-intencional com Onkweri → dissolução. É física, não lei.
      - listitem: "Toque de eleição (Isilo-Ori): marca impressa na testa e nas bordas dos olhos."
    - paragraph:
      - text: "→ Mecânica completa do toque de eleição e do Isilo-Ori:"
      - link "Regra 10, Parte 06":
        - /url: /biblia/parte-06
      - text: "→ Reprodução e surgimento de Azuri (limiar sem tradutor):"
      - link "Parte 03, Reprodução por espécie":
        - /url: /biblia/parte-03
    - heading "Onkweri" [level=2]
    - paragraph:
      - strong: "Classificação:"
      - text: Corporificação viva da memória da terra. Bomi Veh solidificado com intenção de forma.
    - paragraph:
      - strong: "Morfologia:"
    - list:
      - listitem: Quadrúpede mais robusto e baixo que o Azuri
      - listitem: Corpo denso, pernas curtas e espessas
      - listitem: Chifres menores, curvados, parecem raízes mineralizadas (não galhos)
      - listitem: Textura de terra estratificada visível na pele, camadas como sedimento geológico
    - paragraph:
      - strong: "Paleta:"
    - list:
      - listitem: Marrom-carvão como base
      - listitem: Lilás-escuro nas bordas e extremidades
      - listitem: Vermelho-terra nos flancos de Onkweri mais velhos
      - listitem: Sem luz própria, absorvem e retêm
    - paragraph:
      - strong: "Movimento:"
      - text: pesado, deliberado. Os pés deixam marca no Bomi Veh. Onkweri mais velhos deixam impressões mais fundas, peso literal aumenta com camadas de memória.
    - paragraph:
      - strong: "Física da memória (resumo visual):"
    - list:
      - listitem: Memória não é algo que possuem, é aquilo do que são feitos
      - listitem: Onkweri que esquece algo perde densidade na região corporal onde a memória habitava
      - listitem: "Onkweri muito velho: peso e estratificação na pele visíveis"
    - paragraph:
      - text: "→ Surgimento de Onkweri a partir de Bomi Veh, ciclo memória-energia e caso híbrido:"
      - link "Parte 03, Ecossistema":
        - /url: /biblia/parte-03
    - heading "Ariku" [level=2]
    - paragraph:
      - strong: "Classificação:"
      - text: Arquivo vivo. Categoria de ser completamente distinta. Anterior ao acordo fundador.
    - paragraph:
      - strong: "Morfologia:"
    - list:
      - listitem: Colunas vegetais verticais
      - listitem: "Troncos: carvão escuro, quase roxo"
      - listitem: "Interior: vermelho-sangue visível quando a casca racha, fonte da luz interna redistribuída pelo dossel"
      - listitem: "Galhos: retorcidos, geométricos, endurecidos com a idade"
      - listitem:
        - text: "Raízes: visíveis na superfície do solo, largas, com veios de"
        - button "Ubomi-chi"
        - text: (bioluminescência lilás nas rachaduras)
    - paragraph:
      - strong: "Paleta:"
      - text: carvão quase-preto, vermelho-escuro, verde-musgo nas raízes.
    - paragraph:
      - strong: "Linguagem:"
      - text: "transmitem pressão, peso que aumenta no ar conforme a informação que carregam. Não falam. Não se movem. Cada Ariku é um arquivo: os Ubomi-chi em suas raízes registram tudo."
    - paragraph:
      - strong: "Para ilustrações:"
      - text: As Ariku não são ilustradas como personagens, são ilustradas como
      - emphasis: lugares habitados
      - text: . Entrar no raio de uma Ariku velha é entrar num arquivo físico.
    - paragraph:
      - emphasis: "Características de design:"
    - list:
      - listitem: "Casca: textura de camadas verticais, como madeira petrificada"
      - listitem: "Rachaduras: revelam vermelho-sangue interno, estas rachaduras são mais densas nas Ariku mais velhas"
      - listitem: "Galhos superiores: retorcidos em ângulos geométricos, sem organicidade"
      - listitem: "Base: raízes emergindo como estrutura arquitetônica, não apenas como ancoragem"
    - paragraph:
      - text: → Germinação a partir de sementes dispersadas pelos
      - button "Nkosi-ha"
      - text: ", sustento por Oru/Temu, morte:"
      - link "Parte 03, Ecossistema":
        - /url: /biblia/parte-03
      - text: →
      - button "Orike"
      - text: "como personagem específica (a Ariku mais antiga) e base arquitetônica associada:"
      - link "Parte 05, Personagens":
        - /url: /biblia/parte-05
      - text: ·
      - link "Parte 02, Geografia":
        - /url: /biblia/parte-02
    - heading "Ubomi-chi" [level=2]
    - paragraph:
      - strong: "Classificação:"
      - text: Rede nervosa da floresta. Organismo fúngico com memória distribuída.
    - paragraph:
      - strong: "Morfologia:"
      - text: invisíveis à visão direta. Documentados em corte transversal de raízes.
    - paragraph:
      - strong: "Paleta:"
      - text: lilás-brilhante pulsante em bioluminescência, fundo escuro das raízes.
    - paragraph:
      - strong: "Para ilustrações:"
      - text: representados como redes de luz tênue nas raízes, filamentos lilás em fundo carvão. Em paredes de
      - button "Jobi-Ariku"
      - text: ": lilás pulsante nas rachaduras."
    - paragraph:
      - emphasis: "Sinal visual de saúde:"
      - text: frequência de bioluminescência variável (pulsação irregular, responsiva)
      - emphasis: "Sinal visual de estresse:"
      - text: frequência uniforme (pulsação regular, mecânica)
      - emphasis: "Morte (aparência):"
      - text: apagamento total dos filamentos lilás.
    - paragraph:
      - text: → Mecânica de extração (
      - button "Nguvu-Chi"
      - text: vs.
      - button "Mwanga-ji"
      - text: "), morte de colônia e Bomi Veh preto:"
      - link "Parte 03, Ecossistema":
        - /url: /biblia/parte-03
    - heading "Nkosi-ha" [level=2]
    - paragraph:
      - strong: "Classificação:"
      - text: Criaturas de transição. Marcadores de limiar biológico.
    - paragraph:
      - strong: "Morfologia:"
    - list:
      - listitem: Grandes aves sem penas
      - listitem: Ossos translúcidos, a luz de Korú passa por eles como por vidro fosco
      - listitem: Silhueta limpa, minimalista
      - listitem: "Sem penas: a estrutura óssea é a forma visível"
    - paragraph:
      - strong: "Paleta:"
      - text: branco-opaco, cinza-azulado, halo suave em voo.
    - paragraph:
      - strong: "Movimento:"
      - text: absolutamente silencioso. Nem o ar ao redor parece deslocar.
    - paragraph:
      - strong: "Para ilustrações:"
    - list:
      - listitem:
        - text: "Em voo: a translucidez dos ossos cria efeito de janelas móveis, o teto do"
        - button "Akwu"
        - text: visível
        - emphasis: através
        - text: delas
      - listitem: "Pousadas: limpas, minimalistas, como esculturas"
      - listitem: "Presença: nunca em grupos grandes, geralmente 1 a 3"
    - paragraph:
      - strong: "Características únicas:"
    - list:
      - listitem:
        - text: Não entram em
        - button "Jobi-Koro"
        - text: . Param sempre na entrada, instinto, não escolha consciente.
      - listitem: Presença = transição iminente (não necessariamente morte, qualquer mudança de estado)
    - paragraph:
      - text: → Reprodução (nidificação no Asa
      - button "Nkosi"
      - text: "), sustento e destino do corpo após morte:"
      - link "Parte 03, Ecossistema":
        - /url: /biblia/parte-03
    - region "Fim desta parte.":
      - paragraph: Fim desta parte.
      - 'link "Próximo: Personagens · Quem Habita"':
        - /url: /biblia/parte-05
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