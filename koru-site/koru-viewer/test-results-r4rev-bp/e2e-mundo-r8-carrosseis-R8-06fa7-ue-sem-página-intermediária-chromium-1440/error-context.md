# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\mundo\r8-carrosseis.spec.ts >> R8 · carrosséis da /mundo >> PAR-02: capítulo 01 e um personagem a 1 toque, sem página intermediária
- Location: tests\e2e\mundo\r8-carrosseis.spec.ts:67:7

# Error details

```
Test timeout of 60000ms exceeded.
```

```
Error: page.goto: Test timeout of 60000ms exceeded.
Call log:
  - navigating to "http://localhost:3210/mundo", waiting until "networkidle"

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
  1   | import { expect, test, type Page } from "@playwright/test"
  2   | 
  3   | import { countTaps } from "../_helpers/count-taps"
  4   | import { excessoHorizontal } from "../_helpers/measure"
  5   | import { ehMobile } from "../_helpers/viewports"
  6   | 
  7   | /*
  8   |  * R8 · /mundo em carrosséis iguais aos da home (ux/CRITERIOS-MUNDO-R8.md):
  9   |  * Partes da Bíblia → Personagens → Livro, depois as 13 regras. Substitui os
  10  |  * testes de BibliaCards de r7-cards.spec.ts. Cobre M8-PAR-01, M8-PAR-02,
  11  |  * M8-CAR-01 e M8-A11Y-02 no que dá para medir por teste. Rodada 2: M8-ENT-01
  12  |  * (1 rótulo de entrada), M8-CAR-06 (setas por página, fim a ≤ 3 cliques),
  13  |  * M8-PAR-04 (0 áudio, 0 dígito no nome) e M8-BUS-01 (busca única e fluxo).
  14  |  */
  15  | 
  16  | const TRILHOS = { biblia: "#biblia", personagens: "#bloco-personagens", livro: "#bloco-livro" }
  17  | 
  18  | function trilho(page: Page, nome: keyof typeof TRILHOS) {
  19  |   return page.locator(TRILHOS[nome]).first().locator("ul").first()
  20  | }
  21  | 
  22  | async function hrefs(page: Page, nome: keyof typeof TRILHOS) {
  23  |   return page.locator(TRILHOS[nome]).locator("ul li a").evaluateAll((as) => as.map((a) => a.getAttribute("href") ?? ""))
  24  | }
  25  | 
  26  | test.describe("R8 · carrosséis da /mundo", () => {
  27  |   test("PAR-01: o 1º card da Bíblia é a 1ª parte, à vista sem rolar, a 1 toque", async ({ page }) => {
  28  |     await page.goto("/mundo")
  29  |     const primeiro = trilho(page, "biblia").locator("li a").first()
  30  |     await expect(primeiro).toHaveAttribute("href", "/biblia/manifesto")
  31  |     await expect(primeiro).toContainText(/Comece aqui/i)
  32  |     // Exatamente 1 rótulo de entrada na página.
  33  |     await expect(page.locator("main li p", { hasText: /^Comece aqui$/i })).toHaveCount(1)
  34  |     // M8-ENT-01: o rótulo acima do h1 não repete a entrada.
  35  |     await expect(page.getByText(/Comece por aqui/i)).toHaveCount(0)
  36  |     const alto = await page.evaluate(() => innerHeight)
  37  |     if (ehMobile(page)) {
  38  |       const img = await primeiro.locator(".aspect-square").boundingBox()
  39  |       expect(img!.y).toBeLessThanOrEqual(0.75 * alto)
  40  |     } else {
  41  |       const caixa = await primeiro.boundingBox()
  42  |       expect(caixa!.y + caixa!.height).toBeLessThanOrEqual(alto)
  43  |     }
  44  |     const { toques } = await countTaps(page, async (t) => {
  45  |       await t.tocar(primeiro)
  46  |     })
  47  |     // M8-BP-02: sob carga o `next dev` compila o destino na 1ª visita; a navegação tem folga.
  48  |     await expect(page).toHaveURL(/\/biblia\/manifesto$/, { timeout: 30_000 })
  49  |     expect(toques).toBe(1)
  50  |   })
  51  | 
  52  |   test("PAR-02: Livro começa no capítulo 01 e termina no epílogo; um card por obra", async ({ page }) => {
  53  |     // M8-BP-02: os 34 destinos são conferidos em paralelo (status 200), sem navegar card a card.
  54  |     test.setTimeout(120_000)
  55  |     await page.goto("/mundo")
  56  |     const livro = await hrefs(page, "livro")
  57  |     expect(livro[0]).toBe("/livro/01")
  58  |     expect(livro.at(-1)).toBe("/livro/epilogo")
  59  |     const todos = [...(await hrefs(page, "biblia")), ...(await hrefs(page, "personagens")), ...livro]
  60  |     expect(new Set(todos).size).toBe(todos.length)
  61  |     // Cada card leva direto ao destino final, respondendo 200.
  62  |     for (const href of todos) expect(href).toMatch(/^\/(biblia|personagens|livro)\/[\w-]+$/)
  63  |     const status = await Promise.all(todos.map(async (href) => [href, (await page.request.get(href, { maxRedirects: 0 })).status()] as const))
  64  |     for (const [href, s] of status) expect(s, href).toBe(200)
  65  |   })
  66  | 
  67  |   test("PAR-02: capítulo 01 e um personagem a 1 toque, sem página intermediária", async ({ page }) => {
  68  |     await page.goto("/mundo")
  69  |     const { toques } = await countTaps(page, async (t) => {
  70  |       await t.tocar(trilho(page, "livro").locator("li a").first())
  71  |     })
  72  |     await expect(page).toHaveURL(/\/livro\/01$/, { timeout: 30_000 })
  73  |     expect(toques).toBe(1)
  74  | 
> 75  |     await page.goto("/mundo", { waitUntil: "networkidle" })
      |                ^ Error: page.goto: Test timeout of 60000ms exceeded.
  76  |     const p = trilho(page, "personagens").locator("li a").first()
  77  |     const destino = await p.getAttribute("href")
  78  |     await p.click()
  79  |     await expect(page).toHaveURL(new RegExp(`${destino}$`), { timeout: 30_000 })
  80  |   })
  81  | 
  82  |   test("CAR-06: cada clique na seta avança uma página; o fim de cada trilho a ≤ 3 cliques", async ({ page }) => {
  83  |     test.skip(ehMobile(page), "M8-CAR-06 mede o alcance por seta em 1440; em 390 vale o snap e o End")
  84  |     await page.goto("/mundo", { waitUntil: "networkidle" })
  85  |     for (const nome of ["biblia", "personagens", "livro"] as const) {
  86  |       const bloco = page.locator(TRILHOS[nome]).first()
  87  |       const ul = trilho(page, nome)
  88  |       const proxima = bloco.locator("button", { hasText: "Próximos" })
  89  |       if (!(await proxima.isVisible())) continue // o trilho não rola nesta largura
  90  |       // Cards inteiros à vista antes do clique: a 1ª página.
  91  |       const visiveis = () =>
  92  |         ul.evaluate((el) => {
  93  |           const r = el.getBoundingClientRect()
  94  |           return Array.from(el.children).filter((li) => {
  95  |             const c = li.getBoundingClientRect()
  96  |             return c.left >= r.left - 1 && c.right <= r.right + 1
  97  |           }).length
  98  |         })
  99  |       const porPagina = await visiveis()
  100 |       let cliques = 0
  101 |       while (await proxima.isEnabled()) {
  102 |         const antes = await ul.evaluate((el) => el.scrollLeft)
  103 |         await proxima.click()
  104 |         cliques++
  105 |         await expect.poll(() => ul.evaluate((el) => el.scrollLeft)).toBeGreaterThan(antes)
  106 |         // Espera a rolagem suave e o snap terminarem antes do próximo clique.
  107 |         await ul.evaluate(
  108 |           (el) =>
  109 |             new Promise<void>((pronto) => {
  110 |               let ultimo = -1
  111 |               const t = setInterval(() => {
  112 |                 if (el.scrollLeft === ultimo) {
  113 |                   clearInterval(t)
  114 |                   pronto()
  115 |                 }
  116 |                 ultimo = el.scrollLeft
  117 |               }, 200)
  118 |             }),
  119 |         )
  120 |         if (cliques > 10) break
  121 |       }
  122 |       const total = await ul.locator(":scope > li").count()
  123 |       expect(cliques, nome).toBeLessThanOrEqual(Math.max(1, Math.ceil((total - porPagina) / Math.max(1, porPagina))))
  124 |       expect(cliques, nome).toBeLessThanOrEqual(3)
  125 |       // O último card fica inteiro à vista no fim.
  126 |       const ultimoDentro = await ul.evaluate((el) => {
  127 |         const r = el.getBoundingClientRect()
  128 |         const c = el.lastElementChild!.getBoundingClientRect()
  129 |         return c.right <= r.right + 1
  130 |       })
  131 |       expect(ultimoDentro, nome).toBe(true)
  132 |     }
  133 |   })
  134 | 
  135 |   test("PAR-04: 0 controle de áudio na /mundo e 0 dígito no nome dos cards", async ({ page }) => {
  136 |     await page.goto("/mundo")
  137 |     await expect(page.locator('[data-slot="controles-leitura"]')).toBeVisible()
  138 |     await expect(page.locator("main").getByRole("button", { name: /ouvir|áudio|play|pausar/i })).toHaveCount(0)
  139 |     await expect(page.locator("main audio")).toHaveCount(0)
  140 |     const nomes = await page.locator("#biblia ul li h3, #bloco-personagens ul li h3, #bloco-livro ul li h3").allTextContents()
  141 |     expect(nomes.length).toBeGreaterThan(0)
  142 |     expect(nomes.filter((n) => /\d/.test(n))).toEqual([])
  143 |   })
  144 | 
  145 |   test("BUS-01: 1 campo de busca, antes do trilho da Bíblia; digitar, ver e abrir em 1 toque", async ({ page }) => {
  146 |     test.setTimeout(120_000)
  147 |     await page.goto("/mundo")
  148 |     const campos = page.locator("main").getByRole("combobox")
  149 |     await expect(campos).toHaveCount(1)
  150 |     // Posição no DOM: a busca vem antes do ul do trilho da Bíblia.
  151 |     const antes = await page.evaluate(() => {
  152 |       const busca = document.querySelector("main [role=combobox]")!
  153 |       const ul = document.querySelector("#biblia ul")!
  154 |       return Boolean(busca.compareDocumentPosition(ul) & Node.DOCUMENT_POSITION_FOLLOWING)
  155 |     })
  156 |     expect(antes).toBe(true)
  157 |     await campos.first().click()
  158 |     await campos.first().fill("amara")
  159 |     const opcao = page.getByRole("option", { name: /Amara/ }).first()
  160 |     await expect(opcao).toBeVisible({ timeout: 30_000 })
  161 |     const { toques } = await countTaps(page, async (t) => {
  162 |       await t.tocar(opcao)
  163 |     })
  164 |     expect(toques).toBe(1)
  165 |     await expect(page).not.toHaveURL(/\/mundo$/, { timeout: 60_000 })
  166 |   })
  167 | 
  168 |   test("CAR-01: o 1º card de cada trilho tem a geometria do card da home", async ({ page }) => {
  169 |     const medir = (sel: string) =>
  170 |       page.locator(sel).first().evaluate((li) => {
  171 |         const img = li.querySelector(".aspect-square")!.getBoundingClientRect()
  172 |         const h3 = li.querySelector("h3")!
  173 |         const p = li.querySelector("p")!
  174 |         const r3 = h3.getBoundingClientRect()
  175 |         const rp = p.getBoundingClientRect()
```