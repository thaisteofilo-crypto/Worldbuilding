# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\home\home.spec.ts >> HOME-01 · primeira dobra >> 1 ação primária visível sem rolar em 1440×900
- Location: tests\e2e\home\home.spec.ts:62:9

# Error details

```
Error: expect(received).toHaveLength(expected)

Expected length: 1
Received length: 0
Received array:  []
```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - link "Pular para o texto" [ref=e2] [cursor=pointer]:
    - /url: "#conteudo"
  - banner [ref=e16]:
    - generic [ref=e17]:
      - button "Menu" [ref=e19]
      - link "Korú · início" [ref=e21] [cursor=pointer]:
        - /url: /
        - text: Korú
        - generic [ref=e22]: · início
      - link "Entrar" [ref=e24] [cursor=pointer]:
        - /url: /entrar
  - main [ref=e26]:
    - generic [ref=e28]:
      - region [ref=e29]:
        - heading "Korú" [level=1] [ref=e33]
        - region [ref=e35]:
          - 'heading "Comece por aqui: a ordem de leitura" [level=2] [ref=e36]'
          - list [ref=e37]:
            - listitem [ref=e38]:
              - generic [ref=e39]:
                - paragraph [ref=e40]:
                  - text: 1 ·
                  - generic [ref=e41]: ":"
                  - text: Comece por aqui
                - heading "Bíblia do Mundo" [level=3] [ref=e42]
                - paragraph [ref=e43]: "Como Korú funciona: a física da memória, os lugares, as criaturas e os treze acordos com o mundo."
                - generic [ref=e44]:
                  - link "Começar pela Bíblia" [ref=e45] [cursor=pointer]:
                    - /url: /mundo
                  - button "Ouvir as regras" [ref=e47]
            - listitem [ref=e54]:
              - paragraph [ref=e55]:
                - text: 2 ·
                - generic [ref=e56]: ":"
                - text: Em seguida
              - heading "Contos" [level=3] [ref=e57]
              - paragraph [ref=e58]: 9 personagens, um conto para cada. Comece por Amara e siga na ordem.
              - link "Ler o primeiro conto" [ref=e59] [cursor=pointer]:
                - /url: /contos/amara
            - listitem [ref=e61]:
              - paragraph [ref=e62]:
                - text: 3 ·
                - generic [ref=e63]: ":"
                - text: Depois dos contos
              - heading "A História de Temiku" [level=3] [ref=e64]
              - paragraph [ref=e65]: Doze capítulos e um epílogo, todos publicados.
              - link "Ler o capítulo 1" [ref=e66] [cursor=pointer]:
                - /url: /livro/01
      - region [ref=e70]:
        - generic [ref=e73]:
          - paragraph [ref=e74]: Personagens
          - generic [ref=e75]:
            - heading "Os seres de Korú" [level=2] [ref=e76]
            - generic [aria-hidden] [ref=e78]:
              - button [disabled] [ref=e79]:
                - generic [ref=e80]: Anteriores
              - button [ref=e81]:
                - generic [ref=e82]: Próximos
          - paragraph [ref=e83]: "Os personagens são as ressonâncias do mundo. Amara, Oruku, Temiku, Beku: cada um carrega uma frequência, uma falha, um eco. Conheça-os antes de entrar nas histórias."
        - list [ref=e84]:
          - listitem [ref=e85]:
            - link "Temiku Contos de origem" [ref=e86] [cursor=pointer]:
              - /url: /personagens/temiku
              - heading "Temiku" [level=3] [ref=e89]
              - paragraph [ref=e92]:
                - generic [ref=e95]: Contos de origem
          - listitem [ref=e96]:
            - link "Amara Contos de origem" [ref=e97] [cursor=pointer]:
              - /url: /personagens/amara
              - heading "Amara" [level=3] [ref=e100]
              - paragraph [ref=e103]:
                - generic [ref=e106]: Contos de origem
          - listitem [ref=e107]:
            - link "Oruku Contos de origem" [ref=e108] [cursor=pointer]:
              - /url: /personagens/oruku
              - heading "Oruku" [level=3] [ref=e111]
              - paragraph [ref=e114]:
                - generic [ref=e117]: Contos de origem
          - listitem [ref=e118]:
            - link "Kemdi Contos de contexto" [ref=e119] [cursor=pointer]:
              - /url: /personagens/kemdi
              - heading "Kemdi" [level=3] [ref=e122]
              - paragraph [ref=e125]:
                - generic [ref=e128]: Contos de contexto
          - listitem [ref=e129]:
            - link "Beku Contos de contexto" [ref=e130] [cursor=pointer]:
              - /url: /personagens/beku
              - heading "Beku" [level=3] [ref=e133]
              - paragraph [ref=e136]:
                - generic [ref=e139]: Contos de contexto
          - listitem [ref=e140]:
            - link "Obaru Contos de contexto" [ref=e141] [cursor=pointer]:
              - /url: /personagens/obaru
              - heading "Obaru" [level=3] [ref=e144]
              - paragraph [ref=e147]:
                - generic [ref=e150]: Contos de contexto
          - listitem [ref=e151]:
            - link "Orike Conto especial" [ref=e152] [cursor=pointer]:
              - /url: /personagens/orike
              - heading "Orike" [level=3] [ref=e155]
              - paragraph [ref=e158]:
                - generic [ref=e161]: Conto especial
          - listitem [ref=e162]:
            - link "Kairo Contos de origem" [ref=e163] [cursor=pointer]:
              - /url: /personagens/kairo
              - heading "Kairo" [level=3] [ref=e166]
              - paragraph [ref=e169]:
                - generic [ref=e172]: Contos de origem
          - listitem [ref=e173]:
            - link "Temi Contos de contexto" [ref=e174] [cursor=pointer]:
              - /url: /personagens/temi
              - heading "Temi" [level=3] [ref=e177]
              - paragraph [ref=e180]:
                - generic [ref=e183]: Contos de contexto
  - contentinfo [ref=e184]:
    - generic [ref=e185]:
      - paragraph [ref=e186]: Korú
      - paragraph [ref=e187]: Um mundo cuja física é baseada em memória.
  - button "Conversar com a história" [ref=e189]
  - button "Open Next.js Dev Tools" [ref=e195] [cursor=pointer]
  - alert [ref=e199]
  - generic:
    - region "Avisos alt+T"
