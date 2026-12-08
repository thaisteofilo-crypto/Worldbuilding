# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\mundo\evidencias-mundo.spec.ts >> MUN-03 · focáveis em /mundo e tabelas da bíblia >> medida única: /mundo e as partes da bíblia
- Location: tests\e2e\mundo\evidencias-mundo.spec.ts:112:7

# Error details

```
Test timeout of 180000ms exceeded.
```

```
Error: page.goto: Test timeout of 180000ms exceeded.
Call log:
  - navigating to "http://localhost:3210/biblia/parte-06", waiting until "domcontentloaded"

```

# Page snapshot

```yaml
- generic [active] [ref=f8e1]:
  - link "Pular para o texto" [ref=f8e2] [cursor=pointer]:
    - /url: "#conteudo"
  - banner [ref=f8e16]:
    - generic [ref=f8e17]:
      - button "Menu" [ref=f8e19]
      - link "Korú · início" [ref=f8e21] [cursor=pointer]:
        - /url: /
        - text: Korú
        - generic [ref=f8e22]: · início
      - link "Entrar" [ref=f8e24] [cursor=pointer]:
        - /url: /entrar
  - main [ref=f8e26]:
    - article [ref=f8e28]:
      - generic [ref=f8e30]:
        - paragraph [ref=f8e31]:
          - generic [ref=f8e34]: Bíblia do Mundo
        - heading "Regras · Os 13 Acordos" [level=1] [ref=f8e35]
      - generic [ref=f8e36]:
        - generic [ref=f8e39]:
          - paragraph [ref=f8e40]:
            - emphasis [ref=f8e41]: Em Korú, as regras não são proibições, são acordos com o mundo. Quebrar um acordo resulta em resposta do ambiente, não em punição por autoridade.
          - heading "Regra 01 Declare sua intenção antes de agir." [level=2] [ref=f8e42]:
            - generic [ref=f8e43]: Regra 01
            - text: Declare sua intenção antes de agir.
          - paragraph [ref=f8e46]:
            - strong [ref=f8e47]: "Fundamento:"
            - text: o mundo lê intenção como frequência. Agir sem declarar é emitir frequência sem linguagem, o ambiente responde ao que registra, não ao que se pretendia.
          - paragraph [ref=f8e48]:
            - strong [ref=f8e49]: "Consequência de quebrar:"
            - text: o ambiente responde à frequência registrada (não à intenção não-declarada). Resultado pode ser indesejado sem punição, apenas física. Um
            - button "Onkweri" [ref=f8e50]
            - text: que age sem declaração em terra de
            - button "Bomi Veh" [ref=f8e51]
            - text: rico pode estimular resposta que não esperava.
          - heading "Regra 02 Não interrompa uma Ariku em crescimento." [level=2] [ref=f8e52]:
            - generic [ref=f8e53]: Regra 02
            - text: Não interrompa uma Ariku em crescimento.
          - paragraph [ref=f8e56]:
            - strong [ref=f8e57]: "Fundamento:"
            - button "Ariku" [ref=f8e58]
            - text: jovem (menos de 50 ciclos) ainda está estabelecendo canais de
            - button "Ubomi-chi" [ref=f8e59]
            - text: . Interrupção (física, sonora, de frequência) desvia o crescimento de formas irreversíveis.
          - paragraph [ref=f8e60]:
            - strong [ref=f8e61]: "Consequência:"
            - text: a Ariku cresce em direção contrária à origem da interrupção, desviando da rota de memória que seguia.
          - heading "Regra 03 O Bomi Veh não pode ser adulterado artificialmente." [level=2] [ref=f8e62]:
            - generic [ref=f8e63]: Regra 03
            - text: O Bomi Veh não pode ser adulterado artificialmente.
          - paragraph [ref=f8e66]:
            - strong [ref=f8e67]: "Fundamento:"
            - text: o Bomi Veh é o sistema digestivo do mundo. Frequências artificiais contaminam a memória que entra depois.
          - paragraph [ref=f8e68]:
            - strong [ref=f8e69]: "Consequência:"
            - text: Bomi Veh adulterado fica cinza-permanente no ponto afetado. Sem recuperação.
          - heading "Regra 04 Acordos com criaturas são irrevogáveis pela parte que os iniciou." [level=2] [ref=f8e70]:
            - generic [ref=f8e71]: Regra 04
            - text: Acordos com criaturas são irrevogáveis pela parte que os iniciou.
          - paragraph [ref=f8e74]:
            - strong [ref=f8e75]: "Fundamento:"
            - text: "no"
            - button "Zoeji" [ref=f8e76]
            - text: ", acordos têm peso físico, registrados no Bomi Veh ao redor de onde foram feitos."
          - paragraph [ref=f8e77]:
            - strong [ref=f8e78]: "Consequência:"
            - text: tentar desfazer um acordo como parte iniciadora cria frequência incoerente no local. O Bomi Veh ao redor recusa-se a processar novas memórias da criatura até que o acordo seja honrado ou até que ela morra.
          - heading "Regra 05 A morte de um Ubomi-chi requer testemunhas da comunidade ao redor." [level=2] [ref=f8e79]:
            - generic [ref=f8e80]: Regra 05
            - text: A morte de um Ubomi-chi requer testemunhas da comunidade ao redor.
          - paragraph [ref=f8e83]:
            - strong [ref=f8e84]: "Fundamento:"
            - text: a morte de uma colônia representa perda de registro coletivo. A testemunha não é ritual, é função. Quem testemunha carrega a frequência do que foi perdido.
          - paragraph [ref=f8e85]:
            - strong [ref=f8e86]: "Consequência:"
            - text: morte sem testemunhas cria lacuna no arquivo das Ariku próximas, buraco de memória que afeta toda a rede regional.
          - heading "Regra 06 Ninguém entra em Jobi-Koro sem um Isilo-Ori. Durante o Asa Temu, ninguém entra, Isilo-Ori incluídos, exceto em missão declarada ao Oa-Chi." [level=2] [ref=f8e87]:
            - generic [ref=f8e88]: Regra 06
            - text: Ninguém entra em Jobi-Koro sem um Isilo-Ori. Durante o Asa Temu, ninguém entra, Isilo-Ori incluídos, exceto em missão declarada ao Oa-Chi.
          - paragraph [ref=f8e91]:
            - strong [ref=f8e92]: "Fundamento:"
            - text: as
            - button "Jobi-Koro" [ref=f8e93]
            - text: têm limiar de transição permanente. Sem
            - button "Isilo-Ori" [ref=f8e94]
            - text: como filtro, a memória coletiva das ruínas entra diretamente. Durante o Asa
            - button "Temu" [ref=f8e95]
            - text: ", as ruínas ficam ainda mais \"porosas\", nem o Isilo-Ori é proteção suficiente sem declaração formal."
          - paragraph [ref=f8e96]:
            - strong [ref=f8e97]: "Consequência:"
            - text: "entrada sem mediação = recebimento direto da memória coletiva de gerações. Sobrescrição parcial ou total da memória constitutiva. Irreversível. (Ver: Kemi, Era V.)"
          - heading "Regra 07 Silêncio coletivo nos três primeiros dias do Asa Temu." [level=2] [ref=f8e98]:
            - generic [ref=f8e99]: Regra 07
            - text: Silêncio coletivo nos três primeiros dias do Asa Temu.
          - paragraph [ref=f8e102]:
            - strong [ref=f8e103]: "Fundamento:"
            - text: função dupla, ritual e proteção física. Durante o Temu, os
            - button "Azuri" [ref=f8e104]
            - text: aparecem em maior número e se concentram nos limiares (Jobi-Koro). Os Onkweri permanecem nos
            - button "Chi-Oa" [ref=f8e105]
            - text: . O silêncio organiza o espaço de um período de risco físico real.
          - paragraph [ref=f8e106]:
            - strong [ref=f8e107]: "Consequência:"
            - text: Onkweri que circulam durante os três primeiros dias podem encontrar concentrações de Azuri nos limiares. Contato não-intencional dissolve. Apenas Isilo-Ori podem interagir com Azuri durante o Temu.
          - heading "Regra 08 Um Azuri não pode permanecer em contato físico com um Onkweri por mais de três respirações sem intenção declarada de eleição." [level=2] [ref=f8e108]:
            - generic [ref=f8e109]: Regra 08
            - text: Um Azuri não pode permanecer em contato físico com um Onkweri por mais de três respirações sem intenção declarada de eleição.
          - paragraph [ref=f8e112]:
            - strong [ref=f8e113]: "Fundamento:"
            - text: a dissolução começa gradualmente. Três respirações é o limite de segurança antes que o processo se torne irreversível mesmo com intenção de parar.
          - paragraph [ref=f8e114]:
            - strong [ref=f8e115]: "Consequência:"
            - text: além de três respirações sem declaração, dissolução irreversível. A memória perdida não volta.
          - heading "Regra 09 Onkweri não invocam ancestrais diretamente. Recebem o que os Azuri traduzem, nunca o original." [level=2] [ref=f8e116]:
            - generic [ref=f8e117]: Regra 09
            - text: Onkweri não invocam ancestrais diretamente. Recebem o que os Azuri traduzem, nunca o original.
          - paragraph [ref=f8e120]:
            - strong [ref=f8e121]: "Fundamento:"
            - text: o "original" de um ancestral é frequência que o sistema nervoso de um Onkweri não está equipado para receber sem filtro. Era IV e as Jobi-Koro são o resultado de tentativa de acesso direto.
          - paragraph [ref=f8e122]:
            - strong [ref=f8e123]: "Consequência:"
            - text: invocação direta = sobrescrição parcial ou total. A quantidade de memória recebida sem tradução determina a extensão do dano.
          - heading "Regra 10 O toque de eleição exige declaração mútua. Sem as duas declarações, o toque dissolve em vez de eleger." [level=2] [ref=f8e124]:
            - generic [ref=f8e125]: Regra 10
            - text: O toque de eleição exige declaração mútua. Sem as duas declarações, o toque dissolve em vez de eleger.
          - paragraph [ref=f8e128]:
            - strong [ref=f8e129]: "Fundamento:"
            - text: a filtragem que torna o toque de eleição seguro requer que ambas as partes estejam em frequência consciente e declarada. O Onkweri declara abertura. O Azuri declara intenção. A declaração não é formalidade, é parte do mecanismo físico, cada voz ajusta a frequência do contato no momento em que as frontes se tocam.
          - paragraph [ref=f8e130]:
            - strong [ref=f8e131]: "Mecânica completa do toque de eleição (Isilo-Ori):"
          - list [ref=f8e132]:
            - listitem [ref=f8e133]:
              - strong [ref=f8e134]: "Postura:"
              - text: fronte a fronte. A testa do Onkweri encosta a testa do Azuri. Único ponto de contato permitido. Não há uso de focinho, flanco ou pata.
            - listitem [ref=f8e135]:
              - strong [ref=f8e136]: "Duração:"
              - text: "exatamente três respirações compartilhadas. Menos: o mecanismo não completa. Mais: a dissolução padrão do contato Azuri/Onkweri começa a operar (ver Regra 08)."
            - listitem [ref=f8e137]:
              - strong [ref=f8e138]: "Duas declarações:"
              - text: durante as três respirações, ambas as declarações devem ser emitidas. O Onkweri declara abertura. O Azuri declara intenção. Ordem não importa, simultaneidade é permitida. O que importa é a coexistência das duas frequências no intervalo.
            - listitem [ref=f8e139]:
              - strong [ref=f8e140]: "Resultado físico:"
              - text: luz lilás-fria surge na testa do Onkweri e nas bordas dos olhos, em forma de arco frontal e delineado ocular. A cor é específica da eleição, não é
              - button "Luz Limiar" [ref=f8e141]
              - text: nem Temu. É fenômeno próprio do toque.
            - listitem [ref=f8e142]:
              - strong [ref=f8e143]: "Natureza da mudança:"
              - text: constitutiva, não superficial. A estrutura de frequência do Onkweri é alterada na substância base. A marca não pode ser apagada, lavada nem encoberta. Permanece mesmo após a morte ou cessação do Azuri que elegeu (ver Regra 11 para irreversibilidade).
          - paragraph [ref=f8e144]:
            - strong [ref=f8e145]: "Consequência de quebra:"
          - list [ref=f8e146]:
            - listitem [ref=f8e147]: "Toque com uma declaração apenas: dissolução parcial do Onkweri. Memória recente perdida. Sem marca."
            - listitem [ref=f8e148]: "Toque sem nenhuma declaração: dissolução completa, idêntica ao contato descrito na Regra 08."
            - listitem [ref=f8e149]: "Toque em postura diferente de fronte a fronte: não conta como eleição. A frequência não se ajusta e o contato responde como contato comum."
          - paragraph [ref=f8e150]:
            - emphasis [ref=f8e151]:
              - text: "Referência de instância: → Ver"
              - link "Parte 05, Kemdi" [ref=f8e152] [cursor=pointer]:
                - /url: /biblia/parte-05
              - text: ". Marca visual como atributo morfológico: → Ver"
              - link "Parte 04, Onkweri" [ref=f8e153] [cursor=pointer]:
                - /url: /biblia/parte-04
              - text: ". Cargo e função política de Isilo-Ori: → Ver"
              - link "Parte 07, Cultura" [ref=f8e154] [cursor=pointer]:
                - /url: /biblia/parte-07
              - text: .
          - heading "Regra 11 Um Isilo-Ori eleito não pode ser \"deseleito\". A transformação é irreversível." [level=2] [ref=f8e155]:
            - generic [ref=f8e156]: Regra 11
            - text: Um Isilo-Ori eleito não pode ser "deseleito". A transformação é irreversível.
          - paragraph [ref=f8e159]:
            - strong [ref=f8e160]: "Fundamento:"
            - text: a eleição altera a estrutura de frequência do Onkweri em nível constitutivo. Não é camada adicionada, é mudança na substância base.
          - paragraph [ref=f8e161]:
            - strong [ref=f8e162]: "Consequência:"
            - text: não há consequência de quebra, não pode ser quebrada. Esta regra é declaração de física, não de lei.
          - heading "Regra 12 Um Azuri que cessa de traduzir é considerado morto pelo acordo fundador." [level=2] [ref=f8e163]:
            - generic [ref=f8e164]: Regra 12
            - text: Um Azuri que cessa de traduzir é considerado morto pelo acordo fundador.
          - paragraph [ref=f8e167]:
            - strong [ref=f8e168]: "Cobertura:"
            - text: Azuri
            - strong [ref=f8e169]: cessado
            - text: ", aquele que deixou de traduzir por escolha própria ou por fim natural da função, mas permanece coerente com o ciclo (dissolução padrão, memória devolvida ao Bomi Veh)."
          - paragraph [ref=f8e170]:
            - strong [ref=f8e171]: "Fundamento:"
            - text: o acordo fundador define os Azuri por função, não por existência biológica. Cessar de traduzir é equivalente, no sistema, a cessar de existir. A ausência de tradução é a morte registrada pelo mundo.
          - paragraph [ref=f8e172]:
            - strong [ref=f8e173]: "Consequência:"
            - text: a frequência do Azuri cessado é arquivada. Ubomi-chi de Ariku podem acessá-la como memória, nunca como presença. Não há frequência ativa a invocar.
          - paragraph [ref=f8e174]:
            - emphasis [ref=f8e175]: "Distinção crítica: Regra 12 trata de cessação dentro do ciclo. Azuri exilado, que permanece como frequência ativa fora do ciclo, é tratado na Regra 13."
          - heading "Regra 13 A frequência de um Azuri em estado de exílio não pode ser invocada nem mapeada. Ela existe fora do ciclo." [level=2] [ref=f8e176]:
            - generic [ref=f8e177]: Regra 13
            - text: A frequência de um Azuri em estado de exílio não pode ser invocada nem mapeada. Ela existe fora do ciclo.
          - paragraph [ref=f8e180]:
            - strong [ref=f8e181]: "Cobertura:"
            - text: Azuri
            - strong [ref=f8e182]: exilado
            - text: ("passagem presa"), aquele expulso do limiar por ter escolhido um lado sem completar tradução nem ter memória solidificada. Continua existindo como anomalia no
            - button "Akwu" [ref=f8e183]
            - text: ", mas sem endereço no sistema. Caso de estudo:"
            - button "Oruku" [ref=f8e184]
            - text: .
          - paragraph [ref=f8e185]:
            - strong [ref=f8e186]: "Fundamento:"
            - text: o exilado não foi cessado nem arquivado. A frequência persiste viva, porém sem receptor. Invocar um exilado é pedir endereço a um sistema que rejeitou registrar aquele ponto.
          - paragraph [ref=f8e187]:
            - strong [ref=f8e188]: "Consequência:"
            - text: tentativas de localizar ou invocar um Azuri exilado criam frequência incoerente nas Ariku próximas. Os Ubomi-chi daquelas raízes ficam desorientados por dias. O sistema rejeita a entrada inválida. Ao contrário do cessado da Regra 12, o exilado não pode ser acessado nem como memória arquivada, porque nunca foi arquivado.
          - paragraph [ref=f8e189]:
            - emphasis [ref=f8e190]:
              - text: "Referência de instância: → Ver"
              - link "Parte 05, Oruku" [ref=f8e191] [cursor=pointer]:
                - /url: /biblia/parte-05
              - text: .
        - region [ref=f8e192]:
          - generic [ref=f8e198]:
            - paragraph [ref=f8e199]: Fim desta parte.
            - 'link "Próximo: Cultura · Como se Vive" [ref=f8e200] [cursor=pointer]':
              - /url: /biblia/parte-07
            - link "Ver todas as partes da Bíblia" [ref=f8e202] [cursor=pointer]:
              - /url: /mundo#biblia
        - group "Controles da leitura" [ref=f8e203]:
          - button "Ouvir Regras · Os 13 Acordos" [ref=f8e204]:
            - generic [ref=f8e206]: Ouvir
          - status [ref=f8e208]
          - button "Tamanho da letra e outras ações" [ref=f8e209]
          - button "Sumário" [ref=f8e210]
  - contentinfo [ref=f8e214]:
    - generic [ref=f8e215]:
      - paragraph [ref=f8e216]: Korú
      - paragraph [ref=f8e217]: Um mundo cuja física é baseada em memória.
  - button "Open Next.js Dev Tools" [ref=f8e223] [cursor=pointer]
```

