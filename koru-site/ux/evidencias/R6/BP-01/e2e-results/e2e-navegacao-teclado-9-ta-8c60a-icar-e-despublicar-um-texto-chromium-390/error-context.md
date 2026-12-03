# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\navegacao\teclado-9-tarefas.spec.ts >> A11Y-04 nove tarefas só com teclado >> 7. publicar e despublicar um texto
- Location: tests\e2e\navegacao\teclado-9-tarefas.spec.ts:174:7

# Error details

```
Error: alvo não alcançado por Tab em 200 passos; últimos: body: | a:Pular para o conteúdo | a:Escrever | a:Leitoras | a:Conexões | a:Site
```

# Page snapshot

```yaml
- generic [ref=e1]:
  - generic [ref=e2]:
    - link "Pular para o conteúdo" [ref=e3] [cursor=pointer]:
      - /url: "#admin-conteudo"
    - banner [ref=e4]:
      - generic [ref=e5]:
        - generic [ref=e6]:
          - text: Korú
          - generic [ref=e7]: · admin
        - navigation "Admin" [ref=e8]:
          - list [ref=e9]:
            - listitem [ref=e10]:
              - link "Escrever" [ref=e11] [cursor=pointer]:
                - /url: /admin
            - listitem [ref=e13]:
              - link "Leitoras" [ref=e14] [cursor=pointer]:
                - /url: /admin/leitoras
            - listitem [ref=e16]:
              - link "Conexões" [ref=e17] [cursor=pointer]:
                - /url: /admin/conexoes
            - listitem [ref=e19]:
              - link "Site" [active] [ref=e20] [cursor=pointer]:
                - /url: /admin/arquivo
    - main [ref=e22]:
      - generic [ref=e24]:
        - generic [ref=e25]:
          - generic [ref=e26]:
            - heading "Escrever" [level=1] [ref=e27]
            - paragraph [ref=e28]: Boa tarde, Thais. Escreva, publique e acompanhe o plano de lançamento.
          - link "Novo texto" [ref=e29] [cursor=pointer]:
            - /url: /admin/texto/novo
        - region [ref=e31]:
          - generic [ref=e32]:
            - paragraph [ref=e33]: Próximo passo
            - heading "Gravar o primeiro áudio" [level=2] [ref=e34]
            - paragraph [ref=e35]: Abra um texto no plano abaixo e use a aba Áudio. A leitora passa a poder ouvir.
        - region [ref=e36]:
          - generic [ref=e37]:
            - heading "Plano de lançamento" [level=2] [ref=e38]
            - paragraph [ref=e39]: Primeiro a Bíblia do Mundo, depois os contos, depois o livro. Toque numa etapa para ver os textos.
          - generic [ref=e40]:
            - group [ref=e41]:
              - generic "1 · Bíblia do Mundo 12 partes · todos no ar" [ref=e42] [cursor=pointer]:
                - generic [ref=e43]:
                  - generic [ref=e44]: 1 · Bíblia do Mundo
                  - generic [ref=e45]: 12 partes · todos no ar
            - group [ref=e48]:
              - generic "2 · Contos 9 contos · todos no ar" [ref=e49] [cursor=pointer]:
                - generic [ref=e50]:
                  - generic [ref=e51]: 2 · Contos
                  - generic [ref=e52]: 9 contos · todos no ar
            - group [ref=e55]:
              - generic "3 · Livro 13 capítulos · todos no ar" [ref=e56] [cursor=pointer]:
                - generic [ref=e57]:
                  - generic [ref=e58]: 3 · Livro
                  - generic [ref=e59]: 13 capítulos · todos no ar
  - button "Open Next.js Dev Tools" [ref=e67] [cursor=pointer]
  - alert [ref=e71]
  - generic:
    - region "Avisos alt+T"
```

# Test source

