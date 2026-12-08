# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\mundo\mundo.spec.ts >> MUN-04 · galeria (N/A: removida por decisão da autora) >> /galeria responde 404 e nenhuma navegação aponta para ela
- Location: tests\e2e\mundo\mundo.spec.ts:168:7

# Error details

```
Test timeout of 60000ms exceeded.
```

```
Error: page.goto: Test timeout of 60000ms exceeded.
Call log:
  - navigating to "http://localhost:3210/mundo", waiting until "load"

```

# Page snapshot

```yaml
- generic [active] [ref=f1e1]:
  - link "Pular para o texto" [ref=f1e2] [cursor=pointer]:
    - /url: "#conteudo"
  - banner [ref=f1e16]:
    - generic [ref=f1e17]:
      - button "Menu" [ref=f1e19]
      - link "Korú · início" [ref=f1e21] [cursor=pointer]:
        - /url: /
        - text: Korú
        - generic [ref=f1e22]: · início
      - link "Entrar" [ref=f1e24] [cursor=pointer]:
        - /url: /entrar
  - main [ref=f1e26]:
    - article [ref=f1e28]:
      - generic [ref=f1e30]:
        - paragraph [ref=f1e31]:
          - generic [ref=f1e34]: O mundo de Korú
        - heading "Bíblia do Mundo" [level=1] [ref=f1e35]
        - paragraph [ref=f1e36]: "Como Korú funciona: a luz, a memória, os lugares, quem habita o Akwu e os acordos com o mundo."
      - generic [ref=f1e37]:
        - generic [ref=f1e38]:
          - region [ref=f1e40]:
            - generic [ref=f1e42]:
              - heading "Partes da Bíblia" [level=2] [ref=f1e43]
              - generic [ref=f1e44]:
                - generic [ref=f1e46]:
                  - generic [ref=f1e47]: Buscar no Mundo
                  - combobox "Buscar no Mundo" [ref=f1e49]
                  - status [ref=f1e50]
                - generic [aria-hidden] [ref=f1e51]:
                  - button [disabled] [ref=f1e52]:
                    - generic [ref=f1e53]: Anteriores
                  - button [ref=f1e54]:
                    - generic [ref=f1e55]: Próximos
            - list [ref=f1e56]:
              - listitem [ref=f1e57]:
                - link "Manifesto Comece aqui" [ref=f1e58] [cursor=pointer]:
                  - /url: /biblia/manifesto
                  - heading "Manifesto" [level=3] [ref=f1e61]
                  - paragraph [ref=f1e64]:
                    - generic [ref=f1e67]: Comece aqui
              - listitem [ref=f1e68]:
                - link "Introdução · A Língua de Korú Parte 00" [ref=f1e69] [cursor=pointer]:
                  - /url: /biblia/parte-00
                  - heading "Introdução · A Língua de Korú" [level=3] [ref=f1e72]
                  - paragraph [ref=f1e75]:
                    - generic [ref=f1e78]: Parte 00
              - listitem [ref=f1e79]:
                - link "Física · A Natureza do Akwu Parte 01" [ref=f1e80] [cursor=pointer]:
                  - /url: /biblia/parte-01
                  - heading "Física · A Natureza do Akwu" [level=3] [ref=f1e83]
                  - paragraph [ref=f1e86]:
                    - generic [ref=f1e89]: Parte 01
              - listitem [ref=f1e90]:
                - link "Geografia · Ikwe e seus Lugares Parte 02" [ref=f1e91] [cursor=pointer]:
                  - /url: /biblia/parte-02
                  - heading "Geografia · Ikwe e seus Lugares" [level=3] [ref=f1e94]
                  - paragraph [ref=f1e97]:
                    - generic [ref=f1e100]: Parte 02
              - listitem [ref=f1e101]:
                - link "Ecossistema · O Ciclo da Memória Parte 03" [ref=f1e102] [cursor=pointer]:
                  - /url: /biblia/parte-03
                  - heading "Ecossistema · O Ciclo da Memória" [level=3] [ref=f1e105]
                  - paragraph [ref=f1e108]:
                    - generic [ref=f1e111]: Parte 03
              - listitem [ref=f1e112]:
                - link "Criaturas · Os Seres de Korú Parte 04" [ref=f1e113] [cursor=pointer]:
                  - /url: /biblia/parte-04
                  - heading "Criaturas · Os Seres de Korú" [level=3] [ref=f1e116]
                  - paragraph [ref=f1e119]:
                    - generic [ref=f1e122]: Parte 04
              - listitem [ref=f1e123]:
                - link "Personagens · Quem Habita Parte 05" [ref=f1e124] [cursor=pointer]:
                  - /url: /biblia/parte-05
                  - heading "Personagens · Quem Habita" [level=3] [ref=f1e127]
                  - paragraph [ref=f1e130]:
                    - generic [ref=f1e133]: Parte 05
              - listitem [ref=f1e134]:
                - link "Regras · Os Acordos Parte 06" [ref=f1e135] [cursor=pointer]:
                  - /url: /biblia/parte-06
                  - heading "Regras · Os Acordos" [level=3] [ref=f1e138]
                  - paragraph [ref=f1e141]:
                    - generic [ref=f1e144]: Parte 06
              - listitem [ref=f1e145]:
                - link "Cultura · Como se Vive Parte 07" [ref=f1e146] [cursor=pointer]:
                  - /url: /biblia/parte-07
                  - heading "Cultura · Como se Vive" [level=3] [ref=f1e149]
                  - paragraph [ref=f1e152]:
                    - generic [ref=f1e155]: Parte 07
              - listitem [ref=f1e156]:
                - link "Linha do Tempo · As Seis Eras Parte 08" [ref=f1e157] [cursor=pointer]:
                  - /url: /biblia/parte-08
                  - heading "Linha do Tempo · As Seis Eras" [level=3] [ref=f1e160]
                  - paragraph [ref=f1e163]:
                    - generic [ref=f1e166]: Parte 08
              - listitem [ref=f1e167]:
                - link "Glossário de Korú Glossário" [ref=f1e168] [cursor=pointer]:
                  - /url: /biblia/glossario-de-koru
                  - heading "Glossário de Korú" [level=3] [ref=f1e171]
                  - paragraph [ref=f1e174]:
                    - generic [ref=f1e177]: Glossário
              - listitem [ref=f1e178]:
                - link "Glossário de Lugares Glossário" [ref=f1e179] [cursor=pointer]:
                  - /url: /biblia/glossario-de-lugares
                  - heading "Glossário de Lugares" [level=3] [ref=f1e182]
                  - paragraph [ref=f1e185]:
                    - generic [ref=f1e188]: Glossário
          - region [ref=f1e191]:
            - generic [ref=f1e193]:
              - heading "Personagens" [level=2] [ref=f1e194]
              - generic [aria-hidden] [ref=f1e196]:
                - button [disabled] [ref=f1e197]:
                  - generic [ref=f1e198]: Anteriores
                - button [ref=f1e199]:
                  - generic [ref=f1e200]: Próximos
            - list [ref=f1e201]:
              - listitem [ref=f1e202]:
                - link "Temiku Contos de origem" [ref=f1e203] [cursor=pointer]:
                  - /url: /personagens/temiku
                  - heading "Temiku" [level=3] [ref=f1e206]
                  - paragraph [ref=f1e209]:
                    - generic [ref=f1e212]: Contos de origem
              - listitem [ref=f1e213]:
                - link "Amara Contos de origem" [ref=f1e214] [cursor=pointer]:
                  - /url: /personagens/amara
                  - heading "Amara" [level=3] [ref=f1e217]
                  - paragraph [ref=f1e220]:
                    - generic [ref=f1e223]: Contos de origem
              - listitem [ref=f1e224]:
                - link "Oruku Contos de origem" [ref=f1e225] [cursor=pointer]:
                  - /url: /personagens/oruku
                  - heading "Oruku" [level=3] [ref=f1e228]
                  - paragraph [ref=f1e231]:
                    - generic [ref=f1e234]: Contos de origem
              - listitem [ref=f1e235]:
                - link "Kemdi Contos de contexto" [ref=f1e236] [cursor=pointer]:
                  - /url: /personagens/kemdi
                  - heading "Kemdi" [level=3] [ref=f1e239]
                  - paragraph [ref=f1e242]:
                    - generic [ref=f1e245]: Contos de contexto
              - listitem [ref=f1e246]:
                - link "Beku Contos de contexto" [ref=f1e247] [cursor=pointer]:
                  - /url: /personagens/beku
                  - heading "Beku" [level=3] [ref=f1e250]
                  - paragraph [ref=f1e253]:
                    - generic [ref=f1e256]: Contos de contexto
              - listitem [ref=f1e257]:
                - link "Obaru Contos de contexto" [ref=f1e258] [cursor=pointer]:
                  - /url: /personagens/obaru
                  - heading "Obaru" [level=3] [ref=f1e261]
                  - paragraph [ref=f1e264]:
                    - generic [ref=f1e267]: Contos de contexto
              - listitem [ref=f1e268]:
                - link "Orike Conto especial" [ref=f1e269] [cursor=pointer]:
                  - /url: /personagens/orike
                  - heading "Orike" [level=3] [ref=f1e272]
                  - paragraph [ref=f1e275]:
                    - generic [ref=f1e278]: Conto especial
              - listitem [ref=f1e279]:
                - link "Kairo Contos de origem" [ref=f1e280] [cursor=pointer]:
                  - /url: /personagens/kairo
                  - heading "Kairo" [level=3] [ref=f1e283]
                  - paragraph [ref=f1e286]:
                    - generic [ref=f1e289]: Contos de origem
              - listitem [ref=f1e290]:
                - link "Temi Contos de contexto" [ref=f1e291] [cursor=pointer]:
                  - /url: /personagens/temi
                  - heading "Temi" [level=3] [ref=f1e294]
                  - paragraph [ref=f1e297]:
                    - generic [ref=f1e300]: Contos de contexto
          - region [ref=f1e302]:
            - generic [ref=f1e304]:
              - heading "Livro" [level=2] [ref=f1e305]
              - generic [aria-hidden] [ref=f1e307]:
                - button [disabled] [ref=f1e308]:
                  - generic [ref=f1e309]: Anteriores
                - button [ref=f1e310]:
                  - generic [ref=f1e311]: Próximos
            - list [ref=f1e312]:
              - listitem [ref=f1e313]:
                - link "O que ela é Capítulo 01" [ref=f1e314] [cursor=pointer]:
                  - /url: /livro/01
                  - heading "O que ela é" [level=3] [ref=f1e317]
                  - paragraph [ref=f1e320]:
                    - generic [ref=f1e323]: Capítulo 01
              - listitem [ref=f1e324]:
                - link "Manhãs Capítulo 02" [ref=f1e325] [cursor=pointer]:
                  - /url: /livro/02
                  - heading "Manhãs" [level=3] [ref=f1e328]
                  - paragraph [ref=f1e331]:
                    - generic [ref=f1e334]: Capítulo 02
              - listitem [ref=f1e335]:
                - link "A cidade Capítulo 03" [ref=f1e336] [cursor=pointer]:
                  - /url: /livro/03
                  - heading "A cidade" [level=3] [ref=f1e339]
                  - paragraph [ref=f1e342]:
                    - generic [ref=f1e345]: Capítulo 03
              - listitem [ref=f1e346]:
                - link "A mentira silenciosa Capítulo 04" [ref=f1e347] [cursor=pointer]:
                  - /url: /livro/04
                  - heading "A mentira silenciosa" [level=3] [ref=f1e350]
                  - paragraph [ref=f1e353]:
                    - generic [ref=f1e356]: Capítulo 04
              - listitem [ref=f1e357]:
                - link "Entre o lilás e o cinza Capítulo 05" [ref=f1e358] [cursor=pointer]:
                  - /url: /livro/05
                  - heading "Entre o lilás e o cinza" [level=3] [ref=f1e361]
                  - paragraph [ref=f1e364]:
                    - generic [ref=f1e367]: Capítulo 05
              - listitem [ref=f1e368]:
                - link "O que a floresta guarda Capítulo 06" [ref=f1e369] [cursor=pointer]:
                  - /url: /livro/06
                  - heading "O que a floresta guarda" [level=3] [ref=f1e372]
                  - paragraph [ref=f1e375]:
                    - generic [ref=f1e378]: Capítulo 06
              - listitem [ref=f1e379]:
                - link "O projeto do fim do luto Capítulo 07" [ref=f1e380] [cursor=pointer]:
                  - /url: /livro/07
                  - heading "O projeto do fim do luto" [level=3] [ref=f1e383]
                  - paragraph [ref=f1e386]:
                    - generic [ref=f1e389]: Capítulo 07
              - listitem [ref=f1e390]:
                - link "A chuva Capítulo 08" [ref=f1e391] [cursor=pointer]:
                  - /url: /livro/08
                  - heading "A chuva" [level=3] [ref=f1e394]
                  - paragraph [ref=f1e397]:
                    - generic [ref=f1e400]: Capítulo 08
              - listitem [ref=f1e401]:
                - link "O limiar como morada Capítulo 09" [ref=f1e402] [cursor=pointer]:
                  - /url: /livro/09
                  - heading "O limiar como morada" [level=3] [ref=f1e405]
                  - paragraph [ref=f1e408]:
                    - generic [ref=f1e411]: Capítulo 09
              - listitem [ref=f1e412]:
                - link "A noite antes Capítulo 10" [ref=f1e413] [cursor=pointer]:
                  - /url: /livro/10
                  - heading "A noite antes" [level=3] [ref=f1e416]
                  - paragraph [ref=f1e419]:
                    - generic [ref=f1e422]: Capítulo 10
              - listitem [ref=f1e423]:
                - link "O que ela paga Capítulo 11" [ref=f1e424] [cursor=pointer]:
                  - /url: /livro/11
                  - heading "O que ela paga" [level=3] [ref=f1e427]
                  - paragraph [ref=f1e430]:
                    - generic [ref=f1e433]: Capítulo 11
              - listitem [ref=f1e434]:
                - link "O retorno Capítulo 12" [ref=f1e435] [cursor=pointer]:
                  - /url: /livro/12
                  - heading "O retorno" [level=3] [ref=f1e438]
                  - paragraph [ref=f1e441]:
                    - generic [ref=f1e444]: Capítulo 12
              - listitem [ref=f1e445]:
                - link "Epílogo Fim do livro" [ref=f1e446] [cursor=pointer]:
                  - /url: /livro/epilogo
                  - heading "Epílogo" [level=3] [ref=f1e449]
                  - paragraph [ref=f1e452]:
                    - generic [ref=f1e455]: Fim do livro
        - region [ref=f1e458]:
          - heading "As 13 regras" [level=2] [ref=f1e460]
          - paragraph [ref=f1e461]: Em Korú, as regras não são proibições, são acordos com o mundo. Quebrar um acordo resulta em resposta do ambiente, não em punição por autoridade.
          - list [ref=f1e462]:
            - listitem [ref=f1e463]:
              - generic [ref=f1e464]:
                - generic [ref=f1e465]:
                  - generic [aria-hidden] [ref=f1e466]: "01"
                  - heading "Regra 1, Declare sua intenção antes de agir" [level=3] [ref=f1e467]:
                    - generic [ref=f1e468]: Regra 1,
                    - text: Declare sua intenção antes de agir
                - group:
                  - generic "Fundamento e consequência" [ref=f1e469] [cursor=pointer]:
                    - generic [aria-hidden] [ref=f1e470]: +
            - listitem [ref=f1e472]:
              - generic [ref=f1e473]:
                - generic [ref=f1e474]:
                  - generic [aria-hidden] [ref=f1e475]: "02"
                  - heading "Regra 2, Não interrompa uma Ariku em crescimento" [level=3] [ref=f1e476]:
                    - generic [ref=f1e477]: Regra 2,
                    - text: Não interrompa uma Ariku em crescimento
                - group:
                  - generic "Fundamento e consequência" [ref=f1e478] [cursor=pointer]:
                    - generic [aria-hidden] [ref=f1e479]: +
            - listitem [ref=f1e481]:
              - generic [ref=f1e482]:
                - generic [ref=f1e483]:
                  - generic [aria-hidden] [ref=f1e484]: "03"
                  - heading "Regra 3, O Bomi Veh não pode ser adulterado artificialmente" [level=3] [ref=f1e485]:
                    - generic [ref=f1e486]: Regra 3,
                    - text: O Bomi Veh não pode ser adulterado artificialmente
                - group:
                  - generic "Fundamento e consequência" [ref=f1e487] [cursor=pointer]:
                    - generic [aria-hidden] [ref=f1e488]: +
            - listitem [ref=f1e490]:
              - generic [ref=f1e491]:
                - generic [ref=f1e492]:
                  - generic [aria-hidden] [ref=f1e493]: "04"
                  - heading "Regra 4, Acordos com criaturas são irrevogáveis pela parte que os iniciou" [level=3] [ref=f1e494]:
                    - generic [ref=f1e495]: Regra 4,
                    - text: Acordos com criaturas são irrevogáveis pela parte que os iniciou
                - group:
                  - generic "Fundamento e consequência" [ref=f1e496] [cursor=pointer]:
                    - generic [aria-hidden] [ref=f1e497]: +
            - listitem [ref=f1e499]:
              - generic [ref=f1e500]:
                - generic [ref=f1e501]:
                  - generic [aria-hidden] [ref=f1e502]: "05"
                  - heading "Regra 5, A morte de um Ubomi-chi requer testemunhas da comunidade ao redor" [level=3] [ref=f1e503]:
                    - generic [ref=f1e504]: Regra 5,
                    - text: A morte de um Ubomi-chi requer testemunhas da comunidade ao redor
                - group:
                  - generic "Fundamento e consequência" [ref=f1e505] [cursor=pointer]:
                    - generic [aria-hidden] [ref=f1e506]: +
            - listitem [ref=f1e508]:
              - generic [ref=f1e509]:
                - generic [ref=f1e510]:
                  - generic [aria-hidden] [ref=f1e511]: "06"
                  - heading "Regra 6, Ninguém entra em Jobi-Koro sem um Isilo-Ori" [level=3] [ref=f1e512]:
                    - generic [ref=f1e513]: Regra 6,
                    - text: Ninguém entra em Jobi-Koro sem um Isilo-Ori
                  - paragraph [ref=f1e514]: Durante o Asa Temu, ninguém entra, Isilo-Ori incluídos, exceto em missão declarada ao Oa-Chi.
                - group:
                  - generic "Fundamento e consequência" [ref=f1e515] [cursor=pointer]:
                    - generic [aria-hidden] [ref=f1e516]: +
            - listitem [ref=f1e518]:
              - generic [ref=f1e519]:
                - generic [ref=f1e520]:
                  - generic [aria-hidden] [ref=f1e521]: "07"
                  - heading "Regra 7, Silêncio coletivo nos três primeiros dias do Asa Temu" [level=3] [ref=f1e522]:
                    - generic [ref=f1e523]: Regra 7,
                    - text: Silêncio coletivo nos três primeiros dias do Asa Temu
                - group:
                  - generic "Fundamento e consequência" [ref=f1e524] [cursor=pointer]:
                    - generic [aria-hidden] [ref=f1e525]: +
            - listitem [ref=f1e527]:
              - generic [ref=f1e528]:
                - generic [ref=f1e529]:
                  - generic [aria-hidden] [ref=f1e530]: "08"
                  - heading "Regra 8, Um Azuri não pode permanecer em contato físico com um Onkweri por mais de três respirações sem intenção declarada de eleição" [level=3] [ref=f1e531]:
                    - generic [ref=f1e532]: Regra 8,
                    - text: Um Azuri não pode permanecer em contato físico com um Onkweri por mais de três respirações sem intenção declarada de eleição
                - group:
                  - generic "Fundamento e consequência" [ref=f1e533] [cursor=pointer]:
                    - generic [aria-hidden] [ref=f1e534]: +
            - listitem [ref=f1e536]:
              - generic [ref=f1e537]:
                - generic [ref=f1e538]:
                  - generic [aria-hidden] [ref=f1e539]: "09"
                  - heading "Regra 9, Onkweri não invocam ancestrais diretamente" [level=3] [ref=f1e540]:
                    - generic [ref=f1e541]: Regra 9,
                    - text: Onkweri não invocam ancestrais diretamente
                  - paragraph [ref=f1e542]: Recebem o que os Azuri traduzem, nunca o original.
                - group:
                  - generic "Fundamento e consequência" [ref=f1e543] [cursor=pointer]:
                    - generic [aria-hidden] [ref=f1e544]: +
            - listitem [ref=f1e546]:
              - generic [ref=f1e547]:
                - generic [ref=f1e548]:
                  - generic [aria-hidden] [ref=f1e549]: "10"
                  - heading "Regra 10, O toque de eleição exige declaração mútua" [level=3] [ref=f1e550]:
                    - generic [ref=f1e551]: Regra 10,
                    - text: O toque de eleição exige declaração mútua
                  - paragraph [ref=f1e552]: Sem as duas declarações, o toque dissolve em vez de eleger.
                - group:
                  - generic "Fundamento e consequência" [ref=f1e553] [cursor=pointer]:
                    - generic [aria-hidden] [ref=f1e554]: +
            - listitem [ref=f1e556]:
              - generic [ref=f1e557]:
                - generic [ref=f1e558]:
                  - generic [aria-hidden] [ref=f1e559]: "11"
                  - heading "Regra 11, Um Isilo-Ori eleito não pode ser \"deseleito\"" [level=3] [ref=f1e560]:
                    - generic [ref=f1e561]: Regra 11,
                    - text: Um Isilo-Ori eleito não pode ser "deseleito"
                  - paragraph [ref=f1e562]: A transformação é irreversível.
                - group:
                  - generic "Fundamento e consequência" [ref=f1e563] [cursor=pointer]:
                    - generic [aria-hidden] [ref=f1e564]: +
            - listitem [ref=f1e566]:
              - generic [ref=f1e567]:
                - generic [ref=f1e568]:
                  - generic [aria-hidden] [ref=f1e569]: "12"
                  - heading "Regra 12, Um Azuri que cessa de traduzir é considerado morto pelo acordo fundador" [level=3] [ref=f1e570]:
                    - generic [ref=f1e571]: Regra 12,
                    - text: Um Azuri que cessa de traduzir é considerado morto pelo acordo fundador
                - group:
                  - generic "Cobertura, fundamento e consequência" [ref=f1e572] [cursor=pointer]:
                    - generic [aria-hidden] [ref=f1e573]: +
            - listitem [ref=f1e575]:
              - generic [ref=f1e576]:
                - generic [ref=f1e577]:
                  - generic [aria-hidden] [ref=f1e578]: "13"
                  - heading "Regra 13, A frequência de um Azuri em estado de exílio não pode ser invocada nem mapeada" [level=3] [ref=f1e579]:
                    - generic [ref=f1e580]: Regra 13,
                    - text: A frequência de um Azuri em estado de exílio não pode ser invocada nem mapeada
                  - paragraph [ref=f1e581]: Ela existe fora do ciclo.
                - group:
                  - generic "Cobertura, fundamento e consequência" [ref=f1e582] [cursor=pointer]:
                    - generic [aria-hidden] [ref=f1e583]: +
        - region [ref=f1e585]:
          - generic [ref=f1e591]:
            - paragraph [ref=f1e592]: Agora, a Bíblia, parte a parte.
            - 'link "Próximo: Manifesto" [ref=f1e593] [cursor=pointer]':
              - /url: /biblia/manifesto
            - link "Voltar ao início" [ref=f1e595] [cursor=pointer]:
              - /url: /
        - group "Controles da leitura" [ref=f1e596]:
          - button "Tamanho da letra e outras ações" [ref=f1e597]
          - button "Sumário" [ref=f1e598]
  - contentinfo [ref=f1e602]:
    - generic [ref=f1e603]:
      - paragraph [ref=f1e604]: Korú
      - paragraph [ref=f1e605]: Um mundo cuja física é baseada em memória.
```

# Test source

```ts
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
> 171 |       await page.goto(rota)
      |                  ^ Error: page.goto: Test timeout of 60000ms exceeded.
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
  257 |     })
  258 |     await page.goto("/perguntas-ao-mundo")
  259 |     await page.waitForLoadState("networkidle")
  260 |     await page.getByLabel("Pergunte ao mundo").fill("De onde vem a luz?")
  261 |     await page.getByRole("button", { name: "Enviar" }).click()
  262 |     // Texto e tempo de components/perguntas/pergunte.tsx (TEMPO_LIMITE_MS = 15 s).
  263 |     await expect(page.getByText("Procurando a resposta").first()).toBeVisible()
  264 |     await page.clock.runFor(15_500)
  265 |     await expect(page.getByText("A resposta demorou demais. Sua pergunta continua no campo.")).toBeVisible()
  266 |     await expect(page.getByRole("button", { name: "Tentar de novo" })).toBeVisible()
  267 |   })
  268 | 
  269 |   test("acordeão aberto sem violações axe (A11Y-04/05)", async ({ page }) => {
  270 |     await page.goto("/perguntas-ao-mundo")
  271 |     const gatilho = page.locator("[data-slot=accordion-trigger]").first()
```