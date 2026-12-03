# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\orcamento\orcamento.spec.ts >> Leitora >> 5 · ajustar o tamanho do texto
- Location: tests\e2e\orcamento\orcamento.spec.ts:207:7

# Error details

```
Error: page.goto: net::ERR_ABORTED; maybe frame was detached?
Call log:
  - navigating to "http://localhost:3200/contos/amara", waiting until "domcontentloaded"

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
  63  | /** HEU-04: no dev, a 1ª visita a uma rota compila sob demanda (17–19 s). */
  64  | const NAVEGACAO_DEV_MS = 45_000
  65  | 
  66  | async function abrirLeitura(page: Page, href: string) {
> 67  |   await page.goto(href, { waitUntil: "domcontentloaded", timeout: NAVEGACAO_DEV_MS })
      |              ^ Error: page.goto: net::ERR_ABORTED; maybe frame was detached?
  68  |   // O texto visível basta: a classe do cromo depende da hidratação e
  69  |   // estourava 10 s no dev sem mudar nada para a leitora.
  70  |   await expect(page.locator(`${CORPO} p`).first()).toBeVisible({ timeout: NAVEGACAO_DEV_MS })
  71  | }
  72  | 
  73  | /** Áudio só existe com faixa publicada (offline: faixa de demonstração). */
  74  | async function exigirAudio(page: Page) {
  75  |   // O player do painel chega por import dinâmico: dá tempo para ele aparecer.
  76  |   await page
  77  |     .getByRole("button", { name: /^Ouvir / })
  78  |     .first()
  79  |     .waitFor({ timeout: 8000 })
  80  |     .catch(() => {})
  81  |   pularOuFalhar((await page.getByRole("button", { name: /^Ouvir / }).count()) === 0, "sem faixa publicada neste servidor")
  82  | }
  83  | 
  84  | /** Admin só abre com sessão (offline libera; produção exige a conta de teste). */
  85  | async function exigirAdmin(page: Page) {
  86  |   await page.goto("/admin")
  87  |   pularOuFalhar(new URL(page.url()).pathname === "/entrar", "admin exige login neste servidor")
  88  | }
  89  | 
  90  | /**
  91  |  * HEU-04: fora do CI, falta de dado do servidor pula o teste; no CI (seed
  92  |  * offline com faixa, galeria e admin) a falta é defeito e o teste falha.
  93  |  */
  94  | function pularOuFalhar(faltou: boolean, motivo: string) {
  95  |   if (process.env.CI && !process.env.E2E_BASE_URL) {
  96  |     expect(faltou, `seed do CI deveria cobrir: ${motivo}`).toBe(false)
  97  |     return
  98  |   }
  99  |   test.skip(faltou, motivo)
  100 | }
  101 | 
  102 | async function rolarAte(page: Page, n: number) {
  103 |   await page.evaluate((n) => document.getElementById(`p-${n}`)?.scrollIntoView({ block: "start" }), n)
  104 |   await page.waitForTimeout(250)
  105 | }
  106 | 
  107 | /** No mobile a interface some ao rolar para baixo; um toque no centro a traz de volta (não muda a tela). */
  108 | async function trazerInterface(page: Page) {
  109 |   if (!ehMobile(page)) return
  110 |   await page.evaluate(() => {
  111 |     window.dispatchEvent(new Event("touchmove"))
  112 |     window.scrollBy(0, -40)
  113 |   })
  114 |   await page.waitForTimeout(400)
  115 | }
  116 | 
  117 | async function semRolagem(page: Page) {
  118 |   expect(await page.evaluate(() => window.scrollY), "a tarefa exige 0 rolagem").toBe(0)
  119 | }
  120 | 
  121 | /** Painel de leitura visível: sheet (mobile) ou lateral (desktop). */
  122 | function painel(page: Page): Locator {
  123 |   return ehMobile(page) ? page.getByRole("dialog") : page.locator("aside").first()
  124 | }
  125 | 
  126 | async function abrirPainelSeMobile(page: Page, t: Contador) {
  127 |   if (!ehMobile(page)) return
  128 |   await trazerInterface(page)
  129 |   await t.tocar(page.getByRole("button", { name: "Sumário" }))
  130 |   await expect(page.getByRole("dialog")).toBeVisible()
  131 | }
  132 | 
  133 | /* ─── Leitora ─────────────────────────────────────────────────────── */
  134 | 
  135 | /** Índice do primeiro parágrafo do texto visível abaixo do cabeçalho. */
  136 | async function paragrafoNoTopo(page: Page): Promise<number> {
  137 |   return page.evaluate(() => {
  138 |     const ps = Array.from(document.querySelectorAll<HTMLElement>('p[id^="p-"]'))
  139 |     const header = document.querySelector<HTMLElement>('[data-slot="site-header"]')
  140 |     const limite = header ? Math.max(0, header.getBoundingClientRect().bottom) : 0
  141 |     return ps.findIndex((p) => p.getBoundingClientRect().bottom > limite)
  142 |   })
  143 | }
  144 | 
  145 | test.describe("Leitora", () => {
  146 |   // Uma tarefa por vez: o orçamento mede toques, e o dev server compartilhado
  147 |   // entre workers deixava 2 e 12 instáveis (HEU-04).
  148 |   test.describe.configure({ mode: "default" })
  149 | 
  150 |   test("1 · primeira leitura até o 1º parágrafo do cap. 1", async ({ page }) => {
  151 |     await page.goto("/", { timeout: NAVEGACAO_DEV_MS })
  152 |     await page.waitForLoadState("networkidle")
  153 |     await semRolagem(page)
  154 |     // Abaixo de 768px o "Começar a ler" do carrossel fica fora da vista; o
  155 |     // atalho da 1ª dobra é "Ir direto ao Livro" (LEI-01).
  156 |     const rotulo = (page.viewportSize()?.width ?? 0) < 768 ? "Ir direto ao Livro" : "Começar a ler"
  157 |     const t = await medir(page, 1, "primeira leitura", { mobile: 1, desktop: 1 }, async (t) => {
  158 |       await t.tocar(page.getByRole("link", { name: rotulo, exact: true }))
  159 |     })
  160 |     await page.waitForURL(/\/livro\/01/, { timeout: NAVEGACAO_DEV_MS })
  161 |     await expect(page.locator(`${CORPO} p`).first()).toBeInViewport()
  162 |     expect(t.campos).toBe(0)
  163 |     expect(page.url()).not.toContain("/entrar")
  164 |   })
  165 | 
  166 |   test("2 · retomar no parágrafo exato", async ({ page }) => {
  167 |     await page.addInitScript(() => {
```