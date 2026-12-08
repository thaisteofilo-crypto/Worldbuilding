# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\mundo\mundo.spec.ts >> MUN-03 · bíblia no esqueleto de leitura >> tabelas rotuladas e página sem rolagem lateral: parte-08
- Location: tests\e2e\mundo\mundo.spec.ts:86:9

# Error details

```
Error: expect(locator).toHaveAttribute(expected) failed

Locator: locator('section[aria-label="Fim do texto"] a').first()
Expected: "/biblia/glossario-de-koru"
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
    - heading "Linha do Tempo · As Seis Eras" [level=1]
    - group "Controles da leitura":
      - button "Ouvir Linha do Tempo · As Seis Eras"
      - status
      - button "Tamanho da letra e outras ações"
      - button "Sumário"
    - 'heading "Era I Akwu primeiro: o mundo fecha" [level=2]'
    - paragraph:
      - strong: "O que acontece:"
      - text: O
      - button "Akwu"
      - text: se forma. Câmara no tecido do espaço que começa a gerar
      - button "Ngurui"
      - text: . O teto interno emite primeira luz, branca, sem temperatura, sem estado afetivo. A primeira vez que a luz afetiva aparece (
      - button "Oru"
      - text: ) é quando o primeiro
      - button "Bomi Veh"
      - text: "se forma: uma mancha lilás no centro de"
      - button "Ikwe"
      - text: . O teto responde ao chão. O ciclo começa.
    - paragraph:
      - strong: "O que esta Era revela:"
      - text: o mundo começa neutro. A afetividade, a capacidade de ter estados que mudam, veio com a primeira memória.
    - paragraph:
      - emphasis:
        - text: "Ver:"
        - link "Parte 01, Akwu/Ngurui/luz":
          - /url: /biblia/parte-01
        - text: ·
        - link "Parte 02, Ikwe":
          - /url: /biblia/parte-02
        - text: ·
        - link "Parte 03, Bomi Veh":
          - /url: /biblia/parte-03
        - text: .
    - 'heading "Era II Origem: as primeiras criaturas" [level=2]'
    - paragraph:
      - strong: "O que acontece:"
      - text: O Bomi Veh acumula o suficiente para "intenção de forma". Primeiros
      - button "Onkweri"
      - text: surgem. Com eles, a primeira morte e a primeira memória que precisa de tradução. O limiar gera o primeiro
      - button "Azuri"
      - text: ". O acordo fundador é estabelecido: os Azuri traduzem. Os Onkweri escutam. As"
      - button "Ariku"
      - text: ", que existiam desde a Era I sem consciência relacional, começam a registrar."
    - paragraph:
      - strong: "O que esta Era revela:"
      - text: o acordo não foi negociado, foi reconhecido. As criaturas encontraram o que o mundo precisava delas e nomearam isso acordo.
    - paragraph:
      - emphasis:
        - text: "Ver:"
        - link "Parte 04, Azuri/Onkweri/Ariku":
          - /url: /biblia/parte-04
        - text: ·
        - link "Parte 03, ciclo memória-energia":
          - /url: /biblia/parte-03
        - text: ·
        - link "Parte 06, Regras 01 e 10":
          - /url: /biblia/parte-06
        - text: .
    - 'heading "Era III Florescimento: construção de Orunjó" [level=2]'
    - paragraph:
      - strong: "O que acontece:"
      - button "Orunjó"
      - text: cresce, acordada bloco a bloco.
      - button "Ima-ri"
      - text: se multiplicam.
      - button "Njia-Kwe"
      - text: surgem conforme intenções de viagem acumulam frequência suficiente para encurtar rotas. O
      - button "Nyame-jo"
      - text: existe desde aqui. Período de maior produção cultural.
    - paragraph:
      - strong: "O que esta Era revela:"
      - text: criação não exige ausência de tensão. Exige acordo sobre como tensão é processada.
    - paragraph:
      - emphasis:
        - text: "Ver:"
        - link "Parte 02, Orunjó/Ima-ri/Njia-Kwe":
          - /url: /biblia/parte-02
        - text: ·
        - link "Parte 07, Nyame-jo":
          - /url: /biblia/parte-07
        - text: .
    - 'heading "Era IV O grande silêncio: ruptura do acordo" [level=2]'
    - paragraph:
      - strong: "O que acontece:"
      - text: Um grupo de Onkweri tenta forçar comunicação direta com ancestrais sem intermediação Azuri. O Bomi Veh de regiões inteiras fica cinza-permanente. Os Azuri se retiram. O limiar se fecha. O teto do Akwu permanece em
      - button "Temu"
      - text: por período incalculável, não voltou ao Oru enquanto o acordo permaneceu violado.
    - paragraph:
      - strong: "O que esta Era revela:"
      - text: tentativa de acesso sem mediação destrói exatamente o que se tenta acessar. Os ancestrais que queriam ouvir sem filtro ficaram presos no cinza, sem destinatário.
    - paragraph:
      - emphasis:
        - text: "Ver:"
        - link "Parte 02, Jobi-Koro":
          - /url: /biblia/parte-02
        - text: ·
        - link "Parte 03, Bomi Veh cinza permanente":
          - /url: /biblia/parte-03
        - text: ·
        - link "Parte 06, Regra 06":
          - /url: /biblia/parte-06
        - text: .
    - 'heading "Era V Retorno: o mundo processando a própria ruptura" [level=2]'
    - paragraph:
      - strong: "O que acontece:"
      - text: Os Azuri retornaram em menor número.
      - button "Jobi-Koro"
      - text: existem como memórias em pé. O
      - button "Oa-Chi"
      - text: governa com memória viva de que acordos existem porque as alternativas foram testadas.
    - paragraph:
      - text: Nesta Era,
      - button "Temiku"
      - text: existe. A única criatura de Korú que é simultaneamente a prova de que o acordo tem buracos e a prova de que os buracos não destroem o acordo, apenas o complicam.
    - paragraph:
      - strong: "Eventos documentados da Era V (em ordem cronológica interna):"
    - list:
      - listitem:
        - strong: Emergência de Temiku.
        - text: Bomi Veh no
        - button "Rimba Ngozi"
        - text: satura simultaneamente por dissolução de
        - button "Amara"
        - text: +
        - button "Luz Limiar"
        - text: de
        - button "Oruku"
        - text: . Coagulação resulta em ser híbrido. Único caso.
        - emphasis:
          - text: Ver
          - link "Parte 05, Temiku":
            - /url: /biblia/parte-05
          - text: .
      - listitem:
        - strong: Evento Kemi, Jobi-Koro durante Asa Temu.
        - text: Entrada sem mediação. Sobrescrição de memória constitutiva. Base do caso de estudo da Regra 06.
        - emphasis:
          - text: Ver
          - link "Parte 06, Regra 06":
            - /url: /biblia/parte-06
          - text: .
      - listitem:
        - strong: Restauração do Bomi Veh por Temiku (evento de fechamento da Era V).
        - text: Temiku paga com memória afetiva para reparar o ciclo. A reverberação cosmológica do ato é registrada no teto do Akwu.
        - emphasis:
          - text: Ver
          - link "Parte 05, Temiku":
            - /url: /biblia/parte-05
          - text: .
      - listitem:
        - strong: Ruptura no teto do Akwu, fim da Era V.
        - text: "Em resposta ao pagamento afetivo de Temiku, o teto reconhece algo novo e se fratura num ponto específico sobre o Rimba Ngozi. Fratura mínima, não catastrófica: costura solta no tecido do Akwu. Evento de transição entre Eras."
        - emphasis: Ver abaixo, Era VI.
    - paragraph:
      - strong: "O que esta Era revela:"
      - text: o mundo atual de Korú é um mundo que sobreviveu à sua própria ruptura. Não está curado, está processando. Como o Bomi Veh depois de uma morte. A Era V termina no exato instante em que o sistema reconhece que se tornou permeável.
    - paragraph:
      - emphasis:
        - text: "Ver:"
        - link "Parte 05, Temiku/Amara/Oruku e demais personagens":
          - /url: /biblia/parte-05
        - text: ·
        - link "Parte 07, Oa-Chi":
          - /url: /biblia/parte-07
        - text: ·
        - link "Parte 02, Jobi-Koro":
          - /url: /biblia/parte-02
        - text: .
    - 'heading "Era VI A costura: o mundo recebe o que não tem protocolo para ler" [level=2]'
    - paragraph:
      - strong: "Nome da era:"
      - emphasis: A Costura
      - text: (referência à fratura residual no teto do Akwu, descrita pelas Ariku mais velhas como "ponto onde o tecido não fecha de volta no mesmo ritmo"). Em uso cotidiano nos
      - button "Chi-Oa"
      - text: ", também chamada"
      - emphasis: Era do Que Chega
      - text: .
    - paragraph:
      - strong: "Evento de ruptura (marco inicial):"
    - list:
      - listitem:
        - strong: "Quando:"
        - text: no encerramento da Era V, simultâneo à restauração do Bomi Veh por Temiku.
      - listitem:
        - strong: "Onde:"
        - text: ponto específico sobre o Rimba Ngozi, acima do
        - button "Círculo Azul-Frio"
        - text: e nas proximidades de
        - button "Orike"
        - text: .
      - listitem:
        - strong: "Causa cosmológica:"
        - text: a escolha de Temiku de pagar com memória afetiva para reparar o ciclo gera reverberação de frequência sem precedente no sistema. O teto do Akwu reconhece algo novo (custo afetivo como moeda de reparo) e responde com fratura mínima, costura solta em vez de selamento pleno.
      - listitem:
        - strong: "Natureza da fratura:"
        - text: pontual, não catastrófica. Não há colapso de luz, não há vazamento de Oru ou Temu. O teto continua a operar. O que mudou é que a barreira do Akwu deixou de ser absoluta num único ponto.
    - paragraph:
      - strong: "Características da era:"
    - list:
      - listitem:
        - text: Pela fratura, matéria externa ao Akwu pode entrar. Criaturas "de fora" começam a atravessar.
        - strong:
          - button "Kairo"
          - text: é a primeira documentada.
        - text: Outras podem vir.
      - listitem: O sistema de Korú não tem protocolo para ler o que entra pela costura. Bomi Veh não registra rastros dessas criaturas, Ariku não arquivam, Azuri não conseguem traduzi-las. O acordo fundador não prevê entrada externa.
      - listitem: O mundo continua operando como antes para todas as espécies originais do Akwu. O que muda é a presença de instâncias não-leitas convivendo com o ciclo.
      - listitem:
        - text: A Era VI não é ruptura do acordo (como foi a Era IV). É
        - strong: expansão do que o acordo não cobre.
    - paragraph:
      - strong: "Status atual:"
      - text: início. A era está se desenrolando. O número de criaturas externas é pequeno e a frequência de entrada pela costura é desconhecida (o sistema não a mede, porque não lê a frequência do que atravessa).
    - paragraph:
      - strong: "O que esta Era revela:"
      - text: Korú era câmara fechada autossustentada. Deixou de ser. O mundo agora inclui presenças para as quais não tem vocabulário, e a tarefa em aberto é descobrir o que fazer com o que não tem categoria.
    - paragraph:
      - emphasis:
        - text: "Ver:"
        - link "Parte 05, Kairo":
          - /url: /biblia/parte-05
        - text: ·
        - link "Parte 03, Bomi Veh, 6º estado":
          - /url: /biblia/parte-03
        - text: ·
        - link "Parte 01, Akwu":
          - /url: /biblia/parte-01
        - text: .
    - region "Fim desta parte.":
      - paragraph: Fim desta parte.
      - 'link "Próximo: Glossário de Korú"':
        - /url: /biblia/glossario-de-koru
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