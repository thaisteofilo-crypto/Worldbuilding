# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\identidade\slots-admin.spec.ts >> IDV-06 troca do slot em ≤3 toques e alt editável
- Location: tests\e2e\identidade\slots-admin.spec.ts:20:5

# Error details

```
Test timeout of 120000ms exceeded.
```

```
Error: locator.tap: Test timeout of 120000ms exceeded.
Call log:
  - waiting for getByRole('link', { name: 'Home do site' }).first()

```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic [ref=e2]:
    - link "Pular para o conteúdo" [ref=e3] [cursor=pointer]:
      - /url: "#admin-conteudo"
    - banner [ref=e4]:
      - generic [ref=e5]:
        - link "Korú, abrir o site" [ref=e6] [cursor=pointer]:
          - /url: /
          - text: Korú
        - navigation "Admin" [ref=e7]:
          - list [ref=e8]:
            - listitem [ref=e9]:
              - link "Início" [ref=e10] [cursor=pointer]:
                - /url: /admin
            - listitem [ref=e12]:
              - link "Leitoras" [ref=e13] [cursor=pointer]:
                - /url: /admin/leitoras
            - listitem [ref=e15]:
              - link "Arquivo" [ref=e16] [cursor=pointer]:
                - /url: /admin/arquivo
    - main [ref=e18]:
      - generic [ref=e19]:
        - link "← Arquivo" [ref=e20] [cursor=pointer]:
          - /url: /admin/arquivo
        - generic [ref=e21]:
          - heading "Imagens" [level=1] [ref=e22]
          - paragraph [ref=e23]: Toque numa imagem para trocar. Sem imagem, o site usa a capa gerada.
        - navigation "Tipos de imagem" [ref=e24]:
          - list [ref=e25]:
            - listitem [ref=e26]:
              - link "Capas dos textos" [ref=e27] [cursor=pointer]:
                - /url: "#img-capa"
            - listitem [ref=e28]:
              - link "Personagens" [ref=e29] [cursor=pointer]:
                - /url: "#img-personagem"
            - listitem [ref=e30]:
              - link "Galeria" [ref=e31] [cursor=pointer]:
                - /url: "#img-galeria"
        - region [ref=e32]:
          - heading [level=2] [ref=e33]:
            - link "Capas dos textos" [ref=e34] [cursor=pointer]:
              - /url: /admin/arquivo/imagens/capa
          - list [ref=e35]:
            - listitem [ref=e36]:
              - generic [ref=e37] [cursor=pointer]:
                - generic [ref=e40]: O que ela é
                - generic [ref=e41]: ": enviar imagem (agora com a capa gerada)"
                - 'button "O que ela é : enviar imagem (agora com a capa gerada)" [ref=e42]'
            - listitem [ref=e43]:
              - generic [ref=e44] [cursor=pointer]:
                - generic [ref=e47]: Manhãs
                - generic [ref=e48]: ": enviar imagem (agora com a capa gerada)"
                - 'button "Manhãs : enviar imagem (agora com a capa gerada)" [ref=e49]'
            - listitem [ref=e50]:
              - generic [ref=e51] [cursor=pointer]:
                - generic [ref=e54]: A cidade
                - generic [ref=e55]: ": enviar imagem (agora com a capa gerada)"
                - 'button "A cidade : enviar imagem (agora com a capa gerada)" [ref=e56]'
            - listitem [ref=e57]:
              - generic [ref=e58] [cursor=pointer]:
                - generic [ref=e61]: A mentira silenciosa
                - generic [ref=e62]: ": enviar imagem (agora com a capa gerada)"
                - 'button "A mentira silenciosa : enviar imagem (agora com a capa gerada)" [ref=e63]'
            - listitem [ref=e64]:
              - generic [ref=e65] [cursor=pointer]:
                - generic [ref=e68]: Entre o lilás e o cinza
                - generic [ref=e69]: ": enviar imagem (agora com a capa gerada)"
                - 'button "Entre o lilás e o cinza : enviar imagem (agora com a capa gerada)" [ref=e70]'
            - listitem [ref=e71]:
              - generic [ref=e72] [cursor=pointer]:
                - generic [ref=e75]: O que a floresta guarda
                - generic [ref=e76]: ": enviar imagem (agora com a capa gerada)"
                - 'button "O que a floresta guarda : enviar imagem (agora com a capa gerada)" [ref=e77]'
            - listitem [ref=e78]:
              - generic [ref=e79] [cursor=pointer]:
                - generic [ref=e82]: O projeto do fim do luto
                - generic [ref=e83]: ": enviar imagem (agora com a capa gerada)"
                - 'button "O projeto do fim do luto : enviar imagem (agora com a capa gerada)" [ref=e84]'
            - listitem [ref=e85]:
              - generic [ref=e86] [cursor=pointer]:
                - generic [ref=e89]: A chuva
                - generic [ref=e90]: ": enviar imagem (agora com a capa gerada)"
                - 'button "A chuva : enviar imagem (agora com a capa gerada)" [ref=e91]'
            - listitem [ref=e92]:
              - generic [ref=e93] [cursor=pointer]:
                - generic [ref=e96]: O limiar como morada
                - generic [ref=e97]: ": enviar imagem (agora com a capa gerada)"
                - 'button "O limiar como morada : enviar imagem (agora com a capa gerada)" [ref=e98]'
            - listitem [ref=e99]:
              - generic [ref=e100] [cursor=pointer]:
                - generic [ref=e103]: A noite antes
                - generic [ref=e104]: ": enviar imagem (agora com a capa gerada)"
                - 'button "A noite antes : enviar imagem (agora com a capa gerada)" [ref=e105]'
            - listitem [ref=e106]:
              - generic [ref=e107] [cursor=pointer]:
                - generic [ref=e110]: O que ela paga
                - generic [ref=e111]: ": enviar imagem (agora com a capa gerada)"
                - 'button "O que ela paga : enviar imagem (agora com a capa gerada)" [ref=e112]'
            - listitem [ref=e113]:
              - generic [ref=e114] [cursor=pointer]:
                - generic [ref=e117]: O retorno
                - generic [ref=e118]: ": enviar imagem (agora com a capa gerada)"
                - 'button "O retorno : enviar imagem (agora com a capa gerada)" [ref=e119]'
            - listitem [ref=e120]:
              - generic [ref=e121] [cursor=pointer]:
                - generic [ref=e124]: Epílogo
                - generic [ref=e125]: ": enviar imagem (agora com a capa gerada)"
                - 'button "Epílogo : enviar imagem (agora com a capa gerada)" [ref=e126]'
            - listitem [ref=e127]:
              - generic [ref=e128] [cursor=pointer]:
                - generic [ref=e131]: Amara · Conto de Origem
                - generic [ref=e132]: ": enviar imagem (agora com a capa gerada)"
                - 'button "Amara · Conto de Origem : enviar imagem (agora com a capa gerada)" [ref=e133]'
            - listitem [ref=e134]:
              - generic [ref=e135] [cursor=pointer]:
                - generic [ref=e138]: Oruku · Conto de Origem
                - generic [ref=e139]: ": enviar imagem (agora com a capa gerada)"
                - 'button "Oruku · Conto de Origem : enviar imagem (agora com a capa gerada)" [ref=e140]'
            - listitem [ref=e141]:
              - generic [ref=e142] [cursor=pointer]:
                - generic [ref=e145]: Beku · Conto de Contexto
                - generic [ref=e146]: ": enviar imagem (agora com a capa gerada)"
                - 'button "Beku · Conto de Contexto : enviar imagem (agora com a capa gerada)" [ref=e147]'
            - listitem [ref=e148]:
              - generic [ref=e149] [cursor=pointer]:
                - generic [ref=e152]: Obaru · Conto de Contexto
                - generic [ref=e153]: ": enviar imagem (agora com a capa gerada)"
                - 'button "Obaru · Conto de Contexto : enviar imagem (agora com a capa gerada)" [ref=e154]'
            - listitem [ref=e155]:
              - generic [ref=e156] [cursor=pointer]:
                - generic [ref=e159]: Kemdi · Conto de Contexto
                - generic [ref=e160]: ": enviar imagem (agora com a capa gerada)"
                - 'button "Kemdi · Conto de Contexto : enviar imagem (agora com a capa gerada)" [ref=e161]'
            - listitem [ref=e162]:
              - generic [ref=e163] [cursor=pointer]:
                - generic [ref=e166]: Temi · Conto de Contexto
                - generic [ref=e167]: ": enviar imagem (agora com a capa gerada)"
                - 'button "Temi · Conto de Contexto : enviar imagem (agora com a capa gerada)" [ref=e168]'
            - listitem [ref=e169]:
              - generic [ref=e170] [cursor=pointer]:
                - generic [ref=e173]: Orike · Conto Especial
                - generic [ref=e174]: ": enviar imagem (agora com a capa gerada)"
                - 'button "Orike · Conto Especial : enviar imagem (agora com a capa gerada)" [ref=e175]'
            - listitem [ref=e176]:
              - generic [ref=e177] [cursor=pointer]:
                - generic [ref=e180]: Temiku · Conto de Origem
                - generic [ref=e181]: ": enviar imagem (agora com a capa gerada)"
                - 'button "Temiku · Conto de Origem : enviar imagem (agora com a capa gerada)" [ref=e182]'
            - listitem [ref=e183]:
              - generic [ref=e184] [cursor=pointer]:
                - generic [ref=e187]: Kairo · Conto de Origem
                - generic [ref=e188]: ": enviar imagem (agora com a capa gerada)"
                - 'button "Kairo · Conto de Origem : enviar imagem (agora com a capa gerada)" [ref=e189]'
            - listitem [ref=e190]:
              - generic [ref=e191] [cursor=pointer]:
                - generic [ref=e194]: Manifesto
                - generic [ref=e195]: ": enviar imagem (agora com a capa gerada)"
                - 'button "Manifesto : enviar imagem (agora com a capa gerada)" [ref=e196]'
            - listitem [ref=e197]:
              - generic [ref=e198] [cursor=pointer]:
                - generic [ref=e201]: Introdução · A Língua de Korú
                - generic [ref=e202]: ": enviar imagem (agora com a capa gerada)"
                - 'button "Introdução · A Língua de Korú : enviar imagem (agora com a capa gerada)" [ref=e203]'
            - listitem [ref=e204]:
              - generic [ref=e205] [cursor=pointer]:
                - generic [ref=e208]: Física · A Natureza do Akwu
                - generic [ref=e209]: ": enviar imagem (agora com a capa gerada)"
                - 'button "Física · A Natureza do Akwu : enviar imagem (agora com a capa gerada)" [ref=e210]'
            - listitem [ref=e211]:
              - generic [ref=e212] [cursor=pointer]:
                - generic [ref=e215]: Geografia · Ikwe e seus Lugares
                - generic [ref=e216]: ": enviar imagem (agora com a capa gerada)"
                - 'button "Geografia · Ikwe e seus Lugares : enviar imagem (agora com a capa gerada)" [ref=e217]'
            - listitem [ref=e218]:
              - generic [ref=e219] [cursor=pointer]:
                - generic [ref=e222]: Ecossistema · O Ciclo da Memória
                - generic [ref=e223]: ": enviar imagem (agora com a capa gerada)"
                - 'button "Ecossistema · O Ciclo da Memória : enviar imagem (agora com a capa gerada)" [ref=e224]'
            - listitem [ref=e225]:
              - generic [ref=e226] [cursor=pointer]:
                - generic [ref=e229]: Criaturas · Os Seres de Korú
                - generic [ref=e230]: ": enviar imagem (agora com a capa gerada)"
                - 'button "Criaturas · Os Seres de Korú : enviar imagem (agora com a capa gerada)" [ref=e231]'
            - listitem [ref=e232]:
              - generic [ref=e233] [cursor=pointer]:
                - generic [ref=e236]: Personagens · Quem Habita
                - generic [ref=e237]: ": enviar imagem (agora com a capa gerada)"
                - 'button "Personagens · Quem Habita : enviar imagem (agora com a capa gerada)" [ref=e238]'
            - listitem [ref=e239]:
              - generic [ref=e240] [cursor=pointer]:
                - generic [ref=e243]: Regras · Os 13 Acordos
                - generic [ref=e244]: ": enviar imagem (agora com a capa gerada)"
                - 'button "Regras · Os 13 Acordos : enviar imagem (agora com a capa gerada)" [ref=e245]'
            - listitem [ref=e246]:
              - generic [ref=e247] [cursor=pointer]:
                - generic [ref=e250]: Cultura · Como se Vive
                - generic [ref=e251]: ": enviar imagem (agora com a capa gerada)"
                - 'button "Cultura · Como se Vive : enviar imagem (agora com a capa gerada)" [ref=e252]'
            - listitem [ref=e253]:
              - generic [ref=e254] [cursor=pointer]:
                - generic [ref=e257]: Linha do Tempo · As Seis Eras
                - generic [ref=e258]: ": enviar imagem (agora com a capa gerada)"
                - 'button "Linha do Tempo · As Seis Eras : enviar imagem (agora com a capa gerada)" [ref=e259]'
            - listitem [ref=e260]:
              - generic [ref=e261] [cursor=pointer]:
                - generic [ref=e264]: Glossário de Korú
                - generic [ref=e265]: ": enviar imagem (agora com a capa gerada)"
                - 'button "Glossário de Korú : enviar imagem (agora com a capa gerada)" [ref=e266]'
            - listitem [ref=e267]:
              - generic [ref=e268] [cursor=pointer]:
                - generic [ref=e271]: Glossário de Lugares
                - generic [ref=e272]: ": enviar imagem (agora com a capa gerada)"
                - 'button "Glossário de Lugares : enviar imagem (agora com a capa gerada)" [ref=e273]'
        - region [ref=e274]:
          - heading [level=2] [ref=e275]:
            - link "Personagens" [ref=e276] [cursor=pointer]:
              - /url: /admin/arquivo/imagens/personagem
          - list [ref=e277]:
            - listitem [ref=e278]:
              - generic [ref=e279] [cursor=pointer]:
                - generic [ref=e282]: Temiku
                - generic [ref=e283]: ": enviar imagem (agora com a capa gerada)"
                - 'button "Temiku : enviar imagem (agora com a capa gerada)" [ref=e284]'
            - listitem [ref=e285]:
              - generic [ref=e286] [cursor=pointer]:
                - generic [ref=e289]: Amara
                - generic [ref=e290]: ": enviar imagem (agora com a capa gerada)"
                - 'button "Amara : enviar imagem (agora com a capa gerada)" [ref=e291]'
            - listitem [ref=e292]:
              - generic [ref=e293] [cursor=pointer]:
                - generic [ref=e296]: Oruku
                - generic [ref=e297]: ": enviar imagem (agora com a capa gerada)"
                - 'button "Oruku : enviar imagem (agora com a capa gerada)" [ref=e298]'
            - listitem [ref=e299]:
              - generic [ref=e300] [cursor=pointer]:
                - generic [ref=e303]: Beku
                - generic [ref=e304]: ": enviar imagem (agora com a capa gerada)"
                - 'button "Beku : enviar imagem (agora com a capa gerada)" [ref=e305]'
            - listitem [ref=e306]:
              - generic [ref=e307] [cursor=pointer]:
                - generic [ref=e310]: Obaru
                - generic [ref=e311]: ": enviar imagem (agora com a capa gerada)"
                - 'button "Obaru : enviar imagem (agora com a capa gerada)" [ref=e312]'
            - listitem [ref=e313]:
              - generic [ref=e314] [cursor=pointer]:
                - generic [ref=e317]: Kemdi
                - generic [ref=e318]: ": enviar imagem (agora com a capa gerada)"
                - 'button "Kemdi : enviar imagem (agora com a capa gerada)" [ref=e319]'
            - listitem [ref=e320]:
              - generic [ref=e321] [cursor=pointer]:
                - generic [ref=e324]: Temi
                - generic [ref=e325]: ": enviar imagem (agora com a capa gerada)"
                - 'button "Temi : enviar imagem (agora com a capa gerada)" [ref=e326]'
            - listitem [ref=e327]:
              - generic [ref=e328] [cursor=pointer]:
                - generic [ref=e331]: Orike
                - generic [ref=e332]: ": enviar imagem (agora com a capa gerada)"
                - 'button "Orike : enviar imagem (agora com a capa gerada)" [ref=e333]'
            - listitem [ref=e334]:
              - generic [ref=e335] [cursor=pointer]:
                - generic [ref=e338]: Kairo
                - generic [ref=e339]: ": enviar imagem (agora com a capa gerada)"
                - 'button "Kairo : enviar imagem (agora com a capa gerada)" [ref=e340]'
        - region [ref=e341]:
          - heading [level=2] [ref=e342]:
            - link "Galeria" [ref=e343] [cursor=pointer]:
              - /url: /admin/arquivo/imagens/galeria
          - list [ref=e344]:
            - listitem [ref=e345]:
              - generic [ref=e346] [cursor=pointer]:
                - generic [ref=e347]: + Adicionar
                - generic [ref=e348]: Nova imagem
                - button "+ Adicionar Nova imagem" [ref=e349]
            - listitem [ref=e350]:
              - generic [ref=e351] [cursor=pointer]:
                - generic [ref=e354]: cena mvsg331t
                - generic [ref=e355]: ": enviar imagem (agora com a capa gerada)"
                - 'button "cena mvsg331t : enviar imagem (agora com a capa gerada)" [ref=e356]'
            - listitem [ref=e357]:
              - generic [ref=e358] [cursor=pointer]:
                - generic [ref=e361]: cena mvsgg8xl
                - generic [ref=e362]: ": enviar imagem (agora com a capa gerada)"
                - 'button "cena mvsgg8xl : enviar imagem (agora com a capa gerada)" [ref=e363]'
  - button "Open Next.js Dev Tools" [ref=e369] [cursor=pointer]:
    - generic [ref=e372]:
      - text: Compiling
      - generic [ref=e373]:
        - generic [ref=e374]: .
        - generic [ref=e375]: .
        - generic [ref=e376]: .
  - alert [ref=e377]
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
     |                             ^ Error: locator.tap: Test timeout of 120000ms exceeded.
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