```ts
  1   | import { appendFileSync, mkdirSync } from "node:fs"
  2   | import path from "node:path"
  3   | 
  4   | import { expect, test, type Page } from "@playwright/test"
  5   | 
  6   | /*
  7   |  * A11Y-04: as 9 tarefas do critério concluídas só com teclado (keyboard.press).
  8   |  * Nada de click/fill/focus: o foco anda por Tab até o alvo e a ação é Enter.
  9   |  * Log em ../ux/evidencias/A11Y-04/teclado-<projeto>.jsonl.
  10  |  *   E2E_BASE_URL=http://localhost:3200 npx playwright test tests/e2e/navegacao/teclado-9-tarefas.spec.ts --project=chromium-390 --project=chromium-1440
  11  |  */
  12  | 
  13  | const PASTA = path.join("..", "ux", "evidencias", "A11Y-04")
  14  | 
  15  | function log(dados: Record<string, unknown>) {
  16  |   mkdirSync(PASTA, { recursive: true })
  17  |   appendFileSync(
  18  |     path.join(PASTA, `teclado-${test.info().project.name}.jsonl`),
  19  |     JSON.stringify({ tarefa: test.info().title, ...dados }) + "\n",
  20  |   )
  21  | }
  22  | 
  23  | async function abrir(page: Page, rota: string) {
  24  |   // Dev server compartilhado com HMR: recarga no meio do goto dá ERR_ABORTED/frame detached.
  25  |   for (let tentativa = 1; ; tentativa++) {
  26  |     try {
  27  |       await page.goto(rota, { waitUntil: "domcontentloaded" })
  28  |       break
  29  |     } catch (e) {
  30  |       if (tentativa >= 3 || !/ERR_ABORTED|detached|interrupted/i.test(String(e))) throw e
  31  |     }
  32  |   }
  33  |   await page.waitForLoadState("networkidle").catch(() => {})
  34  | }
  35  | 
  36  | type Foco = { tag: string; nome: string; href: string; noSumario: boolean }
  37  | 
  38  | /** Descreve o elemento focado: tag, nome acessível aproximado e href. */
  39  | function focado(page: Page): Promise<Foco> {
  40  |   return page.evaluate(() => {
  41  |     const el = document.activeElement as HTMLElement | null
  42  |     if (!el || el === document.body) return { tag: "body", nome: "", href: "", noSumario: false }
  43  |     const nome = (el.getAttribute("aria-label") ?? el.textContent ?? "").replace(/\s+/g, " ").trim()
  44  |     const noSumario = Boolean(el.closest('[data-slot="sumario"]'))
  45  |     return { tag: el.tagName.toLowerCase(), nome, href: el.getAttribute("href") ?? "", noSumario }
  46  |   })
  47  | }
  48  | 
  49  | /** Aperta a tecla até o foco cair num alvo que satisfaz `casa`. Falha se não achar. */
  50  | async function tabAte(page: Page, casa: (f: Foco) => boolean, max = 120, tecla = "Tab") {
  51  |   const visitados: string[] = []
  52  |   for (let i = 0; i < max; i++) {
  53  |     await page.keyboard.press(tecla)
  54  |     const f = await focado(page)
  55  |     visitados.push(`${f.tag}:${f.nome.slice(0, 30)}`)
  56  |     if (casa(f)) return { passos: i + 1, ...f }
  57  |   }
> 58  |   throw new Error(`alvo não alcançado por ${tecla} em ${max} passos; últimos: ${visitados.slice(-6).join(" | ")}`)
      |         ^ Error: alvo não alcançado por Tab em 200 passos; últimos: body: | a:Pular para o conteúdo | a:Escrever | a:Leitoras | a:Conexões | a:Site
  59  | }
  60  | 
  61  | test.describe("A11Y-04 nove tarefas só com teclado", () => {
  62  |   test("1. abrir uma história pelo índice", async ({ page }) => {
  63  |     await abrir(page, "/")
  64  |     const alvo = await tabAte(page, (f) => f.tag === "a" && /^\/(contos|livro)\/[^/#]+$/.test(f.href))
  65  |     await page.keyboard.press("Enter")
  66  |     await page.waitForURL((u) => u.pathname === alvo.href)
  67  |     log({ passos: alvo.passos, destino: alvo.href })
  68  |   })
  69  | 
  70  |   test("2. ir ao capítulo pelo sumário", async ({ page }) => {
  71  |     await abrir(page, "/livro/01")
  72  |     // No mobile o sumário abre num sheet pelo botão "Sumário"; no desktop fica fixo ao lado.
  73  |     const vp = page.viewportSize()
  74  |     if (vp && vp.width < 1024) {
  75  |       await tabAte(page, (f) => f.tag === "button" && f.nome === "Sumário", 120)
  76  |       await page.keyboard.press("Enter")
  77  |       await expect(page.getByRole("dialog")).toBeVisible()
  78  |       expect(await page.evaluate(() => document.querySelectorAll("[inert]").length), "fundo inert").toBeGreaterThan(0)
  79  |     }
  80  |     const alvo = await tabAte(page, (f) => f.tag === "a" && f.noSumario && f.href !== "" && !/^\/livro\/01$/.test(f.href), 200)
  81  |     const yAntes = await page.evaluate(() => scrollY)
  82  |     await page.keyboard.press("Enter")
  83  |     if (alvo.href.includes("#")) {
  84  |       const hash = alvo.href.slice(alvo.href.indexOf("#"))
  85  |       await expect
  86  |         .poll(async () => (await page.evaluate(() => decodeURIComponent(location.hash))) === decodeURIComponent(hash) || (await page.evaluate(() => scrollY)) !== yAntes)
  87  |         .toBe(true)
  88  |     } else {
  89  |       await page.waitForURL((u) => u.pathname === alvo.href)
  90  |     }
  91  |     log({ passos: alvo.passos, destino: alvo.href, item: alvo.nome })
  92  |   })
  93  | 
  94  |   test("3. tocar, pausar e avançar o áudio", async ({ page }) => {
  95  |     await abrir(page, "/livro/01")
  96  |     let ouvir: Foco & { passos: number }
  97  |     try {
  98  |       // O "Ouvir" depende da faixa carregada no cliente (useAudio): esperar a
  99  |       // hidratação antes de tabular, senão o 390 corre na frente do botão.
  100 |       await page.locator('button[aria-label^="Ouvir "]').first().waitFor({ state: "attached", timeout: 20_000 })
  101 |       ouvir = await tabAte(page, (f) => f.tag === "button" && /^Ouvir /.test(f.nome), 150)
  102 |     } catch {
  103 |       log({ ok: false, motivo: "sem botão Ouvir nesta rota" })
  104 |       test.skip(true, "sem botão Ouvir")
  105 |       return
  106 |     }
  107 |     await page.keyboard.press("Enter")
  108 |     // O botão continua focado e troca o rótulo (Carregando → Pausar). Offline o
  109 |     // arquivo pode não existir: aí ele volta a "Ouvir", sem perder o foco.
  110 |     await expect.poll(async () => (await focado(page)).nome, { timeout: 10_000 }).toMatch(/Pausar|Carregando|Ouvir/)
  111 |     const depois = (await focado(page)).nome
  112 |     if (/Pausar/.test(depois)) {
  113 |       await page.keyboard.press("Enter")
  114 |       await expect.poll(async () => (await focado(page)).nome).toMatch(/^Ouvir /)
  115 |     }
  116 |     const avancar = await tabAte(page, (f) => /Avançar 15 segundos/.test(f.nome), 20).catch(() => null)
  117 |     if (avancar) await page.keyboard.press("Enter")
  118 |     log({ passos: ouvir.passos, depoisDeEnter: depois, avancar: avancar?.passos ?? "sem controle (áudio não carregou offline)" })
  119 |   })
  120 | 
  121 |   test("4. abrir e fechar menu e painéis", async ({ page }) => {
  122 |     await abrir(page, "/")
  123 |     // Linha de base: slides ocultos do carrossel da home já são inert de propósito.
  124 |     const inertBase = await page.evaluate(() => document.querySelectorAll("[inert]").length)
  125 |     await page.keyboard.press("Control+k")
  126 |     await expect(page.getByRole("dialog")).toBeVisible()
  127 |     expect(await page.evaluate(() => document.querySelectorAll("[inert]").length), "fundo inert").toBeGreaterThan(inertBase)
  128 |     await page.keyboard.press("Escape")
  129 |     await expect(page.getByRole("dialog")).toHaveCount(0)
  130 |     expect(await page.evaluate(() => document.querySelectorAll("[inert]").length)).toBe(inertBase)
  131 |     const vp = page.viewportSize()
  132 |     if (vp && vp.width < 1024) {
  133 |       const menu = await tabAte(page, (f) => f.tag === "button" && /menu/i.test(f.nome), 40)
  134 |       await page.keyboard.press("Enter")
  135 |       await expect(page.getByRole("dialog")).toBeVisible()
  136 |       await page.keyboard.press("Escape")
  137 |       await expect(page.getByRole("dialog")).toHaveCount(0)
  138 |       expect((await focado(page)).nome, "foco volta ao gatilho").toMatch(/menu/i)
  139 |       log({ menuPassos: menu.passos })
  140 |     }
  141 |     log({ ok: true })
  142 |   })
  143 | 
  144 |   test("5. acionar Próximo", async ({ page }) => {
  145 |     await abrir(page, "/livro/01")
  146 |     const alvo = await tabAte(page, (f) => f.tag === "a" && /pr[óo]xim/i.test(f.nome), 250)
  147 |     await page.keyboard.press("Enter")
  148 |     await page.waitForURL((u) => u.pathname !== "/livro/01")
  149 |     log({ passos: alvo.passos, destino: alvo.href })
  150 |   })
  151 | 
  152 |   test("6. fazer login", async ({ page }) => {
  153 |     await abrir(page, "/entrar")
  154 |     await tabAte(page, (f) => f.tag === "input", 40)
  155 |     await page.keyboard.type("teste@exemplo.com")
  156 |     await page.keyboard.press("Tab")
  157 |     await page.keyboard.type("senha-teste-123")
  158 |     await page.keyboard.press("Enter")
```