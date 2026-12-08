# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\mundo\mundo.spec.ts >> MUN-03 · bíblia no esqueleto de leitura >> tabelas rotuladas e página sem rolagem lateral: parte-06
- Location: tests\e2e\mundo\mundo.spec.ts:86:9

# Error details

```
Error: expect(locator).toHaveAttribute(expected) failed

Locator: locator('section[aria-label="Fim do texto"] a').first()
Expected: "/biblia/parte-07"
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
    - heading "Regras · Os 13 Acordos" [level=1]
    - group "Controles da leitura":
      - button "Ouvir Regras · Os 13 Acordos"
      - status
      - button "Tamanho da letra e outras ações"
      - button "Sumário"
    - paragraph:
      - emphasis: Em Korú, as regras não são proibições, são acordos com o mundo. Quebrar um acordo resulta em resposta do ambiente, não em punição por autoridade.
    - heading "Regra 01 Declare sua intenção antes de agir." [level=2]
    - paragraph:
      - strong: "Fundamento:"
      - text: o mundo lê intenção como frequência. Agir sem declarar é emitir frequência sem linguagem, o ambiente responde ao que registra, não ao que se pretendia.
    - paragraph:
      - strong: "Consequência de quebrar:"
      - text: o ambiente responde à frequência registrada (não à intenção não-declarada). Resultado pode ser indesejado sem punição, apenas física. Um
      - button "Onkweri"
      - text: que age sem declaração em terra de
      - button "Bomi Veh"
      - text: rico pode estimular resposta que não esperava.
    - heading "Regra 02 Não interrompa uma Ariku em crescimento." [level=2]
    - paragraph:
      - strong: "Fundamento:"
      - button "Ariku"
      - text: jovem (menos de 50 ciclos) ainda está estabelecendo canais de
      - button "Ubomi-chi"
      - text: . Interrupção (física, sonora, de frequência) desvia o crescimento de formas irreversíveis.
    - paragraph:
      - strong: "Consequência:"
      - text: a Ariku cresce em direção contrária à origem da interrupção, desviando da rota de memória que seguia.
    - heading "Regra 03 O Bomi Veh não pode ser adulterado artificialmente." [level=2]
    - paragraph:
      - strong: "Fundamento:"
      - text: o Bomi Veh é o sistema digestivo do mundo. Frequências artificiais contaminam a memória que entra depois.
    - paragraph:
      - strong: "Consequência:"
      - text: Bomi Veh adulterado fica cinza-permanente no ponto afetado. Sem recuperação.
    - heading "Regra 04 Acordos com criaturas são irrevogáveis pela parte que os iniciou." [level=2]
    - paragraph:
      - strong: "Fundamento:"
      - text: "no"
      - button "Zoeji"
      - text: ", acordos têm peso físico, registrados no Bomi Veh ao redor de onde foram feitos."
    - paragraph:
      - strong: "Consequência:"
      - text: tentar desfazer um acordo como parte iniciadora cria frequência incoerente no local. O Bomi Veh ao redor recusa-se a processar novas memórias da criatura até que o acordo seja honrado ou até que ela morra.
    - heading "Regra 05 A morte de um Ubomi-chi requer testemunhas da comunidade ao redor." [level=2]
    - paragraph:
      - strong: "Fundamento:"
      - text: a morte de uma colônia representa perda de registro coletivo. A testemunha não é ritual, é função. Quem testemunha carrega a frequência do que foi perdido.
    - paragraph:
      - strong: "Consequência:"
      - text: morte sem testemunhas cria lacuna no arquivo das Ariku próximas, buraco de memória que afeta toda a rede regional.
    - heading "Regra 06 Ninguém entra em Jobi-Koro sem um Isilo-Ori. Durante o Asa Temu, ninguém entra, Isilo-Ori incluídos, exceto em missão declarada ao Oa-Chi." [level=2]
    - paragraph:
      - strong: "Fundamento:"
      - text: as
      - button "Jobi-Koro"
      - text: têm limiar de transição permanente. Sem
      - button "Isilo-Ori"
      - text: como filtro, a memória coletiva das ruínas entra diretamente. Durante o Asa
      - button "Temu"
      - text: ", as ruínas ficam ainda mais \"porosas\", nem o Isilo-Ori é proteção suficiente sem declaração formal."
    - paragraph:
      - strong: "Consequência:"
      - text: "entrada sem mediação = recebimento direto da memória coletiva de gerações. Sobrescrição parcial ou total da memória constitutiva. Irreversível. (Ver: Kemi, Era V.)"
    - heading "Regra 07 Silêncio coletivo nos três primeiros dias do Asa Temu." [level=2]
    - paragraph:
      - strong: "Fundamento:"
      - text: função dupla, ritual e proteção física. Durante o Temu, os
      - button "Azuri"
      - text: aparecem em maior número e se concentram nos limiares (Jobi-Koro). Os Onkweri permanecem nos
      - button "Chi-Oa"
      - text: . O silêncio organiza o espaço de um período de risco físico real.
    - paragraph:
      - strong: "Consequência:"
      - text: Onkweri que circulam durante os três primeiros dias podem encontrar concentrações de Azuri nos limiares. Contato não-intencional dissolve. Apenas Isilo-Ori podem interagir com Azuri durante o Temu.
    - heading "Regra 08 Um Azuri não pode permanecer em contato físico com um Onkweri por mais de três respirações sem intenção declarada de eleição." [level=2]
    - paragraph:
      - strong: "Fundamento:"
      - text: a dissolução começa gradualmente. Três respirações é o limite de segurança antes que o processo se torne irreversível mesmo com intenção de parar.
    - paragraph:
      - strong: "Consequência:"
      - text: além de três respirações sem declaração, dissolução irreversível. A memória perdida não volta.
    - heading "Regra 09 Onkweri não invocam ancestrais diretamente. Recebem o que os Azuri traduzem, nunca o original." [level=2]
    - paragraph:
      - strong: "Fundamento:"
      - text: o "original" de um ancestral é frequência que o sistema nervoso de um Onkweri não está equipado para receber sem filtro. Era IV e as Jobi-Koro são o resultado de tentativa de acesso direto.
    - paragraph:
      - strong: "Consequência:"
      - text: invocação direta = sobrescrição parcial ou total. A quantidade de memória recebida sem tradução determina a extensão do dano.
    - heading "Regra 10 O toque de eleição exige declaração mútua. Sem as duas declarações, o toque dissolve em vez de eleger." [level=2]
    - paragraph:
      - strong: "Fundamento:"
      - text: a filtragem que torna o toque de eleição seguro requer que ambas as partes estejam em frequência consciente e declarada. O Onkweri declara abertura. O Azuri declara intenção. A declaração não é formalidade, é parte do mecanismo físico, cada voz ajusta a frequência do contato no momento em que as frontes se tocam.
    - paragraph:
      - strong: "Mecânica completa do toque de eleição (Isilo-Ori):"
    - list:
      - listitem:
        - strong: "Postura:"
        - text: fronte a fronte. A testa do Onkweri encosta a testa do Azuri. Único ponto de contato permitido. Não há uso de focinho, flanco ou pata.
      - listitem:
        - strong: "Duração:"
        - text: "exatamente três respirações compartilhadas. Menos: o mecanismo não completa. Mais: a dissolução padrão do contato Azuri/Onkweri começa a operar (ver Regra 08)."
      - listitem:
        - strong: "Duas declarações:"
        - text: durante as três respirações, ambas as declarações devem ser emitidas. O Onkweri declara abertura. O Azuri declara intenção. Ordem não importa, simultaneidade é permitida. O que importa é a coexistência das duas frequências no intervalo.
      - listitem:
        - strong: "Resultado físico:"
        - text: luz lilás-fria surge na testa do Onkweri e nas bordas dos olhos, em forma de arco frontal e delineado ocular. A cor é específica da eleição, não é
        - button "Luz Limiar"
        - text: nem Temu. É fenômeno próprio do toque.
      - listitem:
        - strong: "Natureza da mudança:"
        - text: constitutiva, não superficial. A estrutura de frequência do Onkweri é alterada na substância base. A marca não pode ser apagada, lavada nem encoberta. Permanece mesmo após a morte ou cessação do Azuri que elegeu (ver Regra 11 para irreversibilidade).
    - paragraph:
      - strong: "Consequência de quebra:"
    - list:
      - listitem: "Toque com uma declaração apenas: dissolução parcial do Onkweri. Memória recente perdida. Sem marca."
      - listitem: "Toque sem nenhuma declaração: dissolução completa, idêntica ao contato descrito na Regra 08."
      - listitem: "Toque em postura diferente de fronte a fronte: não conta como eleição. A frequência não se ajusta e o contato responde como contato comum."
    - paragraph:
      - emphasis:
        - text: "Referência de instância: → Ver"
        - link "Parte 05, Kemdi":
          - /url: /biblia/parte-05
        - text: ". Marca visual como atributo morfológico: → Ver"
        - link "Parte 04, Onkweri":
          - /url: /biblia/parte-04
        - text: ". Cargo e função política de Isilo-Ori: → Ver"
        - link "Parte 07, Cultura":
          - /url: /biblia/parte-07
        - text: .
    - heading "Regra 11 Um Isilo-Ori eleito não pode ser \"deseleito\". A transformação é irreversível." [level=2]
    - paragraph:
      - strong: "Fundamento:"
      - text: a eleição altera a estrutura de frequência do Onkweri em nível constitutivo. Não é camada adicionada, é mudança na substância base.
    - paragraph:
      - strong: "Consequência:"
      - text: não há consequência de quebra, não pode ser quebrada. Esta regra é declaração de física, não de lei.
    - heading "Regra 12 Um Azuri que cessa de traduzir é considerado morto pelo acordo fundador." [level=2]
    - paragraph:
      - strong: "Cobertura:"
      - text: Azuri
      - strong: cessado
      - text: ", aquele que deixou de traduzir por escolha própria ou por fim natural da função, mas permanece coerente com o ciclo (dissolução padrão, memória devolvida ao Bomi Veh)."
    - paragraph:
      - strong: "Fundamento:"
      - text: o acordo fundador define os Azuri por função, não por existência biológica. Cessar de traduzir é equivalente, no sistema, a cessar de existir. A ausência de tradução é a morte registrada pelo mundo.
    - paragraph:
      - strong: "Consequência:"
      - text: a frequência do Azuri cessado é arquivada. Ubomi-chi de Ariku podem acessá-la como memória, nunca como presença. Não há frequência ativa a invocar.
    - paragraph:
      - emphasis: "Distinção crítica: Regra 12 trata de cessação dentro do ciclo. Azuri exilado, que permanece como frequência ativa fora do ciclo, é tratado na Regra 13."
    - heading "Regra 13 A frequência de um Azuri em estado de exílio não pode ser invocada nem mapeada. Ela existe fora do ciclo." [level=2]
    - paragraph:
      - strong: "Cobertura:"
      - text: Azuri
      - strong: exilado
      - text: ("passagem presa"), aquele expulso do limiar por ter escolhido um lado sem completar tradução nem ter memória solidificada. Continua existindo como anomalia no
      - button "Akwu"
      - text: ", mas sem endereço no sistema. Caso de estudo:"
      - button "Oruku"
      - text: .
    - paragraph:
      - strong: "Fundamento:"
      - text: o exilado não foi cessado nem arquivado. A frequência persiste viva, porém sem receptor. Invocar um exilado é pedir endereço a um sistema que rejeitou registrar aquele ponto.
    - paragraph:
      - strong: "Consequência:"
      - text: tentativas de localizar ou invocar um Azuri exilado criam frequência incoerente nas Ariku próximas. Os Ubomi-chi daquelas raízes ficam desorientados por dias. O sistema rejeita a entrada inválida. Ao contrário do cessado da Regra 12, o exilado não pode ser acessado nem como memória arquivada, porque nunca foi arquivado.
    - paragraph:
      - emphasis:
        - text: "Referência de instância: → Ver"
        - link "Parte 05, Oruku":
          - /url: /biblia/parte-05
        - text: .
    - region "Fim desta parte.":
      - paragraph: Fim desta parte.
      - 'link "Próximo: Cultura · Como se Vive"':
        - /url: /biblia/parte-07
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