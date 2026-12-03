# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\orcamento\orcamento.spec.ts >> Leitora >> 1 · primeira leitura até o 1º parágrafo do cap. 1
- Location: tests\e2e\orcamento\orcamento.spec.ts:146:7

# Error details

```
Test timeout of 60000ms exceeded.
```

```
Error: page.waitForURL: Test timeout of 60000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
============================================================
```

# Page snapshot

```yaml
- generic [ref=e1]:
  - link "Pular para o texto" [ref=e2] [cursor=pointer]:
    - /url: "#conteudo"
  - banner [ref=e3]:
    - generic [ref=e4]:
      - button "Menu" [ref=e6]
      - link "Korú · início" [ref=e10] [cursor=pointer]:
        - /url: /
        - text: Korú
        - generic [ref=e11]: · início
      - link "Entrar" [ref=e13] [cursor=pointer]:
        - /url: /entrar
  - main [ref=e15]:
    - generic [ref=e17]:
      - region [ref=e18]:
        - heading "Korú" [level=1] [ref=e19]
        - paragraph [ref=e20]: Um mundo cuja física é feita de memória.
        - link "Ir direto ao Livro" [ref=e21] [cursor=pointer]:
          - /url: /livro/01
        - region "Obras de Korú" [ref=e24]:
          - generic [ref=e25]:
            - 'group "1 de 4: As regras" [ref=e26]':
              - generic [ref=e28]:
                - paragraph [ref=e29]: Mundo
                - heading "As regras" [level=2] [ref=e30]
                - paragraph [ref=e31]: Os treze acordos com o mundo, e o que acontece quando um deles se quebra.
                - generic [ref=e32]:
                  - link "Começar pelo Mundo" [ref=e33] [cursor=pointer]:
                    - /url: /mundo
                  - button "Ouvir as regras" [ref=e34]
            - 'group "2 de 4: A Bíblia de Korú" [ref=e36]':
              - generic [ref=e38]:
                - paragraph [ref=e39]: Bíblia
                - heading "A Bíblia de Korú" [level=2] [ref=e40]
                - paragraph [ref=e41]: "Partes 00 a 08: a língua, a física, a geografia, o ciclo da memória e as seis eras."
                - link "Ler" [ref=e43] [cursor=pointer]:
                  - /url: /biblia/parte-00
            - 'group "3 de 4: Nove personagens" [ref=e45]':
              - generic [ref=e47]:
                - paragraph [ref=e48]: Contos
                - heading "Nove personagens" [level=2] [ref=e49]
                - paragraph [ref=e50]: Um conto para cada um deles, escrito do lugar onde a memória pesa.
                - link "Ver os personagens" [ref=e52] [cursor=pointer]:
                  - /url: /mundo#personagens
            - 'group "4 de 4: A História de Temiku" [ref=e56]':
              - generic [ref=e58]:
                - paragraph [ref=e59]: Livro
                - heading "A História de Temiku" [level=2] [ref=e60]
                - paragraph [ref=e61]: Doze capítulos e um epílogo.
                - link "Começar a ler" [active] [ref=e63] [cursor=pointer]:
                  - /url: /livro/01
          - generic [ref=e67]:
            - list "Escolher obra" [ref=e68]:
              - listitem [ref=e69]:
                - button "As regras" [ref=e70]
              - listitem [ref=e72]:
                - button "A Bíblia de Korú" [ref=e73]
              - listitem [ref=e75]:
                - button "Nove personagens" [ref=e76]
              - listitem [ref=e78]:
                - button "A História de Temiku" [ref=e79]
            - generic [ref=e81]:
              - button "Obra anterior" [ref=e82]
              - button "Próxima obra" [disabled] [ref=e85]
          - paragraph [ref=e88]: A História de Temiku, 4 de 4
      - generic [ref=e89]:
        - region [ref=e90]:
          - heading "Comece por aqui" [level=2] [ref=e91]
          - list [ref=e92]:
            - listitem [ref=e93]:
              - link "Mundo · as regras" [ref=e94] [cursor=pointer]:
                - /url: /mundo
            - listitem [ref=e102]:
              - link "Bíblia" [ref=e103] [cursor=pointer]:
                - /url: /biblia/parte-00
            - listitem [ref=e111]:
              - link "Personagens e contos , com Temiku e Amara" [ref=e112] [cursor=pointer]:
                - /url: /mundo#personagens
                - generic [ref=e118]: Personagens e contos
                - generic [ref=e120]: ", com Temiku e Amara"
            - listitem [ref=e121]:
              - link "Livro" [ref=e122] [cursor=pointer]:
                - /url: /livro/01
        - region [ref=e131]:
          - generic [ref=e132]:
            - paragraph [ref=e133]: Bíblia do Mundo
            - generic [ref=e134]:
              - heading "O arquivo vivo" [level=2] [ref=e135]
              - generic [aria-hidden] [ref=e137]:
                - button [disabled] [ref=e138]:
                  - generic [ref=e141]: Anteriores
                - button [ref=e142]:
                  - generic [ref=e145]: Próximos
            - paragraph [ref=e146]: "A bíblia é a fundação. Aqui o mundo se explica por dentro: a física da memória, os ciclos de luz, as criaturas que habitam o Akwu. Comece por aqui se quiser saber em que terreno está pisando."
          - list [ref=e147]:
            - listitem [ref=e148]:
              - link "Manifesto Bíblia" [ref=e149] [cursor=pointer]:
                - /url: /biblia/manifesto
                - heading "Manifesto" [level=3] [ref=e152]
                - paragraph [ref=e155]:
                  - generic [ref=e158]: Bíblia
            - listitem [ref=e159]:
              - link "Introdução · A Língua de Korú Bíblia" [ref=e160] [cursor=pointer]:
                - /url: /biblia/parte-00
                - heading "Introdução · A Língua de Korú" [level=3] [ref=e163]
                - paragraph [ref=e166]:
                  - generic [ref=e169]: Bíblia
            - listitem [ref=e170]:
              - link "Física · A Natureza do Akwu Bíblia" [ref=e171] [cursor=pointer]:
                - /url: /biblia/parte-01
                - heading "Física · A Natureza do Akwu" [level=3] [ref=e174]
                - paragraph [ref=e177]:
                  - generic [ref=e180]: Bíblia
            - listitem [ref=e181]:
              - link "Geografia · Ikwe e seus Lugares Bíblia" [ref=e182] [cursor=pointer]:
                - /url: /biblia/parte-02
                - heading "Geografia · Ikwe e seus Lugares" [level=3] [ref=e185]
                - paragraph [ref=e188]:
                  - generic [ref=e191]: Bíblia
            - listitem [ref=e192]:
              - link "Ecossistema · O Ciclo da Memória Bíblia" [ref=e193] [cursor=pointer]:
                - /url: /biblia/parte-03
                - heading "Ecossistema · O Ciclo da Memória" [level=3] [ref=e196]
                - paragraph [ref=e199]:
                  - generic [ref=e202]: Bíblia
            - listitem [ref=e203]:
              - link "Criaturas · Os Seres de Korú Bíblia" [ref=e204] [cursor=pointer]:
                - /url: /biblia/parte-04
                - heading "Criaturas · Os Seres de Korú" [level=3] [ref=e207]
                - paragraph [ref=e210]:
                  - generic [ref=e213]: Bíblia
            - listitem [ref=e214]:
              - link "Personagens · Quem Habita Bíblia" [ref=e215] [cursor=pointer]:
                - /url: /biblia/parte-05
                - heading "Personagens · Quem Habita" [level=3] [ref=e218]
                - paragraph [ref=e221]:
                  - generic [ref=e224]: Bíblia
            - listitem [ref=e225]:
              - link "Regras · Os 13 Acordos Bíblia" [ref=e226] [cursor=pointer]:
                - /url: /biblia/parte-06
                - heading "Regras · Os 13 Acordos" [level=3] [ref=e229]
                - paragraph [ref=e232]:
                  - generic [ref=e235]: Bíblia
            - listitem [ref=e236]:
              - link "Cultura · Como se Vive Bíblia" [ref=e237] [cursor=pointer]:
                - /url: /biblia/parte-07
                - heading "Cultura · Como se Vive" [level=3] [ref=e240]
                - paragraph [ref=e243]:
                  - generic [ref=e246]: Bíblia
            - listitem [ref=e247]:
              - link "Linha do Tempo · As Seis Eras Bíblia" [ref=e248] [cursor=pointer]:
                - /url: /biblia/parte-08
                - heading "Linha do Tempo · As Seis Eras" [level=3] [ref=e251]
                - paragraph [ref=e254]:
                  - generic [ref=e257]: Bíblia
            - listitem [ref=e258]:
              - link "Glossário de Korú Bíblia" [ref=e259] [cursor=pointer]:
                - /url: /biblia/glossario-de-koru
                - heading "Glossário de Korú" [level=3] [ref=e262]
                - paragraph [ref=e265]:
                  - generic [ref=e268]: Bíblia
            - listitem [ref=e269]:
              - link "Glossário de Lugares Bíblia" [ref=e270] [cursor=pointer]:
                - /url: /biblia/glossario-de-lugares
                - heading "Glossário de Lugares" [level=3] [ref=e273]
                - paragraph [ref=e276]:
                  - generic [ref=e279]: Bíblia
        - region [ref=e281]:
          - generic [ref=e282]:
            - paragraph [ref=e283]: Personagens
            - generic [ref=e284]:
              - heading "Os seres do Akwu" [level=2] [ref=e285]
              - generic [aria-hidden] [ref=e287]:
                - button [disabled] [ref=e288]:
                  - generic [ref=e291]: Anteriores
                - button [ref=e292]:
                  - generic [ref=e295]: Próximos
            - paragraph [ref=e296]: "Os personagens são as ressonâncias do mundo. Amara, Oruku, Temiku, Beku: cada um carrega uma frequência, uma falha, um eco. Conheça-os antes de entrar nas histórias."
          - list [ref=e297]:
            - listitem [ref=e298]:
              - link "Temiku Personagem" [ref=e299] [cursor=pointer]:
                - /url: /personagens/temiku
                - heading "Temiku" [level=3] [ref=e302]
                - paragraph [ref=e305]:
                  - generic [ref=e308]: Personagem
            - listitem [ref=e309]:
              - link "Amara Personagem" [ref=e310] [cursor=pointer]:
                - /url: /personagens/amara
                - heading "Amara" [level=3] [ref=e313]
                - paragraph [ref=e316]:
                  - generic [ref=e319]: Personagem
            - listitem [ref=e320]:
              - link "Oruku Personagem" [ref=e321] [cursor=pointer]:
                - /url: /personagens/oruku
                - heading "Oruku" [level=3] [ref=e324]
                - paragraph [ref=e327]:
                  - generic [ref=e330]: Personagem
            - listitem [ref=e331]:
              - link "Beku Personagem" [ref=e332] [cursor=pointer]:
                - /url: /personagens/beku
                - heading "Beku" [level=3] [ref=e335]
                - paragraph [ref=e338]:
                  - generic [ref=e341]: Personagem
            - listitem [ref=e342]:
              - link "Obaru Personagem" [ref=e343] [cursor=pointer]:
                - /url: /personagens/obaru
                - heading "Obaru" [level=3] [ref=e346]
                - paragraph [ref=e349]:
                  - generic [ref=e352]: Personagem
            - listitem [ref=e353]:
              - link "Kemdi Personagem" [ref=e354] [cursor=pointer]:
                - /url: /personagens/kemdi
                - heading "Kemdi" [level=3] [ref=e357]
                - paragraph [ref=e360]:
                  - generic [ref=e363]: Personagem
            - listitem [ref=e364]:
              - link "Temi Personagem" [ref=e365] [cursor=pointer]:
                - /url: /personagens/temi
                - heading "Temi" [level=3] [ref=e368]
                - paragraph [ref=e371]:
                  - generic [ref=e374]: Personagem
            - listitem [ref=e375]:
              - link "Orike Personagem" [ref=e376] [cursor=pointer]:
                - /url: /personagens/orike
                - heading "Orike" [level=3] [ref=e379]
                - paragraph [ref=e382]:
                  - generic [ref=e385]: Personagem
            - listitem [ref=e386]:
              - link "Kairo Personagem" [ref=e387] [cursor=pointer]:
                - /url: /personagens/kairo
                - heading "Kairo" [level=3] [ref=e390]
                - paragraph [ref=e393]:
                  - generic [ref=e396]: Personagem
        - region [ref=e398]:
          - generic [ref=e399]:
            - paragraph [ref=e400]: Contos
            - generic [ref=e401]:
              - heading "Vozes do Akwu" [level=2] [ref=e402]
              - generic [aria-hidden] [ref=e404]:
                - button [disabled] [ref=e405]:
                  - generic [ref=e408]: Anteriores
                - button [ref=e409]:
                  - generic [ref=e412]: Próximos
            - paragraph [ref=e413]: "Cada conto é um corte rente: uma cena, uma decisão, uma perda. Pequenos textos literários que mostram o mundo por dentro de quem o vive. Comece por Amara e siga na ordem, ou escolha o nome que te chamar."
          - list [ref=e414]:
            - listitem [ref=e415]:
              - link "Amara Conto de origem" [ref=e416] [cursor=pointer]:
                - /url: /contos/amara
                - heading "Amara" [level=3] [ref=e419]
                - paragraph [ref=e422]:
                  - generic [ref=e425]: Conto de origem
            - listitem [ref=e426]:
              - link "Oruku Conto de origem" [ref=e427] [cursor=pointer]:
                - /url: /contos/oruku
                - heading "Oruku" [level=3] [ref=e430]
                - paragraph [ref=e433]:
                  - generic [ref=e436]: Conto de origem
            - listitem [ref=e437]:
              - link "Beku Conto de contexto" [ref=e438] [cursor=pointer]:
                - /url: /contos/beku
                - heading "Beku" [level=3] [ref=e441]
                - paragraph [ref=e444]:
                  - generic [ref=e447]: Conto de contexto
            - listitem [ref=e448]:
              - link "Obaru Conto de contexto" [ref=e449] [cursor=pointer]:
                - /url: /contos/obaru
                - heading "Obaru" [level=3] [ref=e452]
                - paragraph [ref=e455]:
                  - generic [ref=e458]: Conto de contexto
            - listitem [ref=e459]:
              - link "Kemdi Conto de contexto" [ref=e460] [cursor=pointer]:
                - /url: /contos/kemdi
                - heading "Kemdi" [level=3] [ref=e463]
                - paragraph [ref=e466]:
                  - generic [ref=e469]: Conto de contexto
            - listitem [ref=e470]:
              - link "Temi Conto de contexto" [ref=e471] [cursor=pointer]:
                - /url: /contos/temi
                - heading "Temi" [level=3] [ref=e474]
                - paragraph [ref=e477]:
                  - generic [ref=e480]: Conto de contexto
            - listitem [ref=e481]:
              - link "Orike Conto especial" [ref=e482] [cursor=pointer]:
                - /url: /contos/orike
                - heading "Orike" [level=3] [ref=e485]
                - paragraph [ref=e488]:
                  - generic [ref=e491]: Conto especial
            - listitem [ref=e492]:
              - link "Temiku Conto de origem" [ref=e493] [cursor=pointer]:
                - /url: /contos/temiku
                - heading "Temiku" [level=3] [ref=e496]
                - paragraph [ref=e499]:
                  - generic [ref=e502]: Conto de origem
            - listitem [ref=e503]:
              - link "Kairo Conto de origem" [ref=e504] [cursor=pointer]:
                - /url: /contos/kairo
                - heading "Kairo" [level=3] [ref=e507]
                - paragraph [ref=e510]:
                  - generic [ref=e513]: Conto de origem
        - region [ref=e515]:
          - generic [ref=e518]:
            - paragraph [ref=e519]: Livro
            - generic [ref=e520]:
              - heading "O Peso da Luz" [level=2] [ref=e521]
              - generic [aria-hidden] [ref=e523]:
                - button [disabled] [ref=e524]:
                  - generic [ref=e527]: Anteriores
                - button [ref=e528]:
                  - generic [ref=e531]: Próximos
            - paragraph [ref=e532]: A história de Temiku, em capítulos. O fio longo do mundo, do início ao fim, sem atalho. Leia depois dos contos, ou antes, se preferir o caminho largo primeiro.
          - list [ref=e533]:
            - listitem [ref=e534]:
              - link "O que ela é Capítulo 01" [ref=e535] [cursor=pointer]:
                - /url: /livro/01
                - heading "O que ela é" [level=3] [ref=e538]
                - paragraph [ref=e541]:
                  - generic [ref=e544]: Capítulo 01
            - listitem [ref=e545]:
              - link "Manhãs Capítulo 02" [ref=e546] [cursor=pointer]:
                - /url: /livro/02
                - heading "Manhãs" [level=3] [ref=e549]
                - paragraph [ref=e552]:
                  - generic [ref=e555]: Capítulo 02
            - listitem [ref=e556]:
              - link "A cidade Capítulo 03" [ref=e557] [cursor=pointer]:
                - /url: /livro/03
                - heading "A cidade" [level=3] [ref=e560]
                - paragraph [ref=e563]:
                  - generic [ref=e566]: Capítulo 03
            - listitem [ref=e567]:
              - link "A mentira silenciosa Capítulo 04" [ref=e568] [cursor=pointer]:
                - /url: /livro/04
                - heading "A mentira silenciosa" [level=3] [ref=e571]
                - paragraph [ref=e574]:
                  - generic [ref=e577]: Capítulo 04
            - listitem [ref=e578]:
              - link "Entre o lilás e o cinza Capítulo 05" [ref=e579] [cursor=pointer]:
                - /url: /livro/05
                - heading "Entre o lilás e o cinza" [level=3] [ref=e582]
                - paragraph [ref=e585]:
                  - generic [ref=e588]: Capítulo 05
            - listitem [ref=e589]:
              - link "O que a floresta guarda Capítulo 06" [ref=e590] [cursor=pointer]:
                - /url: /livro/06
                - heading "O que a floresta guarda" [level=3] [ref=e593]
                - paragraph [ref=e596]:
                  - generic [ref=e599]: Capítulo 06
            - listitem [ref=e600]:
              - link "O projeto do fim do luto Capítulo 07" [ref=e601] [cursor=pointer]:
                - /url: /livro/07
                - heading "O projeto do fim do luto" [level=3] [ref=e604]
                - paragraph [ref=e607]:
                  - generic [ref=e610]: Capítulo 07
            - listitem [ref=e611]:
              - link "A chuva Capítulo 08" [ref=e612] [cursor=pointer]:
                - /url: /livro/08
                - heading "A chuva" [level=3] [ref=e615]
                - paragraph [ref=e618]:
                  - generic [ref=e621]: Capítulo 08
            - listitem [ref=e622]:
              - link "O limiar como morada Capítulo 09" [ref=e623] [cursor=pointer]:
                - /url: /livro/09
                - heading "O limiar como morada" [level=3] [ref=e626]
                - paragraph [ref=e629]:
                  - generic [ref=e632]: Capítulo 09
            - listitem [ref=e633]:
              - link "A noite antes Capítulo 10" [ref=e634] [cursor=pointer]:
                - /url: /livro/10
                - heading "A noite antes" [level=3] [ref=e637]
                - paragraph [ref=e640]:
                  - generic [ref=e643]: Capítulo 10
            - listitem [ref=e644]:
              - link "O que ela paga Capítulo 11" [ref=e645] [cursor=pointer]:
                - /url: /livro/11
                - heading "O que ela paga" [level=3] [ref=e648]
                - paragraph [ref=e651]:
                  - generic [ref=e654]: Capítulo 11
            - listitem [ref=e655]:
              - link "O retorno Capítulo 12" [ref=e656] [cursor=pointer]:
                - /url: /livro/12
                - heading "O retorno" [level=3] [ref=e659]
                - paragraph [ref=e662]:
                  - generic [ref=e665]: Capítulo 12
            - listitem [ref=e666]:
              - link "Epílogo Epílogo" [ref=e667] [cursor=pointer]:
                - /url: /livro/epilogo
                - heading "Epílogo" [level=3] [ref=e670]
                - paragraph [ref=e673]:
                  - generic [ref=e676]: Epílogo
  - contentinfo [ref=e677]:
    - generic [ref=e678]:
      - link "Korú" [ref=e679] [cursor=pointer]:
        - /url: /
      - paragraph [ref=e680]: Um mundo cuja física é baseada em memória.
  - button "Open Next.js Dev Tools" [ref=e686] [cursor=pointer]:
    - generic [ref=e689]:
      - text: Rendering
      - generic [ref=e690]:
        - generic [ref=e691]: .
        - generic [ref=e692]: .
        - generic [ref=e693]: .
  - alert [ref=e694]
  - generic:
    - region "Avisos alt+T"
```

