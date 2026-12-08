# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\home\home.spec.ts >> HOME-02 · caminho de leitura e personagens >> sem rolagem horizontal de 320 a 1920px
- Location: tests\e2e\home\home.spec.ts:178:7

# Error details

```
Test timeout of 240000ms exceeded.
```

```
Error: page.goto: Test timeout of 240000ms exceeded.
Call log:
  - navigating to "http://localhost:3210/", waiting until "domcontentloaded"

```

# Page snapshot

```yaml
- generic [active] [ref=f6e1]:
  - link "Pular para o texto" [ref=f6e2] [cursor=pointer]:
    - /url: "#conteudo"
  - banner [ref=f6e16]:
    - generic [ref=f6e17]:
      - button "Menu" [ref=f6e19]
      - link "Korú · início" [ref=f6e21] [cursor=pointer]:
        - /url: /
        - text: Korú
        - generic [ref=f6e22]: · início
      - link "Entrar" [ref=f6e24] [cursor=pointer]:
        - /url: /entrar
  - main [ref=f6e26]:
    - generic [ref=f6e28]:
      - region [ref=f6e29]:
        - heading "Korú" [level=1] [ref=f6e33]
        - region [ref=f6e35]:
          - 'heading "Comece por aqui: a ordem de leitura" [level=2] [ref=f6e36]'
          - list [ref=f6e37]:
            - listitem [ref=f6e38]:
              - generic [ref=f6e39]:
                - paragraph [ref=f6e40]:
                  - text: 1 ·
                  - generic [ref=f6e41]: ":"
                  - text: Comece por aqui
                - heading "Bíblia do Mundo" [level=3] [ref=f6e42]
                - paragraph [ref=f6e43]: "Como Korú funciona: a física da memória, os lugares, as criaturas e os treze acordos com o mundo."
                - generic [ref=f6e44]:
                  - link "Começar pela Bíblia" [ref=f6e45] [cursor=pointer]:
                    - /url: /mundo
                  - button "Ouvir as regras" [ref=f6e47]
            - listitem [ref=f6e54]:
              - paragraph [ref=f6e55]:
                - text: 2 ·
                - generic [ref=f6e56]: ":"
                - text: Em seguida
              - heading "Contos" [level=3] [ref=f6e57]
              - paragraph [ref=f6e58]: 9 personagens, um conto para cada. Comece por Amara e siga na ordem.
              - link "Ler o primeiro conto" [ref=f6e59] [cursor=pointer]:
                - /url: /contos/amara
            - listitem [ref=f6e61]:
              - paragraph [ref=f6e62]:
                - text: 3 ·
                - generic [ref=f6e63]: ":"
                - text: Depois dos contos
              - heading "A História de Temiku" [level=3] [ref=f6e64]
              - paragraph [ref=f6e65]: Doze capítulos e um epílogo, todos publicados.
              - link "Ler o capítulo 1" [ref=f6e66] [cursor=pointer]:
                - /url: /livro/01
      - region [ref=f6e70]:
        - generic [ref=f6e73]:
          - paragraph [ref=f6e74]: Personagens
          - generic [ref=f6e75]:
            - heading "Os seres de Korú" [level=2] [ref=f6e76]
            - generic [aria-hidden] [ref=f6e78]:
              - button [disabled] [ref=f6e79]:
                - generic [ref=f6e80]: Anteriores
              - button [ref=f6e81]:
                - generic [ref=f6e82]: Próximos
          - paragraph [ref=f6e83]: "Os personagens são as ressonâncias do mundo. Amara, Oruku, Temiku, Beku: cada um carrega uma frequência, uma falha, um eco. Conheça-os antes de entrar nas histórias."
        - list [ref=f6e84]:
          - listitem [ref=f6e85]:
            - link "Temiku Contos de origem" [ref=f6e86] [cursor=pointer]:
              - /url: /personagens/temiku
              - heading "Temiku" [level=3] [ref=f6e89]
              - paragraph [ref=f6e92]:
                - generic [ref=f6e95]: Contos de origem
          - listitem [ref=f6e96]:
            - link "Amara Contos de origem" [ref=f6e97] [cursor=pointer]:
              - /url: /personagens/amara
              - heading "Amara" [level=3] [ref=f6e100]
              - paragraph [ref=f6e103]:
                - generic [ref=f6e106]: Contos de origem
          - listitem [ref=f6e107]:
            - link "Oruku Contos de origem" [ref=f6e108] [cursor=pointer]:
              - /url: /personagens/oruku
              - heading "Oruku" [level=3] [ref=f6e111]
              - paragraph [ref=f6e114]:
                - generic [ref=f6e117]: Contos de origem
          - listitem [ref=f6e118]:
            - link "Kemdi Contos de contexto" [ref=f6e119] [cursor=pointer]:
              - /url: /personagens/kemdi
              - heading "Kemdi" [level=3] [ref=f6e122]
              - paragraph [ref=f6e125]:
                - generic [ref=f6e128]: Contos de contexto
          - listitem [ref=f6e129]:
            - link "Beku Contos de contexto" [ref=f6e130] [cursor=pointer]:
              - /url: /personagens/beku
              - heading "Beku" [level=3] [ref=f6e133]
              - paragraph [ref=f6e136]:
                - generic [ref=f6e139]: Contos de contexto
          - listitem [ref=f6e140]:
            - link "Obaru Contos de contexto" [ref=f6e141] [cursor=pointer]:
              - /url: /personagens/obaru
              - heading "Obaru" [level=3] [ref=f6e144]
              - paragraph [ref=f6e147]:
                - generic [ref=f6e150]: Contos de contexto
          - listitem [ref=f6e151]:
            - link "Orike Conto especial" [ref=f6e152] [cursor=pointer]:
              - /url: /personagens/orike
              - heading "Orike" [level=3] [ref=f6e155]
              - paragraph [ref=f6e158]:
                - generic [ref=f6e161]: Conto especial
          - listitem [ref=f6e162]:
            - link "Kairo Contos de origem" [ref=f6e163] [cursor=pointer]:
              - /url: /personagens/kairo
              - heading "Kairo" [level=3] [ref=f6e166]
              - paragraph [ref=f6e169]:
                - generic [ref=f6e172]: Contos de origem
          - listitem [ref=f6e173]:
            - link "Temi Contos de contexto" [ref=f6e174] [cursor=pointer]:
              - /url: /personagens/temi
              - heading "Temi" [level=3] [ref=f6e177]
              - paragraph [ref=f6e180]:
                - generic [ref=f6e183]: Contos de contexto
  - contentinfo [ref=f6e184]:
    - generic [ref=f6e185]:
      - paragraph [ref=f6e186]: Korú
      - paragraph [ref=f6e187]: Um mundo cuja física é baseada em memória.
  - button "Conversar com a história" [ref=f6e189]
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
> 27  |   await page.goto("/", { waitUntil: "domcontentloaded", timeout: 150_000 })
      |              ^ Error: page.goto: Test timeout of 240000ms exceeded.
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
  66  |       expect(achados).toHaveLength(1)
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
```