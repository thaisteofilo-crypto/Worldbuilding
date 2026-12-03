# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\orcamento\orcamento.spec.ts >> Admin >> 23 e 24 · quantas terminaram e onde abandonam a história
- Location: tests\e2e\orcamento\orcamento.spec.ts:558:7

# Error details

```
Error: page.goto: net::ERR_CONNECTION_REFUSED at http://localhost:3200/admin
Call log:
  - navigating to "http://localhost:3200/admin", waiting until "load"

```

# Test source

```ts
  1   | import { appendFileSync, mkdirSync } from "node:fs"
  2   | import path from "node:path"
  3   | 
  4   | import { expect, test, type Locator, type Page } from "@playwright/test"
  5   | 
  6   | import { criarContador, type Contador } from "../_helpers/count-taps"
  7   | import { ehMobile } from "../_helpers/viewports"
  8   | 
  9   | /*
  10  |  * P8 · HEU-04: orçamento de toques das 26 tarefas-chave (§4 da matriz).
  11  |  * Um teste por tarefa, nos 2 viewports (projetos *-390 e *-1440). Cada
  12  |  * medida vai para test-results/orcamento/<projeto>.jsonl; o script
  13  |  * tests/e2e/orcamento/relatorio.mjs junta tudo na tabela de evidência.
  14  |  *
  15  |  * Contagem (§4): toque, clique ou Enter que muda a tela conta 1; digitação
  16  |  * não conta; rolagem não conta. Preparação (criar o rascunho, gravar um
  17  |  * progresso) acontece fora do contador.
  18  |  *
  19  |  * Roda contra `next dev` com KORU_OFFLINE=1 (admin sem login, gravando na
  20  |  * memória do processo) ou contra E2E_BASE_URL. A tarefa 15 (login no admin)
  21  |  * mede contra produção com Supabase (E2E_PRODUCAO=1) e, fora dela, com a
  22  |  * rota de login simulada (o orçamento é de toques, não de autenticação).
  23  |  * No CI (KORU_OFFLINE=1) o seed offline TEM faixa, galeria e admin: ali os
  24  |  * pulos condicionais viram falha, para não mascarar as tarefas 6, 7 e 14.
  25  |  */
  26  | 
  27  | interface Medida {
  28  |   tarefa: number
  29  |   nome: string
  30  |   limite: number
  31  |   medido: number
  32  |   campos: number
  33  | }
  34  | 
  35  | function registrar(projeto: string, m: Medida) {
  36  |   // E2E_ORCAMENTO_DIR: pasta fora de test-results (que outras execuções limpam).
  37  |   const pasta = process.env.E2E_ORCAMENTO_DIR ?? path.join("test-results", "orcamento")
  38  |   mkdirSync(pasta, { recursive: true })
  39  |   appendFileSync(path.join(pasta, `${projeto}.jsonl`), JSON.stringify({ projeto, ...m, em: new Date().toISOString() }) + "\n")
  40  | }
  41  | 
  42  | /** Executa a tarefa, confere o limite do viewport e registra a medida. */
  43  | async function medir(
  44  |   page: Page,
  45  |   tarefa: number,
  46  |   nome: string,
  47  |   limites: { mobile: number; desktop: number },
  48  |   passos: (t: Contador) => Promise<void>,
  49  |   /** Toques fora da página (ex.: escolher o arquivo no seletor do sistema). */
  50  |   foraDaPagina = 0
  51  | ) {
  52  |   const t = criarContador(page)
  53  |   await passos(t)
  54  |   const medido = t.toques + foraDaPagina
  55  |   const limite = ehMobile(page) ? limites.mobile : limites.desktop
  56  |   registrar(test.info().project.name, { tarefa, nome, limite, medido, campos: t.campos })
  57  |   expect(medido, `tarefa ${tarefa} (${nome})`).toBeLessThanOrEqual(limite)
  58  |   return t
  59  | }
  60  | 
  61  | const CORPO = '[data-slot="leitura-corpo"]'
  62  | 
  63  | async function abrirLeitura(page: Page, href: string) {
  64  |   await page.goto(href, { waitUntil: "domcontentloaded" })
  65  |   await expect(page.locator(CORPO)).toBeVisible()
  66  |   await expect.poll(() => page.evaluate(() => document.documentElement.className)).toMatch(/cromo/)
  67  | }
  68  | 
  69  | /** Áudio só existe com faixa publicada (offline: faixa de demonstração). */
  70  | async function exigirAudio(page: Page) {
  71  |   // O player do painel chega por import dinâmico: dá tempo para ele aparecer.
  72  |   await page
  73  |     .getByRole("button", { name: /^Ouvir / })
  74  |     .first()
  75  |     .waitFor({ timeout: 8000 })
  76  |     .catch(() => {})
  77  |   pularOuFalhar((await page.getByRole("button", { name: /^Ouvir / }).count()) === 0, "sem faixa publicada neste servidor")
  78  | }
  79  | 
  80  | /** Admin só abre com sessão (offline libera; produção exige a conta de teste). */
  81  | async function exigirAdmin(page: Page) {
> 82  |   await page.goto("/admin")
      |              ^ Error: page.goto: net::ERR_CONNECTION_REFUSED at http://localhost:3200/admin
  83  |   pularOuFalhar(new URL(page.url()).pathname === "/entrar", "admin exige login neste servidor")
  84  | }
  85  | 
  86  | /**
  87  |  * HEU-04: fora do CI, falta de dado do servidor pula o teste; no CI (seed
  88  |  * offline com faixa, galeria e admin) a falta é defeito e o teste falha.
  89  |  */
  90  | function pularOuFalhar(faltou: boolean, motivo: string) {
  91  |   if (process.env.CI && !process.env.E2E_BASE_URL) {
  92  |     expect(faltou, `seed do CI deveria cobrir: ${motivo}`).toBe(false)
  93  |     return
  94  |   }
  95  |   test.skip(faltou, motivo)
  96  | }
  97  | 
  98  | async function rolarAte(page: Page, n: number) {
  99  |   await page.evaluate((n) => document.getElementById(`p-${n}`)?.scrollIntoView({ block: "start" }), n)
  100 |   await page.waitForTimeout(250)
  101 | }
  102 | 
  103 | /** No mobile a interface some ao rolar para baixo; um toque no centro a traz de volta (não muda a tela). */
  104 | async function trazerInterface(page: Page) {
  105 |   if (!ehMobile(page)) return
  106 |   await page.evaluate(() => {
  107 |     window.dispatchEvent(new Event("touchmove"))
  108 |     window.scrollBy(0, -40)
  109 |   })
  110 |   await page.waitForTimeout(400)
  111 | }
  112 | 
  113 | async function semRolagem(page: Page) {
  114 |   expect(await page.evaluate(() => window.scrollY), "a tarefa exige 0 rolagem").toBe(0)
  115 | }
  116 | 
  117 | /** Painel de leitura visível: sheet (mobile) ou lateral (desktop). */
  118 | function painel(page: Page): Locator {
  119 |   return ehMobile(page) ? page.getByRole("dialog") : page.locator("aside").first()
  120 | }
  121 | 
  122 | async function abrirPainelSeMobile(page: Page, t: Contador) {
  123 |   if (!ehMobile(page)) return
  124 |   await trazerInterface(page)
  125 |   await t.tocar(page.getByRole("button", { name: "Sumário" }))
  126 |   await expect(page.getByRole("dialog")).toBeVisible()
  127 | }
  128 | 
  129 | /* ─── Leitora ─────────────────────────────────────────────────────── */
  130 | 
  131 | /** Índice do primeiro parágrafo do texto visível abaixo do cabeçalho. */
  132 | async function paragrafoNoTopo(page: Page): Promise<number> {
  133 |   return page.evaluate(() => {
  134 |     const ps = Array.from(document.querySelectorAll<HTMLElement>('p[id^="p-"]'))
  135 |     const header = document.querySelector<HTMLElement>('[data-slot="site-header"]')
  136 |     const limite = header ? Math.max(0, header.getBoundingClientRect().bottom) : 0
  137 |     return ps.findIndex((p) => p.getBoundingClientRect().bottom > limite)
  138 |   })
  139 | }
  140 | 
  141 | test.describe("Leitora", () => {
  142 |   // Uma tarefa por vez: o orçamento mede toques, e o dev server compartilhado
  143 |   // entre workers deixava 2 e 12 instáveis (HEU-04).
  144 |   test.describe.configure({ mode: "default" })
  145 | 
  146 |   test("1 · primeira leitura até o 1º parágrafo do cap. 1", async ({ page }) => {
  147 |     await page.goto("/")
  148 |     await page.waitForLoadState("networkidle")
  149 |     await semRolagem(page)
  150 |     const t = await medir(page, 1, "primeira leitura", { mobile: 1, desktop: 1 }, async (t) => {
  151 |       await t.tocar(page.getByRole("link", { name: "Começar a ler", exact: true }))
  152 |     })
  153 |     await page.waitForURL(/\/livro\/01/)
  154 |     await expect(page.locator(`${CORPO} p`).first()).toBeInViewport()
  155 |     expect(t.campos).toBe(0)
  156 |     expect(page.url()).not.toContain("/entrar")
  157 |   })
  158 | 
  159 |   test("2 · retomar no parágrafo exato", async ({ page }) => {
  160 |     await page.addInitScript(() => {
  161 |       const p = { slug: "livro/03", paragrafo: "p-12", pct: 0.3, audioT: null, atualizadoEm: new Date().toISOString() }
  162 |       localStorage.setItem("koru:leitura:v1", JSON.stringify({ [p.slug]: p }))
  163 |     })
  164 |     await page.goto("/")
  165 |     await page.waitForLoadState("networkidle")
  166 |     await semRolagem(page)
  167 |     await medir(page, 2, "retomar", { mobile: 1, desktop: 1 }, async (t) => {
  168 |       await t.tocar(page.getByRole("link", { name: /^Continuar: / }))
  169 |     })
  170 |     await page.waitForURL(/\/livro\/03#p-12/)
  171 |     // A restauração espera o texto e a fonte; com o servidor de dev ocupado
  172 |     // isso passa de 10s, então o prazo aqui é maior (HEU-04).
  173 |     await expect(page.locator("#p-12")).toBeInViewport({ timeout: 25_000 })
  174 |   })
  175 | 
  176 |   test("3 · ir ao próximo texto a partir do fim", async ({ page }) => {
  177 |     await abrirLeitura(page, "/livro/12")
  178 |     const proximo = page.locator('[data-slot="proximo"]')
  179 |     await proximo.scrollIntoViewIfNeeded()
  180 |     await medir(page, 3, "próximo texto", { mobile: 1, desktop: 1 }, async (t) => {
  181 |       await t.tocar(proximo)
  182 |     })
```