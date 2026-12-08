# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\mundo\mundo.spec.ts >> MUN-03 · bíblia no esqueleto de leitura >> tabelas rotuladas e página sem rolagem lateral: parte-02
- Location: tests\e2e\mundo\mundo.spec.ts:86:9

# Error details

```
Error: expect(locator).toHaveAttribute(expected) failed

Locator: locator('section[aria-label="Fim do texto"] a').first()
Expected: "/biblia/parte-03"
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toHaveAttribute" locator('section[aria-label="Fim do texto"] a').first() with timeout 10000ms
  - waiting for locator('section[aria-label="Fim do texto"] a').first()

```

```yaml
- link "Pular para o texto":
  - /url: "#conteudo"
- banner:
  - button "Menu"
  - link "Korú · início":
    - /url: /
  - link "Entrar":
    - /url: /entrar
- main:
  - article:
    - paragraph: Bíblia do Mundo
    - heading "Geografia · Ikwe e seus Lugares" [level=1]
    - group "Controles da leitura":
      - button "Ouvir Geografia · Ikwe e seus Lugares"
      - status
      - button "Tamanho da letra e outras ações"
      - button "Sumário"
    - paragraph:
      - strong: Topologia geral
    - paragraph:
      - text: Korú não tem horizonte externo, o
      - button "Akwu"
      - text: é a câmara que contém tudo. Dentro do Akwu, a topologia de
      - button "Ikwe"
      - text: "segue uma lógica de camadas: da abertura para o arquivo, da exposição para o interior."
    - region "Diagrama":
      - code: "AKWU (câmara fechada, teto luminoso) │ │ ← luz bruta: Oru (dourado) / Temu (lilás-frio) │ └── IKWE (o continente habitado) │ ├── BOMI-WEH ─────────── planícies abertas, sem dossel de Ariku │ │ teto do Akwu visível diretamente │ │ nomadismo, encontros entre Chi-Oa │ │ │ ├── NJIA-KWE ─────── rotas de frequência entre Chi-Oa │ │ invisíveis fisicamente, sentidas pelo Bomi Veh │ │ │ ├── OMI-KWE ─────── Chi-Oa de passagem (planícies) │ └── outros Chi-Oa não nomeados │ ├── RIMBA NGOZI ──────── floresta sagrada, filtro de luz, arquivo vivo │ │ dossel de Ariku entre teto do Akwu e chão │ │ │ ├── [bordas] ─────── JOBI-KORO (ruínas absorvidas, limiar permanente) │ │ Bomi Veh cinza. Zoeji colapsado. │ │ │ ├── [interior] ───── clareiras de IMA-RI │ │ Bomi Veh rico. Ubomi-chi densos. │ │ └── Clareira Leste (referência narrativa central) │ │ │ ├── [interior] ───── CÍRCULO AZUL-FRIO │ │ único caso documentado de Bomi Veh azul-frio estável │ │ │ └── [centro] ─────── BASE DE ORIKE │ arquivo mais profundo acessível a criaturas vivas │ └── ORUNJÓ ────────────── Chi-Oa principal, atrás da floresta │ você chega depois de atravessar o Rimba Ngozi │ ├── Núcleo comunitário (governo, acordos) ├── Ima-ri de Orunjó (educação urbana) ├── Jobi-Ariku (estruturas habitadas, paredes vivas) └── Câmaras privadas ↘ (borda leste da floresta) NZU-CHI ────────────── Chi-Oa de conhecimento"
    - paragraph:
      - emphasis:
        - text: "Nota: a relação entre os Asas (ciclos do Akwu) e os lugares está documentada em"
        - link "Parte 03, Ecossistema":
          - /url: /biblia/parte-03
        - text: .
    - heading "Dimensão cosmológica" [level=2]
    - heading "Akwu, a câmara" [level=3]
    - paragraph:
      - strong: Akwu
      - text: "(Igbo: aquilo que sustenta, a palma aberta que carrega)"
    - paragraph:
      - text: "Câmara fechada que contém Korú. Limite superior e fonte primária de tudo: nenhum lugar de Ikwe existe fora dele. O teto inteiro é o emissor de luz ("
      - button "Oru"
      - text: ","
      - button "Temu"
      - text: ), não uma fonte pontual.
    - paragraph:
      - text: →
      - emphasis: "Definição canônica e mecânica de luz:"
      - link "Parte 01, Física & Cosmologia":
        - /url: /biblia/parte-01
    - heading "Dimensão continental" [level=2]
    - heading "Ikwe, o continente" [level=3]
    - paragraph:
      - strong: Ikwe
      - text: "(Igbo: aquele que consente, o que abre passagem)"
    - paragraph: O continente habitado de Korú. A nomenclatura é relacional, não geopolítica, Ikwe não é o nome de uma massa de terra, é o nome do ato de habitá-la.
    - paragraph:
      - strong: "Composição:"
      - text: três zonas principais (
      - button "Bomi-Weh"
      - text: ","
      - button "Rimba Ngozi"
      - text: ", assentamentos de"
      - button "Chi-Oa"
      - text: ). As
      - button "Jobi-Koro"
      - text: não são zona separada, existem dentro das bordas da floresta, absorvidas durante a Era IV.
    - paragraph:
      - strong: "Para ilustrações (vista aérea):"
      - text: formas orgânicas que lembram raízes vistas de cima. Áreas de
      - button "Bomi Veh"
      - text: são irregulares, como manchas de musgo. Jobi-Koro aparecem como zonas de cor diferente (cinza-permanente, sem fosforescência). A floresta ocupa a maior parte da área visível, os Chi-Oa são bolsões dentro e além dela.
    - heading "Dimensão regional" [level=2]
    - heading "Bomi-Weh, as planícies" [level=3]
    - paragraph:
      - strong: Bomi-Weh
      - text: (Malaio Bumi = terra + Coreano Weh = lugar de passagem)
    - paragraph:
      - strong: "O Bomi-Weh durante o Asa Temu:"
      - text: sem
      - button "Ariku"
      - text: como mediação, a frequência do teto chega bruta ao Bomi Veh.
      - button "Azuris"
      - text: concentram-se nos limiares (bordas do Rimba Ngozi e Jobi-Koro), não nas planícies abertas, mas a ausência de dossel torna qualquer encontro acidental mais perigoso. Chi-Oa menores do Bomi-Weh têm protocolos próprios para o Temu, distintos dos de
      - button "Orunjó"
      - text: .
    - paragraph:
      - strong: "Para o mapa:"
      - text: o Bomi-Weh envolve o Rimba Ngozi. Para chegar à floresta vindo de outro Chi-Oa, atravessa-se as planícies. Estruturas temporárias de nômades existem aqui, sem
      - button "Jobi-Ariku"
      - text: permanentes, sem
      - button "Ubomi-chi"
      - text: nas paredes.
    - heading "Njia-Kwe, as rotas de frequência" [level=3]
    - paragraph:
      - strong:
        - button "Njia-Kwe"
      - text: "(Swahili: Njia = caminho, rota + Igbo: Kwe = que abre, que consente)"
    - paragraph:
      - strong: "O que uma Njia-Kwe faz:"
      - text: não encurta distância física. Encurta a experiência de distância, criaturas que seguem uma Njia-Kwe chegam energeticamente menos dispersas. O
      - button "Zoeji"
      - text: "espiral do mundo é mais permeável aqui: o \"passado de ter chegado\" está mais próximo do \"presente de estar chegando\"."
    - paragraph:
      - strong: "Para ilustrações:"
      - text: invisíveis à visão direta. Identificadas por
      - button "Ima-Kwe"
      - text: pelo estado do Bomi Veh. Nenhuma marcação física, mapeadas e transmitidas oralmente entre comunidades. Uma Njia-Kwe percorrida por geração após geração tem Bomi Veh tão comprimido que a sensação de chegada começa antes da chegada.
    - heading "Rimba Ngozi, a floresta sagrada" [level=3]
    - paragraph:
      - strong: Rimba Ngozi
      - text: (Malaio Rimba = floresta densa + Swahili Ngozi = bênção, pele)
    - paragraph:
      - strong: "Zonas internas do Rimba Ngozi:"
    - paragraph: A floresta não é uniforme. Tem densidade variável, clareiras naturais e pontos de acumulação de frequência. Nenhum mapa físico existe, o conhecimento de zonas é transmitido oralmente por Ima-Kwe.
    - heading "Sub-local, o Círculo Azul-Frio" [level=4]
    - paragraph: Sem nome oficial. Referido como "o círculo" pelos habitantes de Orunjó.
    - paragraph:
      - strong: "Por que permanece:"
      - text: o Bomi Veh recebeu, simultaneamente, memória
      - button "Onkweri"
      - text: (dissolução de
      - button "Amara"
      - text: ) e frequência de
      - button "Luz Limiar"
      - text: Azuri (presença prolongada de
      - button "Oruku"
      - text: ). O sistema de processamento não tem categoria para essa combinação. O solo não arquivou nem dissipou, ficou segurando. Nenhuma Ariku próxima conseguiu processar o excesso em memória convencional.
    - paragraph:
      - strong: "Para ilustrações:"
      - text: fosforescência horizontal suave, como o resto do Bomi Veh, mas na paleta errada. O azul é frio de uma maneira que não é temperatura, é frequência. O círculo não ilumina o entorno. Não projeta luz para cima.
    - paragraph:
      - text: →
      - emphasis:
        - text: Ver origem de
        - button "Temiku"
        - text: ":"
      - link "Parte 03, Ecossistema":
        - /url: /biblia/parte-03
      - text: "|"
      - emphasis: "Ver Amara e Oruku:"
      - link "Parte 05, Personagens":
        - /url: /biblia/parte-05
    - heading "Sub-local, base de Orike" [level=4]
    - paragraph: O entorno imediato da Ariku mais antiga do Rimba Ngozi constitui sub-local com características distintas do restante da floresta.
    - paragraph:
      - strong:
        - text: Acesso a
        - button "Orike"
        - text: ":"
      - text: o contato não exige chegar ao tronco principal, raízes superficiais transmitem frequência. Contato com raízes já é contato com o arquivo. Ima-Kwe podem passar horas em raízes sem conseguir processar mais do que fragmentos. Orike não transmite palavras, transmite pressão, temperatura, peso.
    - paragraph:
      - strong: "Para o mapa:"
      - text: Orike é o arquivo mais profundo acessível a criaturas vivas de Korú. O que ela carrega, memórias da Era I, da formação do acordo fundador, das primeiras mortes, não existe em nenhuma outra Ariku.
    - paragraph:
      - text: →
      - emphasis: "Morfologia detalhada de Orike:"
      - link "Parte 04, As Criaturas":
        - /url: /biblia/parte-04
    - heading "Sub-local, clareiras de Ima-ri (Rimba Ngozi)" [level=4]
    - paragraph: As clareiras naturais do Rimba Ngozi usadas como espaços de transmissão de conhecimento.
    - paragraph:
      - strong: "Clareira Leste (referência narrativa):"
      - text: a mais usada para aulas de
      - button "Ima-ri"
      - text: próximas a Orunjó. Interior médio do Rimba Ngozi, acessível de Orunjó em travessia de tempo moderado. Foi aqui que um Azuri apareceu para Temiku aos 14 ciclos sem razão funcional, e o Bomi Veh registrou o olhar, ficando com veias azul-frias por três dias.
    - paragraph:
      - text: →
      - emphasis: "Ver sistema de Ima-ri:"
      - link "Parte 07, Cultura & Cotidiano":
        - /url: /biblia/parte-07
    - heading "Jobi-Koro, as ruínas" [level=3]
    - paragraph:
      - strong: Jobi-Koro
      - text: "(Bambara: Koro = o antigo + Jo = forma)"
    - paragraph:
      - text: "Denominação local:"
      - emphasis: memórias em pé
      - text: . Não são chamadas de ruínas.
    - paragraph:
      - strong: "Por que o Bomi Veh é cinza aqui:"
      - text: na Era IV, Onkweris tentaram forçar acesso direto aos ancestrais sem tradução Azuri. O Bomi Veh absorveu memórias sem destinatário e congestionou. O cinza permanente é Bomi Veh saturado além da capacidade de processamento, não memória morta, mas memória presa sem rota.
    - paragraph:
      - strong: "Por que o Bomi Veh fica mais poroso no Asa Temu:"
      - text: durante o Temu, o limiar das ruínas amplia ainda mais. A barreira entre vivos e ancestrais afina. Entrar nas Jobi-Koro durante o Temu sem mediação = receber memória coletiva de gerações sem filtro, sem tradução. O ambiente não pune, responde com a lógica do que foi violado.
    - paragraph:
      - text: →
      - emphasis:
        - text: Definição de Asa (
        - button "Mwanga"
        - text: ","
        - button "Rimbi"
        - text: ", Temu,"
        - button "Nkosi"
        - text: "):"
      - link "Parte 03, Ecossistema":
        - /url: /biblia/parte-03
    - paragraph:
      - strong: "Distribuição:"
      - text: há mais de uma Jobi-Koro. São ruínas de múltiplos Chi-Oa da Era IV, absorvidos pelo crescimento da floresta. Cada conjunto tem sua própria concentração de memórias, determinada por quantas gerações viveram e morreram ali antes da Era IV.
    - paragraph:
      - strong: "Jobi-Koro da narrativa principal (Caps. V-VI):"
      - text: o conjunto mais próximo de Orunjó. Tem um espaço central de dimensões amplas. As Arikus internas são as mais escuras da floresta, arquivo de gerações desde a Era IV, sem rota de saída para o ciclo. O Bomi Veh cinza aqui é o mais denso documentado.
    - paragraph:
      - text: →
      - emphasis: "Regra de acesso:"
      - link "Parte 06, As 13 Regras, Regra 06":
        - /url: /biblia/parte-06
      - text: "|"
      - emphasis: "Consequência histórica:"
      - link "Parte 08, Linha do Tempo, Era IV":
        - /url: /biblia/parte-08
    - heading "Dimensão comunitária" [level=2]
    - heading "Orunjó, o Chi-Oa principal" [level=3]
    - paragraph:
      - strong: Orunjó
      - text: "(Yoruba: Orun = céu espiritual + Jo = dançar, o céu que dança)"
    - paragraph:
      - strong: "Nota de governo:"
      - text: Orunjó não é capital de um estado, é o Chi-Oa maior. A influência do seu
      - button "Oa-Chi"
      - text: vem de ser o maior ponto de confluência de Ima-Kwe, não de autoridade formal sobre outros assentamentos.
    - paragraph:
      - text: →
      - emphasis:
        - text: Estrutura do Oa-Chi,
        - button "Orime"
        - text: ", Ima-Kwe:"
      - link "Parte 07, Cultura & Cotidiano":
        - /url: /biblia/parte-07
    - heading "Microgeografia de Orunjó" [level=4]
    - paragraph:
      - strong: "Núcleo Comunitário:"
    - paragraph: O centro de Orunjó onde as decisões coletivas acontecem. Estrutura de pedra escura com teto aberto, o teto do Akwu visível de dentro, mediado pelas Arikus nas bordas externas da cidade.
    - paragraph:
      - strong: "Ima-ri de Orunjó:"
    - paragraph: As Ima-ri de Orunjó são clareiras cobertas dentro da estrutura urbana, não ao ar livre como as do Rimba Ngozi. Menores, com Ubomi-chi cultivados nas paredes em vez de raízes naturais de Ariku.
    - paragraph:
      - strong: "Jobi-Ariku, As Estruturas Habitadas:"
    - paragraph: "Construções de pedra escura com Ubomi-chi integrados. As paredes são vivas e respondem à presença dos habitantes: pulsação lilás nas rachaduras é sinal de saúde; trecho que para de pulsar é alerta (colônia em morte). Os Ubomi-chis crescem em direção à frequência emocional dos habitantes. Abandono prolongado = colônia sem alimentação."
    - paragraph:
      - strong: "Câmaras Privadas:"
    - paragraph: Espaços pessoais dentro das Jobi-Ariku. Sem separação por paredes físicas convencionais, vegetação, densidade de Ubomi-chi e frequência delimitam o privado do coletivo.
    - heading "Chi-Oa, a unidade de habitação" [level=3]
    - paragraph:
      - strong: Chi-Oa
      - text: "(Igbo: espírito da comunidade)"
    - paragraph: Os Chi-Oa são a unidade básica de habitação em Korú. Orunjó é o maior e mais documentado, mas outros existem nas planícies do Bomi-Weh e nas bordas do Rimba Ngozi.
    - paragraph:
      - strong: "Arquitetura padrão:"
      - text: mandala em espiral ao redor de núcleo comunitário. Separação entre privado e coletivo feita por vegetação e densidade de Ubomi-chi, não por paredes. Cada Chi-Oa tem pontos de ressonância de Zoeji conhecidos oralmente.
    - paragraph:
      - strong: "Chi-Oa documentados além de Orunjó:"
    - paragraph: Dois Chi-Oa são conhecidos no mapa do mundo. Não aparecem na narrativa principal, documentados para integridade do mapa.
    - paragraph:
      - strong: OMI-KWE
      - text: "(Yoruba: Omi = fluido, corrente + Igbo: Kwe = que abre)"
    - paragraph:
      - text: "Chi-Oa de passagem nas planícies do Bomi-Weh. Alta rotatividade de nômades e delegações. Ima-ri pequena, sem Ariku naturais, usa Ubomi-chi cultivados. Bomi Veh moderado, ativo pelo fluxo mas raso em arquivo. Papel no mundo: ponto de confluência entre Chi-Oa do Bomi-Weh."
      - button "Temi"
      - text: parte de
      - button "Omi-Kwe"
      - text: com frequência.
    - paragraph:
      - strong: NZU-CHI
      - text: "(Igbo: Nzu = argila branca, base fundacional + Chi = espírito comunitário)"
    - paragraph:
      - text: "Chi-Oa de conhecimento na borda leste do Rimba Ngozi. Alta concentração de Ima-Kwe. Ima-ri ampla com acesso direto a Ariku da borda da floresta. Bomi Veh rico, alimentado pelas Arikus adjacentes. Arquivo de borda: mais acessível que o centro do Rimba Ngozi, mais profundo que Orunjó. Ima-Kwe jovens frequentemente se formam em"
      - button "Nzu-Chi"
      - text: antes de ir a Orunjó.
    - heading "Dimensão institucional" [level=2]
    - heading "Ima-ri, os espaços de aprendizado" [level=3]
    - paragraph:
      - strong: Ima-ri
      - text: "(Yoruba: lugar do conhecimento)"
    - paragraph: A Ima-ri não é uma instituição, é um tipo de lugar. Qualquer clareira próxima a Ariku com colônias de Ubomi-chi ricas pode ser Ima-ri. A denominação descreve a função, não a estrutura.
    - paragraph:
      - strong: "Mecânica de aprendizado:"
      - text: o conhecimento é transmitido por contato da testa com a casca de Ariku, transmite impressões, não palavras. Crianças em Ima-ri emitem memória emocional intensa, alimentando os Ubomi-chis ao redor. O feedback cria ambiente de aprendizado amplificado.
    - paragraph:
      - text: →
      - emphasis: "Documentado em:"
      - link "Parte 07, Cultura & Cotidiano":
        - /url: /biblia/parte-07
    - paragraph:
      - emphasis:
        - text: "→ Tabela resumo com cross-links e atributos:"
        - link "Glossário de Lugares":
          - /url: /biblia/glossario-de-lugares
    - region "Fim desta parte.":
      - paragraph: Fim desta parte.
      - 'link "Próximo: Ecossistema · O Ciclo da Memória"':
        - /url: /biblia/parte-03
      - link "Ver todas as partes da Bíblia":
        - /url: /mundo#biblia
- contentinfo:
  - paragraph: Korú
  - paragraph: Um mundo cuja física é baseada em memória.
- alert
- region "Avisos alt+T"
```

# Test source

```ts
  8   | /*
  9   |  * P3 · Mundo: MUN-01 a MUN-05 e LEI-08 (tarefas 8, 10, 11, 13 e 14 da §4).
  10  |  * Roda contra `next dev` com KORU_OFFLINE=1 (amostras da galeria e exemplos
  11  |  * de perguntas) ou contra E2E_BASE_URL.
  12  |  */
  13  | 
  14  | const PERSONAGENS = ["temiku", "amara", "oruku", "beku", "obaru", "kemdi", "temi", "orike", "kairo"]
  15  | const PARTES = [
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
> 108 |       await expect(proximo).toHaveAttribute("href", i === PARTES.length - 1 ? "/mundo" : `/biblia/${PARTES[i + 1]}`)
      |                             ^ Error: expect(locator).toHaveAttribute(expected) failed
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
```