```

# Test source

```ts
  1   | import { expect, test, type Page } from "@playwright/test"
  2   | 
  3   | import { countTaps } from "../_helpers/count-taps"
  4   | import { contarFocaveis, excessoHorizontal } from "../_helpers/measure"
  5   | import { LARGURAS_OVERFLOW, VIEWPORTS as VP } from "../_helpers/viewports"
  6   | 
  7   | /** IDV-04 pede a medição também em 1920×1080 (telas largas). */
  8   | const VIEWPORTS = { ...VP, largo: { width: 1920, height: 1080 } } as const
  9   | 
  10  | /*
  11  |  * P1 · Home / biblioteca: HOME-01, HOME-02 e as tarefas 1, 2 e 10 da §4.
  12  |  * Rodar: E2E_BASE_URL=http://localhost:3101 npx playwright test tests/e2e/home
  13  |  */
  14  | 
  15  | // Servidor de revisão em modo dev compartilhado: cada página leva 10–30s.
  16  | test.describe.configure({ timeout: 240_000 })
  17  | 
  18  | /** R6: com leitura salva, a ação primária é o "Continuar" da faixa do topo (retomar.tsx). */
  19  | const PRIMARIO = "main [data-slot='retomar'] a[data-acao='continuar']"
  20  | 
  21  | async function abrirHome(page: Page, progresso?: Record<string, unknown>) {
  22  |   if (progresso) {
  23  |     await page.addInitScript((p) => {
  24  |       localStorage.setItem(`koru:progresso:${p.slug}`, JSON.stringify(p))
  25  |     }, progresso)
  26  |   }
  27  |   await page.goto("/", { waitUntil: "domcontentloaded", timeout: 150_000 })
  28  |   // Hidratado: os 3 passos estão na tela e os trilhos já têm o tabindex itinerante.
  29  |   await page.waitForFunction(
  30  |     () =>
  31  |       document.querySelectorAll("[data-passo]").length === 3 &&
  32  |       [...document.querySelectorAll("section[aria-labelledby^='secao-'] ul")].every((ul) => ul.querySelectorAll("a[href]:not([tabindex='-1'])").length <= 1),
  33  |     null,
  34  |     { timeout: 90_000 }
  35  |   )
  36  |   await page.waitForTimeout(400)
  37  | }
  38  | 
  39  | /**
  40  |  * Botões com estilo primário (pílula preta) visíveis na primeira dobra do <main>.
  41  |  * IDV-04: conta também os slides inert que espiam à direita (só o que está fora
  42  |  * da área visível, na horizontal ou abaixo da dobra, fica de fora).
  43  |  */
  44  | async function primariosNaDobra(page: Page) {
  45  |   return page.evaluate(() => {
  46  |     const achados: { texto: string; bottom: number }[] = []
  47  |     for (const el of Array.from(document.querySelectorAll<HTMLElement>("main a, main button"))) {
  48  |       const s = getComputedStyle(el)
  49  |       const r = el.getBoundingClientRect()
  50  |       if (r.width === 0 || r.height === 0 || r.top >= innerHeight || r.bottom <= 0 || r.left >= innerWidth || r.right <= 0) continue
  51  |       if (s.visibility === "hidden" || el.closest("[aria-hidden=true]")) continue
  52  |       if (el.closest("[hidden]")) continue
  53  |       const soma = (s.backgroundColor.match(/\d+/g) ?? ["255", "255", "255"]).slice(0, 3).reduce((a, c) => a + Number(c), 0)
  54  |       if (soma < 200) achados.push({ texto: el.textContent?.trim() ?? "", bottom: r.bottom })
  55  |     }
  56  |     return { achados, altura: innerHeight }
  57  |   })
  58  | }
  59  | 
  60  | test.describe("HOME-01 · primeira dobra", () => {
  61  |   for (const nome of ["pequeno", "mobile", "desktop", "largo"] as const) {
  62  |     test(`1 ação primária visível sem rolar em ${VIEWPORTS[nome].width}×${VIEWPORTS[nome].height}`, async ({ page }) => {
  63  |       await page.setViewportSize(VIEWPORTS[nome])
  64  |       await abrirHome(page)
  65  |       const { achados, altura } = await primariosNaDobra(page)
> 66  |       expect(achados).toHaveLength(1)
      |                       ^ Error: expect(received).toHaveLength(expected)
  67  |       expect(achados[0].texto).toBe("Começar pela Bíblia")
  68  |       expect(achados[0].bottom).toBeLessThan(altura)
  69  |       await expect(page.getByRole("heading", { level: 1 })).toBeInViewport()
  70  |       // Figma 55:150 empilha o grafismo abaixo do texto no celular: a 320×568 ele
  71  |       // começa logo abaixo da dobra (ação, título e frase continuam visíveis).
  72  |       if (VIEWPORTS[nome].height >= 800) await expect(page.locator("main [data-slot='ilustracao']").first()).toBeInViewport({ ratio: 0.01 })
  73  |     })
  74  |   }
  75  | 
  76  |   test("sem modal, vídeo em autoplay ou sobreposição fixa > 30%", async ({ page }) => {
  77  |     await abrirHome(page)
  78  |     expect(await page.locator("[role=dialog], dialog[open], video[autoplay]").count()).toBe(0)
  79  |     const cobertura = await page.evaluate(() => {
  80  |       let maior = 0
  81  |       for (const el of Array.from(document.body.querySelectorAll<HTMLElement>("*"))) {
  82  |         const s = getComputedStyle(el)
  83  |         if (s.position !== "fixed" || s.display === "none" || s.visibility === "hidden") continue
  84  |         const r = el.getBoundingClientRect()
  85  |         maior = Math.max(maior, (r.width * r.height) / (innerWidth * innerHeight))
  86  |       }
  87  |       return maior
  88  |     })
  89  |     expect(cobertura).toBeLessThanOrEqual(0.3)
  90  |   })
  91  | 
  92  |   test("com progresso no meio do texto vira 'Continuar' no parágrafo exato", async ({ page }) => {
  93  |     await abrirHome(page, { slug: "contos/amara", paragrafo: "p-40", pct: 0.42, audioT: null, atualizadoEm: new Date().toISOString() })
  94  |     const acao = page.locator(PRIMARIO)
  95  |     await expect(acao).toHaveCount(1)
  96  |     await expect(acao).toHaveText("Continuar: Amara")
  97  |     expect((await primariosNaDobra(page)).achados.map((a) => a.texto)).toEqual(["Continuar: Amara"])
  98  |     await expect(acao).toHaveAttribute("href", "/contos/amara#p-40")
  99  |     expect((await acao.boundingBox())!.y + (await acao.boundingBox())!.height).toBeLessThan(page.viewportSize()!.height)
  100 |   })
  101 | 
  102 |   test("abaixo de 3% abre no topo", async ({ page }) => {
  103 |     await abrirHome(page, { slug: "contos/amara", paragrafo: "p-1", pct: 0.02, audioT: null, atualizadoEm: new Date().toISOString() })
  104 |     await expect(page.locator(PRIMARIO)).toHaveAttribute("href", "/contos/amara")
  105 |   })
  106 | 
  107 |   test("acima de 95% a obra conta como lida e a retomada passa para a próxima", async ({ page }) => {
  108 |     await abrirHome(page, { slug: "contos/amara", paragrafo: "p-90", pct: 0.97, audioT: null, atualizadoEm: new Date().toISOString() })
  109 |     const acao = page.locator(PRIMARIO)
  110 |     await expect(acao).toHaveText("Continuar: Oruku")
  111 |     await expect(acao).toHaveAttribute("href", "/contos/oruku")
  112 |   })
  113 | })
  114 | 
  115 | test.describe("HOME-02 · caminho de leitura e personagens", () => {
  116 |   test("no máximo 25 focáveis", async ({ page }) => {
  117 |     await abrirHome(page)
  118 |     expect(await contarFocaveis(page)).toBeLessThanOrEqual(25)
  119 |   })
  120 | 
  121 |   test("carrosséis sem clones, sem vazamento, sem autoplay e 1 parada de Tab cada", async ({ page }) => {
  122 |     await abrirHome(page)
  123 |     const trilhos = page.locator("section[aria-labelledby^='secao-'] ul")
  124 |     const n = await trilhos.count()
  125 |     expect(n).toBeGreaterThanOrEqual(1)
  126 |     for (let k = 0; k < n; k++) {
  127 |       const trilho = trilhos.nth(k)
  128 |       const hrefs = await trilho.locator("a").evaluateAll((as) => as.map((a) => a.getAttribute("href")))
  129 |       expect(new Set(hrefs).size).toBe(hrefs.length)
  130 |       expect(await trilho.locator("[aria-hidden='true'] a, a[aria-hidden='true']").count()).toBe(0)
  131 |       // Tabindex itinerante: só um card na ordem de Tab.
  132 |       expect(await trilho.locator("a[href]:not([tabindex='-1'])").count()).toBe(1)
  133 |       // Um link por card (imagem e título no mesmo <a>).
  134 |       expect(await trilho.locator("li").evaluateAll((lis) => lis.every((li) => li.querySelectorAll("a").length === 1))).toBe(true)
  135 |     }
  136 |     expect(await excessoHorizontal(page)).toBe(0)
  137 |     const antes = await trilhos.first().evaluate((el) => el.scrollLeft)
  138 |     await page.waitForTimeout(10_000)
  139 |     expect(await trilhos.first().evaluate((el) => el.scrollLeft)).toBe(antes)
  140 |   })
  141 | 
  142 |   test("← → / Home / End movem o foco entre os cards sem sair do trilho", async ({ page }) => {
  143 |     await abrirHome(page)
  144 |     const trilho = page.locator("section[aria-labelledby='secao-personagens'] ul")
  145 |     await trilho.locator("a[href]:not([tabindex='-1'])").focus()
  146 |     await page.keyboard.press("ArrowRight")
  147 |     const segundo = await trilho.locator("li").nth(1).locator("a").getAttribute("href")
  148 |     await expect(page.locator(":focus")).toHaveAttribute("href", segundo!)
  149 |     await expect(page.locator(":focus")).toHaveAttribute("tabindex", "0")
  150 |     await page.keyboard.press("End")
  151 |     const ultimo = await trilho.locator("li").last().locator("a").getAttribute("href")
  152 |     await expect(page.locator(":focus")).toHaveAttribute("href", ultimo!)
  153 |     expect(await trilho.locator("a[href]:not([tabindex='-1'])").count()).toBe(1)
  154 |   })
  155 | 
  156 |   test("Comece por aqui (FLX-01): Bíblia → contos → livro, 1 ação por passo", async ({ page }) => {
  157 |     await abrirHome(page)
  158 |     const passos = page.locator("section[aria-labelledby='comece-titulo'] [data-passo]")
  159 |     expect(await passos.evaluateAll((ps) => ps.map((p) => p.getAttribute("data-passo")))).toEqual(["biblia", "contos", "livro"])
  160 |     const acoes = await passos.evaluateAll((ps) => ps.map((p) => [...p.querySelectorAll("a[data-slot='button']")].map((a) => a.getAttribute("href"))))
  161 |     expect(acoes[0]).toEqual(["/mundo"])
  162 |     expect(acoes[1][0]).toMatch(/^\/contos\//)
  163 |     expect(acoes[2].length).toBeLessThanOrEqual(1)
  164 |   })
  165 | 
  166 |   test("alvos de toque ≥ 44px dentro do <main>", async ({ page }) => {
```