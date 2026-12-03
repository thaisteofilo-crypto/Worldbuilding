# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\orcamento\orcamento.spec.ts >> Admin >> 16 e 18 · publicar em 3 e desfazer em 1
- Location: tests\e2e\orcamento\orcamento.spec.ts:453:7

# Error details

```
Test timeout of 60000ms exceeded.
```

```
Error: locator.tap: Test timeout of 60000ms exceeded.
Call log:
  - waiting for locator('[data-slot=barra-publicar]').getByRole('button', { name: 'Publicar' })

```

# Page snapshot

```yaml
- generic [active] [ref=f2e1]:
  - generic [ref=f2e2]:
    - link "Pular para o conteúdo" [ref=f2e3] [cursor=pointer]:
      - /url: "#admin-conteudo"
    - banner [ref=f2e4]:
      - generic [ref=f2e5]:
        - link "Korú · início" [ref=f2e6] [cursor=pointer]:
          - /url: /
          - text: Korú
          - generic [ref=f2e7]: · início
        - navigation "Admin" [ref=f2e8]:
          - list [ref=f2e9]:
            - listitem [ref=f2e10]:
              - link "Escrever" [ref=f2e11] [cursor=pointer]:
                - /url: /admin
            - listitem [ref=f2e13]:
              - link "Leitoras" [ref=f2e14] [cursor=pointer]:
                - /url: /admin/leitoras
            - listitem [ref=f2e16]:
              - link "Arquivo" [ref=f2e17] [cursor=pointer]:
                - /url: /admin/arquivo
    - main [ref=f2e19]:
      - status "Carregando" [ref=f2e21]
  - button "Open Next.js Dev Tools" [ref=f2e39] [cursor=pointer]
  - alert [ref=f2e43]
  - generic:
    - region "Avisos alt+T"
```

# Test source

```ts
  1  | import type { Locator, Page } from "@playwright/test"
  2  | 
  3  | import { ehMobile } from "./viewports"
  4  | 
  5  | /*
  6  |  * Orçamento de toques (HEU-04, §4 da matriz). Toda interação de uma tarefa
  7  |  * passa pelo contador; digitação não conta como toque, mas conta como campo.
  8  |  *
  9  |  *   const { toques, campos } = await countTaps(page, async (t) => {
  10 |  *     await t.tocar(page.getByRole("link", { name: "Ler" }))
  11 |  *   })
  12 |  *   expect(toques).toBeLessThanOrEqual(1)
  13 |  */
  14 | 
  15 | export interface Contador {
  16 |   /** Toque/clique num alvo (tap no mobile, click no desktop). */
  17 |   tocar(alvo: Locator): Promise<void>
  18 |   /** Tecla (Enter, Escape...) conta como 1 toque. */
  19 |   tecla(page: Page, tecla: string): Promise<void>
  20 |   /** Preenche um campo: conta 1 campo e 0 toques extras além do foco. */
  21 |   preencher(alvo: Locator, valor: string): Promise<void>
  22 |   readonly toques: number
  23 |   readonly campos: number
  24 | }
  25 | 
  26 | /** `toque`: usa tap() (padrão: viewport < 768, projetos mobile têm hasTouch). */
  27 | export function criarContador(page: Page, opcoes: { toque?: boolean } = {}): Contador {
  28 |   let toques = 0
  29 |   let campos = 0
  30 |   const toque = opcoes.toque ?? ehMobile(page)
  31 |   return {
  32 |     async tocar(alvo) {
  33 |       toques++
> 34 |       if (toque) await alvo.tap()
     |                             ^ Error: locator.tap: Test timeout of 60000ms exceeded.
  35 |       else await alvo.click()
  36 |     },
  37 |     async tecla(p, tecla) {
  38 |       toques++
  39 |       await p.keyboard.press(tecla)
  40 |     },
  41 |     async preencher(alvo, valor) {
  42 |       campos++
  43 |       await alvo.fill(valor)
  44 |     },
  45 |     get toques() {
  46 |       return toques
  47 |     },
  48 |     get campos() {
  49 |       return campos
  50 |     },
  51 |   }
  52 | }
  53 | 
  54 | /** Executa a tarefa e devolve quantos toques e campos ela custou. */
  55 | export async function countTaps(
  56 |   page: Page,
  57 |   tarefa: (t: Contador) => Promise<void>,
  58 |   opcoes: { toque?: boolean } = {}
  59 | ): Promise<{ toques: number; campos: number }> {
  60 |   const contador = criarContador(page, opcoes)
  61 |   await tarefa(contador)
  62 |   return { toques: contador.toques, campos: contador.campos }
  63 | }
  64 | 
```