# Test source

```ts
  20  |   const pasta = path.join(EVIDENCIAS, id)
  21  |   mkdirSync(pasta, { recursive: true })
  22  |   const projeto = test.info().project.name
  23  |   writeFileSync(
  24  |     path.join(pasta, `medida-${projeto}.json`),
  25  |     JSON.stringify({ id, projeto, base: test.info().project.use.baseURL, em: new Date().toISOString(), spec: "tests/e2e/mundo/evidencias-mundo.spec.ts", ...(dados as object) }, null, 2) + "\n"
  26  |   )
  27  | }
  28  | 
  29  | const CORPO = '[data-slot="leitura-corpo"]'
  30  | 
  31  | async function paragrafoNoTopo(page: Page): Promise<number> {
  32  |   return page.evaluate(() => {
  33  |     const ps = Array.from(document.querySelectorAll<HTMLElement>('p[id^="p-"]'))
  34  |     const header = document.querySelector<HTMLElement>('[data-slot="site-header"]')
  35  |     const limite = header ? Math.max(0, header.getBoundingClientRect().bottom) : 0
  36  |     return ps.findIndex((p) => p.getBoundingClientRect().bottom > limite)
  37  |   })
  38  | }
  39  | 
  40  | test.describe("MUN-01 · voltar ao texto preserva a posição", () => {
  41  |   test("3 textos: scrollY e parágrafo antes e depois de voltar da ficha", async ({ page }) => {
  42  |     // M8-BP-02: 3 textos + 3 fichas no `next dev` sob carga (compilação na 1ª visita).
  43  |     test.setTimeout(240_000)
  44  |     const medidas: Record<string, unknown>[] = []
  45  |     for (const texto of ["/contos/amara", "/contos/temi", "/livro/01"]) {
  46  |       await page.goto(texto, { waitUntil: "domcontentloaded" })
  47  |       await expect(page.locator(CORPO)).toBeVisible()
  48  |       await page.evaluate(() => document.getElementById("p-8")?.scrollIntoView({ block: "start" }))
  49  |       await page.waitForTimeout(600)
  50  |       const antes = { scrollY: await page.evaluate(() => Math.round(scrollY)), paragrafo: await paragrafoNoTopo(page) }
  51  |       let toques = 0
  52  |       if (ehMobile(page)) {
  53  |         await page.evaluate(() => {
  54  |           window.dispatchEvent(new Event("touchmove"))
  55  |           window.scrollBy(0, -40)
  56  |         })
  57  |         await page.waitForTimeout(400)
  58  |         antes.scrollY = await page.evaluate(() => Math.round(scrollY))
  59  |         antes.paragrafo = await paragrafoNoTopo(page)
  60  |         // R8 (M8-BP-02): no `next dev` sob carga a hidratação pode chegar
  61  |         // depois do clique, e um clique antes dela se perde. Repete o toque
  62  |         // até o diálogo abrir; conta 1 toque (a asserção de posição não muda).
  63  |         const dialogo = page.getByRole("dialog")
  64  |         await expect(async () => {
  65  |           if (!(await dialogo.isVisible())) await page.getByRole("button", { name: "Sumário" }).click({ timeout: 2_000 })
  66  |           await expect(dialogo).toBeVisible({ timeout: 2_000 })
  67  |         }).toPass({ timeout: 60_000 })
  68  |         toques++
  69  |       }
  70  |       const painel = ehMobile(page) ? page.getByRole("dialog") : page.locator("aside").first()
  71  |       const link = painel.locator('[data-slot="neste-conto"]').getByRole("link").first()
  72  |       await link.scrollIntoViewIfNeeded()
  73  |       const ficha = await link.getAttribute("href")
  74  |       // Ponto de saída: onde o texto está no instante do toque (alcançar o
  75  |       // link no painel lateral pode rolar a página no desktop).
  76  |       const saida = { scrollY: await page.evaluate(() => Math.round(scrollY)), paragrafo: await paragrafoNoTopo(page) }
  77  |       // M8-BP-02: sob carga, o `next dev` pode perder a navegação cliente
  78  |       // enquanto compila a ficha; o toque se repete até a URL mudar (1 toque contado).
  79  |       await expect(async () => {
  80  |         if (!/\/personagens\//.test(page.url())) await link.click({ timeout: 5_000 })
  81  |         await page.waitForURL(/\/personagens\//, { timeout: 20_000 })
  82  |       }).toPass({ timeout: 90_000 })
  83  |       toques++
  84  |       await page.goBack()
  85  |       await page.waitForURL(new RegExp(texto.replace(/\//g, "\\/")))
  86  |       await page.waitForTimeout(900)
  87  |       const depois = { scrollY: await page.evaluate(() => Math.round(scrollY)), paragrafo: await paragrafoNoTopo(page) }
  88  |       medidas.push({ texto, ficha, toquesAteFicha: toques, lendo: antes, antes: saida, depois, desvioParagrafos: Math.abs(depois.paragrafo - saida.paragrafo) })
  89  |     }
  90  |     const aprovado = medidas.every((m) => (m.desvioParagrafos as number) <= 1 && (m.toquesAteFicha as number) <= 2)
  91  |     gravar("MUN-01", { limite: "desvio ≤ 1 parágrafo, ≤ 2 toques até a ficha", aprovado, medidas })
  92  |     expect(aprovado).toBe(true)
  93  |   })
  94  | })
  95  | 
  96  | const PARTES = [
  97  |   "manifesto",
  98  |   "parte-00",
  99  |   "parte-01",
  100 |   "parte-02",
  101 |   "parte-03",
  102 |   "parte-04",
  103 |   "parte-05",
  104 |   "parte-06",
  105 |   "parte-07",
  106 |   "parte-08",
  107 |   "glossario-de-koru",
  108 |   "glossario-de-lugares",
  109 | ]
  110 | 
  111 | test.describe("MUN-03 · focáveis em /mundo e tabelas da bíblia", () => {
  112 |   test("medida única: /mundo e as partes da bíblia", async ({ page }) => {
  113 |     test.setTimeout(180_000)
  114 |     await page.goto("/mundo")
  115 |     await expect(page.getByRole("heading", { level: 1, name: "Mundo" })).toBeVisible()
  116 |     const focaveisMundo = await contarFocaveis(page)
  117 |     const excessoMundo = await excessoHorizontal(page)
  118 |     const partes: Record<string, unknown>[] = []
  119 |     for (const parte of PARTES) {
> 120 |       await page.goto(`/biblia/${parte}`, { waitUntil: "domcontentloaded" })
      |                  ^ Error: page.goto: Test timeout of 180000ms exceeded.
  121 |       await expect(page.locator(CORPO)).toBeVisible()
  122 |       const tabelas = await page.locator("article table").evaluateAll((ts) =>
  123 |         ts.map((t) => {
  124 |           const r = t.parentElement
  125 |           return {
  126 |             rotulada: Boolean(r?.matches('[role="region"][aria-label][tabindex="0"]')),
  127 |             rotulo: r?.getAttribute("aria-label") ?? null,
  128 |             larga: t.scrollWidth > (r?.clientWidth ?? 0),
  129 |             thSemScope: t.querySelectorAll("th:not([scope])").length,
  130 |           }
  131 |         })
  132 |       )
  133 |       partes.push({ parte, excessoHorizontalPx: await excessoHorizontal(page), tabelas: tabelas.length, rotuladas: tabelas.filter((t) => t.rotulada).length, largas: tabelas.filter((t) => t.larga).length, thSemScope: tabelas.reduce((s, t) => s + t.thSemScope, 0) })
  134 |     }
  135 |     const aprovado =
  136 |       focaveisMundo <= 32 &&
  137 |       excessoMundo === 0 &&
  138 |       partes.every((p) => p.excessoHorizontalPx === 0 && p.tabelas === p.rotuladas && p.thSemScope === 0)
  139 |     gravar("MUN-03", { limite: "≤ 32 focáveis, 100% tabelas rotuladas, th[scope], 0px rolagem lateral", aprovado, mundo: { focaveis: focaveisMundo, excessoHorizontalPx: excessoMundo }, partes })
  140 |     expect(aprovado).toBe(true)
  141 |   })
  142 | })
  143 | 
  144 | test.describe("MUN-05 · lista pública sem números nem conversas não aprovadas", () => {
  145 |   test("/conversar 308, sem chat flutuante, sem dígitos na lista", async ({ page, request }) => {
  146 |     const r = await request.get("/conversar", { maxRedirects: 0 })
  147 |     await page.goto("/perguntas-ao-mundo")
  148 |     await expect(page.getByLabel("Pergunte ao mundo")).toBeVisible()
  149 |     const lista = page.locator("[data-slot=accordion]")
  150 |     const itens = await lista.locator("[data-slot=accordion-trigger]").allTextContents()
  151 |     const textoLista = (await lista.allTextContents()).join(" ")
  152 |     const digitos = textoLista.match(/\d+/g) ?? []
  153 |     const contadores = textoLista.match(/\d+\s*(mensage|pergunta|resposta|conversa)/gi) ?? []
  154 |     const chats = await page.locator("[data-slot=koru-chat], [aria-label*='chat' i]").count()
  155 |     const testesPublicos = itens.filter((t) => /Moderação|teste/i.test(t))
  156 |     const aprovado = r.status() === 308 && digitos.length === 0 && contadores.length === 0 && chats === 0 && testesPublicos.length === 0
  157 |     gravar("MUN-05", {
  158 |       conversar: { status: r.status(), location: r.headers()["location"] ?? null },
  159 |       itensNaLista: itens.length,
  160 |       digitosNaLista: digitos,
  161 |       contadores,
  162 |       chatsFlutuantes: chats,
  163 |       conversasDeTesteNaLista: testesPublicos,
  164 |       aprovado,
  165 |     })
  166 |     expect(aprovado).toBe(true)
  167 |   })
  168 | })
  169 | 
  170 | test.describe("MUN-06 · busca: campo visível com teclado e axe combobox/listbox", () => {
  171 |   test("abre, digita, mede o campo contra o visualViewport e roda axe", async ({ page, browserName }) => {
  172 |     await page.goto("/livro/01")
  173 |     await page.waitForLoadState("networkidle")
  174 |     const campo = page.getByRole("dialog").getByRole("combobox")
  175 |     // WebKit hidrata mais devagar: repete o gesto até o diálogo de busca abrir.
  176 |     await expect(async () => {
  177 |       if (!(await campo.isVisible())) {
  178 |         if (ehMobile(page)) await page.locator("header").getByRole("button", { name: /menu/i }).click()
  179 |         else await page.keyboard.press("/")
  180 |       }
  181 |       await expect(campo).toBeVisible({ timeout: 2000 })
  182 |     }).toPass({ timeout: 30_000 })
  183 |     await campo.click()
  184 |     await campo.fill("bomi veh")
  185 |     await expect(page.getByRole("option").first()).toBeVisible()
  186 |     // Teclado virtual simulado: o visualViewport encolhe ~45% (iPhone 390×844 → ~460px úteis).
  187 |     const alturaTeclado = ehMobile(page) ? Math.round(844 * 0.45) : 0
  188 |     const campoCaixa = await campo.boundingBox()
  189 |     const vv = await page.evaluate(() => ({ altura: window.visualViewport?.height ?? innerHeight, topo: window.visualViewport?.offsetTop ?? 0 }))
  190 |     const alturaUtil = vv.altura - alturaTeclado
  191 |     const visivel = Boolean(campoCaixa && campoCaixa.y >= vv.topo && campoCaixa.y + campoCaixa.height <= vv.topo + alturaUtil)
  192 |     const usaDvh = await page.getByRole("dialog").evaluate((d) => {
  193 |       let el: HTMLElement | null = d as HTMLElement
  194 |       while (el) {
  195 |         const h = getComputedStyle(el).height
  196 |         if (el.style.height.includes("dvh") || el.className.toString().includes("dvh")) return true
  197 |         if (h && Math.round(parseFloat(h)) === innerHeight && el !== document.documentElement && el !== document.body) return true
  198 |         el = el.parentElement
  199 |       }
  200 |       return false
  201 |     })
  202 |     const violacoes = await varrerAxe(page, {
  203 |       incluir: "[role=dialog]",
  204 |       regras: ["aria-allowed-attr", "aria-required-attr", "aria-required-children", "aria-required-parent", "aria-valid-attr", "aria-valid-attr-value", "aria-input-field-name", "list", "listitem", "label", "nested-interactive"],
  205 |     })
  206 |     await campo.fill("xyzzq")
  207 |     const vazio = await page
  208 |       .getByText(/Nada encontrado para .+ Tente/)
  209 |       .waitFor({ timeout: 8000 })
  210 |       .then(() => true)
  211 |       .catch(() => false)
  212 |     const aprovado = visivel && violacoes.length === 0 && vazio
  213 |     gravar("MUN-06", {
  214 |       navegador: browserName,
  215 |       tecladoSimuladoPx: alturaTeclado,
  216 |       visualViewport: vv,
  217 |       campo: campoCaixa,
  218 |       campoVisivelComTeclado: visivel,
  219 |       telaCheiaDvhOuInnerHeight: usaDvh,
  220 |       axeComboboxListbox: violacoes.map((v) => `${v.id} (${v.impact}): ${v.nodes.length}`),
```