# Test source

```ts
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
  82  |   await page.goto("/admin")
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
> 153 |     await page.waitForURL(/\/livro\/01/)
      |                ^ Error: page.waitForURL: Test timeout of 60000ms exceeded.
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
  183 |     await expect(page).toHaveURL(/\/livro\/epilogo$/)
  184 |   })
  185 | 
  186 |   test("4 · ir à seção N a partir do meio do texto", async ({ page }) => {
  187 |     await abrirLeitura(page, "/contos/amara")
  188 |     await rolarAte(page, 8)
  189 |     await medir(page, 4, "seção N", { mobile: 2, desktop: 1 }, async (t) => {
  190 |       await abrirPainelSeMobile(page, t)
  191 |       await t.tocar(painel(page).getByRole("navigation", { name: "Sumário" }).getByRole("link", { name: /^IV\./ }))
  192 |     })
  193 |     await expect
  194 |       .poll(() => page.evaluate(() => document.getElementById("iv-o-que-chegou-perto-sem-chegar")!.getBoundingClientRect().top), {
  195 |         timeout: 3000,
  196 |       })
  197 |       .toBeLessThan(140)
  198 |   })
  199 | 
  200 |   test("5 · ajustar o tamanho do texto", async ({ page }) => {
  201 |     await abrirLeitura(page, "/contos/amara")
  202 |     await rolarAte(page, 8)
  203 |     const tamanho = () => page.locator(`${CORPO} p`).first().evaluate((p) => parseFloat(getComputedStyle(p).fontSize))
  204 |     const antes = await tamanho()
  205 |     await medir(page, 5, "tamanho do texto", { mobile: 2, desktop: 2 }, async (t) => {
  206 |       await abrirPainelSeMobile(page, t)
  207 |       await t.tocar(painel(page).getByRole("button", { name: /aumentar o texto/i }))
  208 |     })
  209 |     await expect.poll(tamanho).toBeGreaterThan(antes)
  210 |   })
  211 | 
  212 |   test("6 · ouvir o texto", async ({ page }) => {
  213 |     await abrirLeitura(page, "/contos/amara")
  214 |     await exigirAudio(page)
  215 |     await medir(page, 6, "ouvir", { mobile: 1, desktop: 1 }, async (t) => {
  216 |       const botao = ehMobile(page)
  217 |         ? page.getByRole("button", { name: /^Ouvir Amara/ })
  218 |         : page.locator("aside").getByRole("button", { name: /^Ouvir Amara/ })
  219 |       await t.tocar(botao)
  220 |     })
  221 |     await expect.poll(() => page.evaluate(() => !document.querySelector("audio")?.paused)).toBe(true)
  222 |   })
  223 | 
  224 |   test("7 · ouvir a partir do parágrafo visível", async ({ page }) => {
  225 |     await abrirLeitura(page, "/contos/amara")
  226 |     await exigirAudio(page)
  227 |     await rolarAte(page, 25)
  228 |     await medir(page, 7, "ouvir daqui", { mobile: 2, desktop: 2 }, async (t) => {
  229 |       await abrirPainelSeMobile(page, t)
  230 |       await t.tocar(painel(page).getByRole("button", { name: "Ouvir daqui" }))
  231 |     })
  232 |     await expect.poll(() => page.evaluate(() => !document.querySelector("audio")?.paused)).toBe(true)
  233 |   })
  234 | 
  235 |   test("8 · significado de um termo do mundo", async ({ page }) => {
  236 |     await page.goto("/biblia/parte-05")
  237 |     await page.waitForLoadState("networkidle")
  238 |     const termo = page.locator("[data-glossario-termo]").first()
  239 |     await termo.scrollIntoViewIfNeeded()
  240 |     const url = page.url()
  241 |     await medir(page, 8, "termo do glossário", { mobile: 1, desktop: 1 }, async (t) => {
  242 |       await t.tocar(termo)
  243 |     })
  244 |     await expect(page.getByRole("dialog")).toBeVisible()
  245 |     expect(page.url()).toBe(url)
  246 |   })
  247 | 
  248 |   test("9 · ficha de um personagem citado no texto", async ({ page }) => {
  249 |     await abrirLeitura(page, "/contos/amara")
  250 |     await rolarAte(page, 8)
  251 |     await page.waitForTimeout(300)
  252 |     const antes = await paragrafoNoTopo(page)
  253 |     await medir(page, 9, "personagem citado", { mobile: 2, desktop: 2 }, async (t) => {
```