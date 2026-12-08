# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\mundo\mundo.spec.ts >> MUN-03 · /mundo >> tarefa 10: ficha a partir de /mundo em 1 toque
- Location: tests\e2e\mundo\mundo.spec.ts:72:7

# Error details

```
Test timeout of 60000ms exceeded.
```

```
Error: expect(page).toHaveURL(expected) failed

Expected pattern: /\/personagens\/amara$/
Received string:  "http://localhost:3210/mundo"
Timeout: 10000ms

Call log:
  - Expect "toHaveURL" with timeout 10000ms
    20 × locator resolved to <html lang="pt-BR" class="intertight_29717d65-module__oRDg6W__variable hanken_5230375e-module__Wz1TfG__variable leitura-module__YvI6LW__cromo controles-leitura-module__ErRbBq__semPainel">…</html>
       - unexpected value "http://localhost:3210/mundo"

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
    - paragraph: O mundo de Korú
    - heading "Bíblia do Mundo" [level=1]
    - paragraph: "Como Korú funciona: a luz, a memória, os lugares, quem habita o Akwu e os acordos com o mundo."
    - region "Partes da Bíblia":
      - heading "Partes da Bíblia" [level=2]
      - text: Buscar no Mundo
      - combobox "Buscar no Mundo"
      - status
      - list:
        - listitem:
          - link "Manifesto Comece aqui":
            - /url: /biblia/manifesto
            - heading "Manifesto" [level=3]
            - paragraph: Comece aqui
        - listitem:
          - link "Introdução · A Língua de Korú Parte 00":
            - /url: /biblia/parte-00
            - heading "Introdução · A Língua de Korú" [level=3]
            - paragraph: Parte 00
        - listitem:
          - link "Física · A Natureza do Akwu Parte 01":
            - /url: /biblia/parte-01
            - heading "Física · A Natureza do Akwu" [level=3]
            - paragraph: Parte 01
        - listitem:
          - link "Geografia · Ikwe e seus Lugares Parte 02":
            - /url: /biblia/parte-02
            - heading "Geografia · Ikwe e seus Lugares" [level=3]
            - paragraph: Parte 02
        - listitem:
          - link "Ecossistema · O Ciclo da Memória Parte 03":
            - /url: /biblia/parte-03
            - heading "Ecossistema · O Ciclo da Memória" [level=3]
            - paragraph: Parte 03
        - listitem:
          - link "Criaturas · Os Seres de Korú Parte 04":
            - /url: /biblia/parte-04
            - heading "Criaturas · Os Seres de Korú" [level=3]
            - paragraph: Parte 04
        - listitem:
          - link "Personagens · Quem Habita Parte 05":
            - /url: /biblia/parte-05
            - heading "Personagens · Quem Habita" [level=3]
            - paragraph: Parte 05
        - listitem:
          - link "Regras · Os Acordos Parte 06":
            - /url: /biblia/parte-06
            - heading "Regras · Os Acordos" [level=3]
            - paragraph: Parte 06
        - listitem:
          - link "Cultura · Como se Vive Parte 07":
            - /url: /biblia/parte-07
            - heading "Cultura · Como se Vive" [level=3]
            - paragraph: Parte 07
        - listitem:
          - link "Linha do Tempo · As Seis Eras Parte 08":
            - /url: /biblia/parte-08
            - heading "Linha do Tempo · As Seis Eras" [level=3]
            - paragraph: Parte 08
        - listitem:
          - link "Glossário de Korú Glossário":
            - /url: /biblia/glossario-de-koru
            - heading "Glossário de Korú" [level=3]
            - paragraph: Glossário
        - listitem:
          - link "Glossário de Lugares Glossário":
            - /url: /biblia/glossario-de-lugares
            - heading "Glossário de Lugares" [level=3]
            - paragraph: Glossário
    - region "Personagens":
      - heading "Personagens" [level=2]
      - list:
        - listitem:
          - link "Temiku Contos de origem":
            - /url: /personagens/temiku
            - heading "Temiku" [level=3]
            - paragraph: Contos de origem
        - listitem:
          - link "Amara Contos de origem":
            - /url: /personagens/amara
            - heading "Amara" [level=3]
            - paragraph: Contos de origem
        - listitem:
          - link "Oruku Contos de origem":
            - /url: /personagens/oruku
            - heading "Oruku" [level=3]
            - paragraph: Contos de origem
        - listitem:
          - link "Kemdi Contos de contexto":
            - /url: /personagens/kemdi
            - heading "Kemdi" [level=3]
            - paragraph: Contos de contexto
        - listitem:
          - link "Beku Contos de contexto":
            - /url: /personagens/beku
            - heading "Beku" [level=3]
            - paragraph: Contos de contexto
        - listitem:
          - link "Obaru Contos de contexto":
            - /url: /personagens/obaru
            - heading "Obaru" [level=3]
            - paragraph: Contos de contexto
        - listitem:
          - link "Orike Conto especial":
            - /url: /personagens/orike
            - heading "Orike" [level=3]
            - paragraph: Conto especial
        - listitem:
          - link "Kairo Contos de origem":
            - /url: /personagens/kairo
            - heading "Kairo" [level=3]
            - paragraph: Contos de origem
        - listitem:
          - link "Temi Contos de contexto":
            - /url: /personagens/temi
            - heading "Temi" [level=3]
            - paragraph: Contos de contexto
    - region "Livro":
      - heading "Livro" [level=2]
      - list:
        - listitem:
          - link "O que ela é Capítulo 01":
            - /url: /livro/01
            - heading "O que ela é" [level=3]
            - paragraph: Capítulo 01
        - listitem:
          - link "Manhãs Capítulo 02":
            - /url: /livro/02
            - heading "Manhãs" [level=3]
            - paragraph: Capítulo 02
        - listitem:
          - link "A cidade Capítulo 03":
            - /url: /livro/03
            - heading "A cidade" [level=3]
            - paragraph: Capítulo 03
        - listitem:
          - link "A mentira silenciosa Capítulo 04":
            - /url: /livro/04
            - heading "A mentira silenciosa" [level=3]
            - paragraph: Capítulo 04
        - listitem:
          - link "Entre o lilás e o cinza Capítulo 05":
            - /url: /livro/05
            - heading "Entre o lilás e o cinza" [level=3]
            - paragraph: Capítulo 05
        - listitem:
          - link "O que a floresta guarda Capítulo 06":
            - /url: /livro/06
            - heading "O que a floresta guarda" [level=3]
            - paragraph: Capítulo 06
        - listitem:
          - link "O projeto do fim do luto Capítulo 07":
            - /url: /livro/07
            - heading "O projeto do fim do luto" [level=3]
            - paragraph: Capítulo 07
        - listitem:
          - link "A chuva Capítulo 08":
            - /url: /livro/08
            - heading "A chuva" [level=3]
            - paragraph: Capítulo 08
        - listitem:
          - link "O limiar como morada Capítulo 09":
            - /url: /livro/09
            - heading "O limiar como morada" [level=3]
            - paragraph: Capítulo 09
        - listitem:
          - link "A noite antes Capítulo 10":
            - /url: /livro/10
            - heading "A noite antes" [level=3]
            - paragraph: Capítulo 10
        - listitem:
          - link "O que ela paga Capítulo 11":
            - /url: /livro/11
            - heading "O que ela paga" [level=3]
            - paragraph: Capítulo 11
        - listitem:
          - link "O retorno Capítulo 12":
            - /url: /livro/12
            - heading "O retorno" [level=3]
            - paragraph: Capítulo 12
        - listitem:
          - link "Epílogo Fim do livro":
            - /url: /livro/epilogo
            - heading "Epílogo" [level=3]
            - paragraph: Fim do livro
    - group "Controles da leitura":
      - button "Tamanho da letra e outras ações"
      - button "Sumário"
    - region "As 13 regras":
      - heading "As 13 regras" [level=2]
      - paragraph: Em Korú, as regras não são proibições, são acordos com o mundo. Quebrar um acordo resulta em resposta do ambiente, não em punição por autoridade.
      - list:
        - listitem:
          - heading "Regra 1, Declare sua intenção antes de agir" [level=3]
          - group: Fundamento e consequência
        - listitem:
          - heading "Regra 2, Não interrompa uma Ariku em crescimento" [level=3]
          - group: Fundamento e consequência
        - listitem:
          - heading "Regra 3, O Bomi Veh não pode ser adulterado artificialmente" [level=3]
          - group: Fundamento e consequência
        - listitem:
          - heading "Regra 4, Acordos com criaturas são irrevogáveis pela parte que os iniciou" [level=3]
          - group: Fundamento e consequência
        - listitem:
          - heading "Regra 5, A morte de um Ubomi-chi requer testemunhas da comunidade ao redor" [level=3]
          - group: Fundamento e consequência
        - listitem:
          - heading "Regra 6, Ninguém entra em Jobi-Koro sem um Isilo-Ori" [level=3]
          - paragraph: Durante o Asa Temu, ninguém entra, Isilo-Ori incluídos, exceto em missão declarada ao Oa-Chi.
          - group: Fundamento e consequência
        - listitem:
          - heading "Regra 7, Silêncio coletivo nos três primeiros dias do Asa Temu" [level=3]
          - group: Fundamento e consequência
        - listitem:
          - heading "Regra 8, Um Azuri não pode permanecer em contato físico com um Onkweri por mais de três respirações sem intenção declarada de eleição" [level=3]
          - group: Fundamento e consequência
        - listitem:
          - heading "Regra 9, Onkweri não invocam ancestrais diretamente" [level=3]
          - paragraph: Recebem o que os Azuri traduzem, nunca o original.
          - group: Fundamento e consequência
        - listitem:
          - heading "Regra 10, O toque de eleição exige declaração mútua" [level=3]
          - paragraph: Sem as duas declarações, o toque dissolve em vez de eleger.
          - group: Fundamento e consequência
        - listitem:
          - heading "Regra 11, Um Isilo-Ori eleito não pode ser \"deseleito\"" [level=3]
          - paragraph: A transformação é irreversível.
          - group: Fundamento e consequência
        - listitem:
          - heading "Regra 12, Um Azuri que cessa de traduzir é considerado morto pelo acordo fundador" [level=3]
          - group: Cobertura, fundamento e consequência
        - listitem:
          - heading "Regra 13, A frequência de um Azuri em estado de exílio não pode ser invocada nem mapeada" [level=3]
          - paragraph: Ela existe fora do ciclo.
          - group: Cobertura, fundamento e consequência
    - region "Agora, a Bíblia, parte a parte.":
      - paragraph: Agora, a Bíblia, parte a parte.
      - 'link "Próximo: Manifesto"':
        - /url: /biblia/manifesto
      - link "Voltar ao início":
        - /url: /
- contentinfo:
  - paragraph: Korú
  - paragraph: Um mundo cuja física é baseada em memória.
- alert
- region "Avisos alt+T"
```

# Test source

```ts
  1   | import { expect, test, type Page } from "@playwright/test"
  2   | 
  3   | import { countTaps } from "../_helpers/count-taps"
  4   | import { excessoHorizontal } from "../_helpers/measure"
  5   | import { esperarSemViolacoes } from "../_helpers/axe"
  6   | import { ehMobile } from "../_helpers/viewports"
  7   | 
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
> 78  |       await expect(page).toHaveURL(new RegExp(`/personagens/${slug}$`))
      |                          ^ Error: expect(page).toHaveURL(expected) failed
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
  108 |       await expect(proximo).toHaveAttribute("href", i === PARTES.length - 1 ? "/mundo" : `/biblia/${PARTES[i + 1]}`)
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
```