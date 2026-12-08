# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\mundo\mundo.spec.ts >> LEI-08 · glossário >> tarefa 8: 5 termos abrem sem navegar, sheet ≤ 40%, Esc devolve o foco
- Location: tests\e2e\mundo\mundo.spec.ts:142:7

# Error details

```
Test timeout of 60000ms exceeded.
```

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('dialog').getByRole('link', { name: 'Ver no Mundo' })
Expected: visible
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('dialog').getByRole('link', { name: 'Ver no Mundo' }) with timeout 10000ms
  - waiting for getByRole('dialog').getByRole('link', { name: 'Ver no Mundo' })
  - Test timeout of 60000ms exceeded.

```

```yaml
- region "Avisos alt+T"
- dialog "Azuri":
  - heading "Azuri" [level=2]
  - paragraph: Tradutores de limiar. Quadrúpedes cervídeos com chifres que emitem Luz Limiar; o contato é pela testa ou pelo focinho.
  - link "Ver no glossário":
    - /url: /biblia/glossario-de-koru#a-c
```

# Test source

```ts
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
> 156 |       await expect(dialogo.getByRole("link", { name: "Ver no Mundo" })).toBeVisible()
      |                                                                         ^ Error: expect(locator).toBeVisible() failed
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
  217 | 
  218 |     // Antes da aprovação: nem na lista, nem pela URL direta.
  219 |     await page.goto("/perguntas-ao-mundo")
  220 |     await expect(page.getByLabel("Pergunte ao mundo")).toBeVisible()
  221 |     await expect(page.getByText(pergunta)).toHaveCount(0)
  222 |     if (id) {
  223 |       await page.goto(`/perguntas-ao-mundo/${id}`)
  224 |       await expect(page.getByText(pergunta)).toHaveCount(0)
  225 |     }
  226 | 
  227 |     // Aprovar no admin (offline abre sem login; em produção exige a autora).
  228 |     await page.goto("/admin/arquivo/conversas")
  229 |     test.skip(new URL(page.url()).pathname === "/entrar", "admin exige login neste servidor")
  230 |     await page.getByRole("button", { name: `Aprovar: ${pergunta}` }).click()
  231 |     await expect(page.getByText("Aprovada. Já aparece no site.")).toBeVisible()
  232 | 
  233 |     try {
  234 |       await page.goto("/perguntas-ao-mundo")
  235 |       await expect(page.getByText(pergunta).first()).toBeVisible()
  236 |       if (id) {
  237 |         await page.goto(`/perguntas-ao-mundo/${id}`)
  238 |         await expect(page.getByText(pergunta).first()).toBeVisible()
  239 |       }
  240 |     } finally {
  241 |       // Limpeza: a conversa de teste volta a ficar oculta (não fica pública).
  242 |       await page.goto("/admin/arquivo/conversas")
  243 |       await page.getByRole("button", { name: `Ocultar: ${pergunta}` }).click()
  244 |       await expect(page.getByText("Ocultada.")).toBeVisible()
  245 |     }
  246 |     await page.goto("/perguntas-ao-mundo")
  247 |     await expect(page.getByText(pergunta)).toHaveCount(0)
  248 |     const lista = (await page.locator("main").textContent()) ?? ""
  249 |     expect(lista).not.toMatch(/Moderação/)
  250 |   })
  251 | 
  252 |   test("sem resposta em 15 s, a espera vira erro com Tentar de novo", async ({ page }) => {
  253 |     test.setTimeout(60_000)
  254 |     await page.clock.install()
  255 |     await page.route("**/api/koru-chat", () => {
  256 |       /* nunca responde */
```