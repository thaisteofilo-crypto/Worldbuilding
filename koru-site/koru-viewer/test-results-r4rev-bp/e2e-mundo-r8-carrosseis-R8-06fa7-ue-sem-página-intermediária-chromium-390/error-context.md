# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\mundo\r8-carrosseis.spec.ts >> R8 · carrosséis da /mundo >> PAR-02: capítulo 01 e um personagem a 1 toque, sem página intermediária
- Location: tests\e2e\mundo\r8-carrosseis.spec.ts:67:7

# Error details

```
Test timeout of 60000ms exceeded.
```

```
Error: expect(page).toHaveURL(expected) failed

Expected pattern: /\/livro\/01$/
Received string:  "http://localhost:3210/mundo"
Timeout: 30000ms

Call log:
  - Expect "toHaveURL" with timeout 30000ms
    52 × locator resolved to <html lang="pt-BR" class="intertight_29717d65-module__oRDg6W__variable hanken_5230375e-module__Wz1TfG__variable leitura-module__YvI6LW__cromo controles-leitura-module__ErRbBq__semPainel">…</html>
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
  5   | import { ehMobile } from "../_helpers/viewports"
  6   | 
  7   | /*
  8   |  * R8 · /mundo em carrosséis iguais aos da home (ux/CRITERIOS-MUNDO-R8.md):
  9   |  * Partes da Bíblia → Personagens → Livro, depois as 13 regras. Substitui os
  10  |  * testes de BibliaCards de r7-cards.spec.ts. Cobre M8-PAR-01, M8-PAR-02,
  11  |  * M8-CAR-01 e M8-A11Y-02 no que dá para medir por teste. Rodada 2: M8-ENT-01
  12  |  * (1 rótulo de entrada), M8-CAR-06 (setas por página, fim a ≤ 3 cliques),
  13  |  * M8-PAR-04 (0 áudio, 0 dígito no nome) e M8-BUS-01 (busca única e fluxo).
  14  |  */
  15  | 
  16  | const TRILHOS = { biblia: "#biblia", personagens: "#bloco-personagens", livro: "#bloco-livro" }
  17  | 
  18  | function trilho(page: Page, nome: keyof typeof TRILHOS) {
  19  |   return page.locator(TRILHOS[nome]).first().locator("ul").first()
  20  | }
  21  | 
  22  | async function hrefs(page: Page, nome: keyof typeof TRILHOS) {
  23  |   return page.locator(TRILHOS[nome]).locator("ul li a").evaluateAll((as) => as.map((a) => a.getAttribute("href") ?? ""))
  24  | }
  25  | 
  26  | test.describe("R8 · carrosséis da /mundo", () => {
  27  |   test("PAR-01: o 1º card da Bíblia é a 1ª parte, à vista sem rolar, a 1 toque", async ({ page }) => {
  28  |     await page.goto("/mundo")
  29  |     const primeiro = trilho(page, "biblia").locator("li a").first()
  30  |     await expect(primeiro).toHaveAttribute("href", "/biblia/manifesto")
  31  |     await expect(primeiro).toContainText(/Comece aqui/i)
  32  |     // Exatamente 1 rótulo de entrada na página.
  33  |     await expect(page.locator("main li p", { hasText: /^Comece aqui$/i })).toHaveCount(1)
  34  |     // M8-ENT-01: o rótulo acima do h1 não repete a entrada.
  35  |     await expect(page.getByText(/Comece por aqui/i)).toHaveCount(0)
  36  |     const alto = await page.evaluate(() => innerHeight)
  37  |     if (ehMobile(page)) {
  38  |       const img = await primeiro.locator(".aspect-square").boundingBox()
  39  |       expect(img!.y).toBeLessThanOrEqual(0.75 * alto)
  40  |     } else {
  41  |       const caixa = await primeiro.boundingBox()
  42  |       expect(caixa!.y + caixa!.height).toBeLessThanOrEqual(alto)
  43  |     }
  44  |     const { toques } = await countTaps(page, async (t) => {
  45  |       await t.tocar(primeiro)
  46  |     })
  47  |     // M8-BP-02: sob carga o `next dev` compila o destino na 1ª visita; a navegação tem folga.
  48  |     await expect(page).toHaveURL(/\/biblia\/manifesto$/, { timeout: 30_000 })
  49  |     expect(toques).toBe(1)
  50  |   })
  51  | 
  52  |   test("PAR-02: Livro começa no capítulo 01 e termina no epílogo; um card por obra", async ({ page }) => {
  53  |     // M8-BP-02: os 34 destinos são conferidos em paralelo (status 200), sem navegar card a card.
  54  |     test.setTimeout(120_000)
  55  |     await page.goto("/mundo")
  56  |     const livro = await hrefs(page, "livro")
  57  |     expect(livro[0]).toBe("/livro/01")
  58  |     expect(livro.at(-1)).toBe("/livro/epilogo")
  59  |     const todos = [...(await hrefs(page, "biblia")), ...(await hrefs(page, "personagens")), ...livro]
  60  |     expect(new Set(todos).size).toBe(todos.length)
  61  |     // Cada card leva direto ao destino final, respondendo 200.
  62  |     for (const href of todos) expect(href).toMatch(/^\/(biblia|personagens|livro)\/[\w-]+$/)
  63  |     const status = await Promise.all(todos.map(async (href) => [href, (await page.request.get(href, { maxRedirects: 0 })).status()] as const))
  64  |     for (const [href, s] of status) expect(s, href).toBe(200)
  65  |   })
  66  | 
  67  |   test("PAR-02: capítulo 01 e um personagem a 1 toque, sem página intermediária", async ({ page }) => {
  68  |     await page.goto("/mundo")
  69  |     const { toques } = await countTaps(page, async (t) => {
  70  |       await t.tocar(trilho(page, "livro").locator("li a").first())
  71  |     })
> 72  |     await expect(page).toHaveURL(/\/livro\/01$/, { timeout: 30_000 })
      |                        ^ Error: expect(page).toHaveURL(expected) failed
  73  |     expect(toques).toBe(1)
  74  | 
  75  |     await page.goto("/mundo", { waitUntil: "networkidle" })
  76  |     const p = trilho(page, "personagens").locator("li a").first()
  77  |     const destino = await p.getAttribute("href")
  78  |     await p.click()
  79  |     await expect(page).toHaveURL(new RegExp(`${destino}$`), { timeout: 30_000 })
  80  |   })
  81  | 
  82  |   test("CAR-06: cada clique na seta avança uma página; o fim de cada trilho a ≤ 3 cliques", async ({ page }) => {
  83  |     test.skip(ehMobile(page), "M8-CAR-06 mede o alcance por seta em 1440; em 390 vale o snap e o End")
  84  |     await page.goto("/mundo", { waitUntil: "networkidle" })
  85  |     for (const nome of ["biblia", "personagens", "livro"] as const) {
  86  |       const bloco = page.locator(TRILHOS[nome]).first()
  87  |       const ul = trilho(page, nome)
  88  |       const proxima = bloco.locator("button", { hasText: "Próximos" })
  89  |       if (!(await proxima.isVisible())) continue // o trilho não rola nesta largura
  90  |       // Cards inteiros à vista antes do clique: a 1ª página.
  91  |       const visiveis = () =>
  92  |         ul.evaluate((el) => {
  93  |           const r = el.getBoundingClientRect()
  94  |           return Array.from(el.children).filter((li) => {
  95  |             const c = li.getBoundingClientRect()
  96  |             return c.left >= r.left - 1 && c.right <= r.right + 1
  97  |           }).length
  98  |         })
  99  |       const porPagina = await visiveis()
  100 |       let cliques = 0
  101 |       while (await proxima.isEnabled()) {
  102 |         const antes = await ul.evaluate((el) => el.scrollLeft)
  103 |         await proxima.click()
  104 |         cliques++
  105 |         await expect.poll(() => ul.evaluate((el) => el.scrollLeft)).toBeGreaterThan(antes)
  106 |         // Espera a rolagem suave e o snap terminarem antes do próximo clique.
  107 |         await ul.evaluate(
  108 |           (el) =>
  109 |             new Promise<void>((pronto) => {
  110 |               let ultimo = -1
  111 |               const t = setInterval(() => {
  112 |                 if (el.scrollLeft === ultimo) {
  113 |                   clearInterval(t)
  114 |                   pronto()
  115 |                 }
  116 |                 ultimo = el.scrollLeft
  117 |               }, 200)
  118 |             }),
  119 |         )
  120 |         if (cliques > 10) break
  121 |       }
  122 |       const total = await ul.locator(":scope > li").count()
  123 |       expect(cliques, nome).toBeLessThanOrEqual(Math.max(1, Math.ceil((total - porPagina) / Math.max(1, porPagina))))
  124 |       expect(cliques, nome).toBeLessThanOrEqual(3)
  125 |       // O último card fica inteiro à vista no fim.
  126 |       const ultimoDentro = await ul.evaluate((el) => {
  127 |         const r = el.getBoundingClientRect()
  128 |         const c = el.lastElementChild!.getBoundingClientRect()
  129 |         return c.right <= r.right + 1
  130 |       })
  131 |       expect(ultimoDentro, nome).toBe(true)
  132 |     }
  133 |   })
  134 | 
  135 |   test("PAR-04: 0 controle de áudio na /mundo e 0 dígito no nome dos cards", async ({ page }) => {
  136 |     await page.goto("/mundo")
  137 |     await expect(page.locator('[data-slot="controles-leitura"]')).toBeVisible()
  138 |     await expect(page.locator("main").getByRole("button", { name: /ouvir|áudio|play|pausar/i })).toHaveCount(0)
  139 |     await expect(page.locator("main audio")).toHaveCount(0)
  140 |     const nomes = await page.locator("#biblia ul li h3, #bloco-personagens ul li h3, #bloco-livro ul li h3").allTextContents()
  141 |     expect(nomes.length).toBeGreaterThan(0)
  142 |     expect(nomes.filter((n) => /\d/.test(n))).toEqual([])
  143 |   })
  144 | 
  145 |   test("BUS-01: 1 campo de busca, antes do trilho da Bíblia; digitar, ver e abrir em 1 toque", async ({ page }) => {
  146 |     test.setTimeout(120_000)
  147 |     await page.goto("/mundo")
  148 |     const campos = page.locator("main").getByRole("combobox")
  149 |     await expect(campos).toHaveCount(1)
  150 |     // Posição no DOM: a busca vem antes do ul do trilho da Bíblia.
  151 |     const antes = await page.evaluate(() => {
  152 |       const busca = document.querySelector("main [role=combobox]")!
  153 |       const ul = document.querySelector("#biblia ul")!
  154 |       return Boolean(busca.compareDocumentPosition(ul) & Node.DOCUMENT_POSITION_FOLLOWING)
  155 |     })
  156 |     expect(antes).toBe(true)
  157 |     await campos.first().click()
  158 |     await campos.first().fill("amara")
  159 |     const opcao = page.getByRole("option", { name: /Amara/ }).first()
  160 |     await expect(opcao).toBeVisible({ timeout: 30_000 })
  161 |     const { toques } = await countTaps(page, async (t) => {
  162 |       await t.tocar(opcao)
  163 |     })
  164 |     expect(toques).toBe(1)
  165 |     await expect(page).not.toHaveURL(/\/mundo$/, { timeout: 60_000 })
  166 |   })
  167 | 
  168 |   test("CAR-01: o 1º card de cada trilho tem a geometria do card da home", async ({ page }) => {
  169 |     const medir = (sel: string) =>
  170 |       page.locator(sel).first().evaluate((li) => {
  171 |         const img = li.querySelector(".aspect-square")!.getBoundingClientRect()
  172 |         const h3 = li.querySelector("h3")!
```