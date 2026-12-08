# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\mundo\mundo.spec.ts >> MUN-02 · fichas >> primeira dobra enxuta, details fechados, vocabulário quadrúpede
- Location: tests\e2e\mundo\mundo.spec.ts:114:7

# Error details

```
Test timeout of 60000ms exceeded.
```

```
Error: page.goto: Test timeout of 60000ms exceeded.
Call log:
  - navigating to "http://localhost:3210/personagens/beku", waiting until "load"

```

# Page snapshot

```yaml
- generic [active] [ref=f3e1]:
  - link "Pular para o texto" [ref=f3e2] [cursor=pointer]:
    - /url: "#conteudo"
  - banner [ref=f3e16]:
    - generic [ref=f3e17]:
      - link "Korú · início" [ref=f3e18] [cursor=pointer]:
        - /url: /
        - text: Korú
        - generic [ref=f3e19]: · início
      - navigation "Principal" [ref=f3e20]:
        - list [ref=f3e21]:
          - listitem [ref=f3e22]:
            - link "Bíblia" [ref=f3e23] [cursor=pointer]:
              - /url: /mundo
          - listitem [ref=f3e25]:
            - link "Contos" [ref=f3e26] [cursor=pointer]:
              - /url: /#contos
          - listitem [ref=f3e28]:
            - link "Livro" [ref=f3e29] [cursor=pointer]:
              - /url: /livro/01
          - listitem [ref=f3e31]:
            - link "Perguntas" [ref=f3e32] [cursor=pointer]:
              - /url: /perguntas-ao-mundo
      - link "Entrar" [ref=f3e35] [cursor=pointer]:
        - /url: /entrar
  - main [ref=f3e37]:
    - article [ref=f3e39]:
      - generic [ref=f3e41]:
        - paragraph [ref=f3e42]: Personagem
        - heading [level=1] [ref=f3e43]
        - paragraph [ref=f3e46]: Onkweri mais velho do elenco, Orime de Orunjó. Quer forçar o teto do Akwu ao Oru permanente.
        - link "Ler o conto de Beku" [ref=f3e47] [cursor=pointer]:
          - /url: /contos/beku
      - region "Sobre Beku" [ref=f3e55]:
        - generic [ref=f3e56]:
          - group [ref=f3e57]:
            - generic "Espécie" [ref=f3e58] [cursor=pointer]
          - group [ref=f3e62]:
            - generic "Corpo" [ref=f3e63] [cursor=pointer]
          - group [ref=f3e67]:
            - generic "Marcas" [ref=f3e68] [cursor=pointer]
          - group [ref=f3e72]:
            - generic "Estado" [ref=f3e73] [cursor=pointer]
          - group [ref=f3e77]:
            - generic "Conexões" [ref=f3e78] [cursor=pointer]
        - link "Todos os personagens" [ref=f3e82] [cursor=pointer]:
          - /url: /mundo#personagens
  - contentinfo [ref=f3e83]:
    - generic [ref=f3e84]:
      - paragraph [ref=f3e85]: Korú
      - paragraph [ref=f3e86]: Um mundo cuja física é baseada em memória.
  - button "Conversar com a história" [ref=f3e88]
  - button "Open Next.js Dev Tools" [ref=f3e94] [cursor=pointer]:
    - generic [ref=f3e97]:
      - text: Compiling
      - generic [ref=f3e98]:
        - generic [ref=f3e99]: .
        - generic [ref=f3e100]: .
        - generic [ref=f3e101]: .
```

# Test source

```ts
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
  108 |       await expect(proximo).toHaveAttribute("href", i === PARTES.length - 1 ? "/mundo" : `/biblia/${PARTES[i + 1]}`)
  109 |     })
  110 |   }
  111 | })
  112 | 
  113 | test.describe("MUN-02 · fichas", () => {
  114 |   test("primeira dobra enxuta, details fechados, vocabulário quadrúpede", async ({ page }) => {
  115 |     for (const slug of PERSONAGENS) {
> 116 |       await page.goto(`/personagens/${slug}`)
      |                  ^ Error: page.goto: Test timeout of 60000ms exceeded.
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
  209 |     await page.getByLabel("Pergunte ao mundo").fill(pergunta)
  210 |     const resposta = page.waitForResponse((r) => r.url().includes("/api/koru-chat") && r.request().method() === "POST")
  211 |     await page.getByRole("button", { name: "Enviar" }).click()
  212 |     const r = await resposta
  213 |     test.skip(r.status() !== 200, `o chat respondeu ${r.status()} neste servidor (sem IA nem modo offline)`)
  214 |     const { id } = (await r.json().catch(() => ({}))) as { id?: string }
  215 |     test.skip(Boolean(id?.startsWith("offline-")), "modo offline: a pergunta é guardada, mas o mundo não responde (estado de silêncio)")
  216 |     await expect(page.getByText("só aparece nesta página depois que a autora aprovar")).toBeVisible()
```