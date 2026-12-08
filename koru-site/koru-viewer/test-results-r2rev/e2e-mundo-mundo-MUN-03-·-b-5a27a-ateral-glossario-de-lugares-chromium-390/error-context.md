# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\mundo\mundo.spec.ts >> MUN-03 · bíblia no esqueleto de leitura >> tabelas rotuladas e página sem rolagem lateral: glossario-de-lugares
- Location: tests\e2e\mundo\mundo.spec.ts:86:9

# Error details

```
Error: expect(locator).toHaveAttribute(expected) failed

Locator: locator('section[aria-label="Fim do texto"] a').first()
Expected: "/mundo"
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
    - heading "Glossário de Lugares" [level=1]
    - group "Controles da leitura":
      - button "Ouvir Glossário de Lugares"
      - status
      - button "Tamanho da letra e outras ações"
      - button "Sumário"
    - paragraph:
      - strong: Referência rápida · Memorização · Cross-links
    - paragraph:
      - strong: "Como usar:"
      - text: cada entrada tem (1) definição em uma linha para memorização rápida, (2) atributos essenciais, (3) links para onde cada lugar aparece na bíblia e no livro.
    - heading "Índice rápido" [level=2]
    - 'region "Tabela: Nome, Tipo, Linha de memorização"':
      - table:
        - rowgroup:
          - row "Nome Tipo Linha de memorização":
            - columnheader "Nome"
            - columnheader "Tipo"
            - columnheader "Linha de memorização"
        - rowgroup:
          - row "Akwu Tipo Cosmológico Linha de memorização A câmara que contém Korú, sem fora, sem exterior":
            - cell "Akwu":
              - link "Akwu":
                - /url: "#akwu"
            - cell "Tipo Cosmológico"
            - cell "Linha de memorização A câmara que contém Korú, sem fora, sem exterior":
              - text: Linha de memorização
              - emphasis: A câmara que contém Korú, sem fora, sem exterior
          - row "Base de Orike Tipo Ponto único Linha de memorização O arquivo mais profundo que existe, pressão sem palavras":
            - cell "Base de Orike":
              - link "Base de Orike":
                - /url: "#base-de-orike"
            - cell "Tipo Ponto único"
            - cell "Linha de memorização O arquivo mais profundo que existe, pressão sem palavras":
              - text: Linha de memorização
              - emphasis: O arquivo mais profundo que existe, pressão sem palavras
          - row "Bomi-Weh Tipo Regional Linha de memorização As planícies abertas onde o teto do Akwu não tem filtro":
            - cell "Bomi-Weh":
              - link "Bomi-Weh":
                - /url: "#bomi-weh"
            - cell "Tipo Regional"
            - cell "Linha de memorização As planícies abertas onde o teto do Akwu não tem filtro":
              - text: Linha de memorização
              - emphasis: As planícies abertas onde o teto do Akwu não tem filtro
          - row "Chi-Oa Tipo Conceito Linha de memorização Qualquer assentamento permanente, espiral ao redor de núcleo":
            - cell "Chi-Oa":
              - link "Chi-Oa":
                - /url: "#chi-oa"
            - cell "Tipo Conceito"
            - cell "Linha de memorização Qualquer assentamento permanente, espiral ao redor de núcleo":
              - text: Linha de memorização
              - emphasis: Qualquer assentamento permanente, espiral ao redor de núcleo
          - row "Círculo Azul-Frio Tipo Ponto único Linha de memorização Onde Amara se dissolveu, o solo ainda não sabe o que fazer":
            - cell "Círculo Azul-Frio":
              - link "Círculo Azul-Frio":
                - /url: "#c%C3%ADrculo-azul-frio"
            - cell "Tipo Ponto único"
            - cell "Linha de memorização Onde Amara se dissolveu, o solo ainda não sabe o que fazer":
              - text: Linha de memorização
              - emphasis: Onde Amara se dissolveu, o solo ainda não sabe o que fazer
          - row "Clareira Leste Tipo Sub-local Linha de memorização A clareira de Ima-ri onde um Azuri olhou para Temiku sem razão":
            - cell "Clareira Leste":
              - link "Clareira Leste":
                - /url: "#clareira-leste"
            - cell "Tipo Sub-local"
            - cell "Linha de memorização A clareira de Ima-ri onde um Azuri olhou para Temiku sem razão":
              - text: Linha de memorização
              - emphasis: A clareira de Ima-ri onde um Azuri olhou para Temiku sem razão
          - row "Clareiras de Ima-ri Tipo Institucional Linha de memorização Onde Ariku ensinam por contato, arquivo vivo como sala de aula":
            - cell "Clareiras de Ima-ri":
              - link "Clareiras de Ima-ri":
                - /url: "#clareiras-de-ima-ri"
            - cell "Tipo Institucional"
            - cell "Linha de memorização Onde Ariku ensinam por contato, arquivo vivo como sala de aula":
              - text: Linha de memorização
              - emphasis: Onde Ariku ensinam por contato, arquivo vivo como sala de aula
          - row "Ikwe Tipo Continental Linha de memorização O ato de habitar, não o nome da terra, mas do habitar":
            - cell "Ikwe":
              - link "Ikwe":
                - /url: "#ikwe"
            - cell "Tipo Continental"
            - cell "Linha de memorização O ato de habitar, não o nome da terra, mas do habitar":
              - text: Linha de memorização
              - emphasis: O ato de habitar, não o nome da terra, mas do habitar
          - row "Ima-ri Tipo Tipo de lugar Linha de memorização Qualquer lugar com Ariku e Ubomi-chi onde conhecimento se transmite por testa":
            - cell "Ima-ri":
              - link "Ima-ri":
                - /url: "#ima-ri"
            - cell "Tipo Tipo de lugar"
            - cell "Linha de memorização Qualquer lugar com Ariku e Ubomi-chi onde conhecimento se transmite por testa":
              - text: Linha de memorização
              - emphasis: Qualquer lugar com Ariku e Ubomi-chi onde conhecimento se transmite por testa
          - row "Jobi-Ariku Tipo Estrutural Linha de memorização As casas de Orunjó, paredes que pulsam porque estão vivas":
            - cell "Jobi-Ariku":
              - link "Jobi-Ariku":
                - /url: "#jobi-ariku"
            - cell "Tipo Estrutural"
            - cell "Linha de memorização As casas de Orunjó, paredes que pulsam porque estão vivas":
              - text: Linha de memorização
              - emphasis: As casas de Orunjó, paredes que pulsam porque estão vivas
          - row "Jobi-Koro Tipo Limiar permanente Linha de memorização Memórias em pé, cidades da Era IV onde o solo parou de processar":
            - cell "Jobi-Koro":
              - link "Jobi-Koro":
                - /url: "#jobi-koro"
            - cell "Tipo Limiar permanente"
            - cell "Linha de memorização Memórias em pé, cidades da Era IV onde o solo parou de processar":
              - text: Linha de memorização
              - emphasis: Memórias em pé, cidades da Era IV onde o solo parou de processar
          - row "Njia-Kwe Tipo Rota funcional Linha de memorização Caminhos invisíveis que encurtam a experiência de distância":
            - cell "Njia-Kwe":
              - link "Njia-Kwe":
                - /url: "#njia-kwe"
            - cell "Tipo Rota funcional"
            - cell "Linha de memorização Caminhos invisíveis que encurtam a experiência de distância":
              - text: Linha de memorização
              - emphasis: Caminhos invisíveis que encurtam a experiência de distância
          - row "Nzu-Chi Tipo Urbano Linha de memorização Chi-Oa de conhecimento na borda leste do Rimba Ngozi":
            - cell "Nzu-Chi":
              - link "Nzu-Chi":
                - /url: "#nzu-chi"
            - cell "Tipo Urbano"
            - cell "Linha de memorização Chi-Oa de conhecimento na borda leste do Rimba Ngozi":
              - text: Linha de memorização
              - emphasis: Chi-Oa de conhecimento na borda leste do Rimba Ngozi
          - row "Omi-Kwe Tipo Urbano Linha de memorização Chi-Oa de passagem nas planícies, composição fluida":
            - cell "Omi-Kwe":
              - link "Omi-Kwe":
                - /url: "#omi-kwe"
            - cell "Tipo Urbano"
            - cell "Linha de memorização Chi-Oa de passagem nas planícies, composição fluida":
              - text: Linha de memorização
              - emphasis: Chi-Oa de passagem nas planícies, composição fluida
          - row "Orunjó Tipo Urbano Linha de memorização A cidade atrás da floresta, o céu que dança":
            - cell "Orunjó":
              - link "Orunjó":
                - /url: "#orunj%C3%B3"
            - cell "Tipo Urbano"
            - cell "Linha de memorização A cidade atrás da floresta, o céu que dança":
              - text: Linha de memorização
              - emphasis: A cidade atrás da floresta, o céu que dança
          - row "Rimba Ngozi Tipo Regional Linha de memorização A floresta sagrada, arquivo vivo entre as planícies e a cidade":
            - cell "Rimba Ngozi":
              - link "Rimba Ngozi":
                - /url: "#rimba-ngozi"
            - cell "Tipo Regional"
            - cell "Linha de memorização A floresta sagrada, arquivo vivo entre as planícies e a cidade":
              - text: Linha de memorização
              - emphasis: A floresta sagrada, arquivo vivo entre as planícies e a cidade
    - heading "Entradas detalhadas" [level=2]
    - heading "Akwu" [level=3]
    - paragraph:
      - strong: "Tipo:"
      - text: câmara cosmológica
      - strong: "Etimologia:"
      - text: Igbo, aquilo que sustenta, a palma aberta que carrega
    - blockquote:
      - paragraph:
        - emphasis:
          - text: A câmara fechada que contém Korú. Korú é o mundo;
          - button "Akwu"
          - text: é o que o contém.
    - 'region "Tabela: Atributo, Valor"':
      - table:
        - rowgroup:
          - row "Atributo Valor":
            - columnheader "Atributo"
            - columnheader "Valor"
        - rowgroup:
          - row "Bomi Veh Valor Não aplicável, contém o Bomi Veh":
            - cell "Bomi Veh"
            - cell "Valor Não aplicável, contém o Bomi Veh"
          - row "Zoeji Valor Não aplicável, contém o Zoeji":
            - cell "Zoeji"
            - cell "Valor Não aplicável, contém o Zoeji"
          - 'row "Luz Valor Emitida pelo teto em dois estados: Oru (dourado) e Temu (lilás-frio)"':
            - cell "Luz"
            - 'cell "Valor Emitida pelo teto em dois estados: Oru (dourado) e Temu (lilás-frio)"'
          - row "Acesso Valor Não se acessa, é o container de tudo":
            - cell "Acesso"
            - cell "Valor Não se acessa, é o container de tudo"
    - paragraph:
      - strong: "Para memorizar:"
      - text: Korú é o mundo; Akwu é a câmara que o contém. O Akwu não está no mapa,
      - emphasis: é
      - text: o mapa. Tudo que existe em Korú está dentro dele. O teto do Akwu é a única fonte de luz do mundo.
    - paragraph:
      - strong: "Ver também:"
    - list:
      - listitem:
        - link "Rimba Ngozi":
          - /url: "#rimba-ngozi"
        - text: ", onde a luz do Akwu chega filtrada pelas"
        - button "Ariku"
      - listitem:
        - link "Bomi-Weh":
          - /url: "#bomi-weh"
        - text: ", onde a luz do Akwu chega sem filtro"
    - paragraph:
      - text: "→ Documentado em:"
      - link "Parte 01, Física & Cosmologia":
        - /url: /biblia/parte-01
      - text: ·
      - link "Parte 02, Geografia":
        - /url: /biblia/parte-02
    - heading "Base de Orike" [level=3]
    - paragraph:
      - strong: "Tipo:"
      - text: ponto único no
      - button "Rimba Ngozi"
      - strong: "Localização:"
      - text: centro do Rimba Ngozi
    - blockquote:
      - paragraph:
        - emphasis:
          - text: O entorno imediato da Ariku mais antiga, onde o arquivo vai até a Era I e o
          - button "Zoeji"
          - text: é tão denso que vaza sem contato.
    - 'region "Tabela: Atributo, Valor (2)"':
      - table:
        - rowgroup:
          - row "Atributo Valor":
            - columnheader "Atributo"
            - columnheader "Valor"
        - rowgroup:
          - row "Bomi Veh Valor O mais rico da floresta, Ubomi-chi com memória da Era I":
            - cell "Bomi Veh"
            - cell "Valor O mais rico da floresta, Ubomi-chi com memória da Era I"
          - row "Zoeji Valor Máximo da floresta, vazamentos sem contato físico no raio de Orike":
            - cell "Zoeji"
            - cell "Valor Máximo da floresta, vazamentos sem contato físico no raio de Orike"
          - row "Acesso Valor Requer preparo, alta frequência para visita casual":
            - cell "Acesso"
            - cell "Valor Requer preparo, alta frequência para visita casual"
          - row "Distinção Valor Orike nunca cabe inteira em nenhum frame. Contato pela raiz, não pelo tronco principal.":
            - cell "Distinção"
            - cell "Valor Orike nunca cabe inteira em nenhum frame. Contato pela raiz, não pelo tronco principal."
    - paragraph:
      - strong: "Para memorizar:"
      - button "Orike"
      - text: não transmite palavras. Transmite pressão, temperatura, peso. Entrar no raio dela é entrar em arquivo físico, a informação pressiona antes de ser processada.
    - paragraph:
      - strong: "Ver também:"
    - list:
      - listitem:
        - link "Rimba Ngozi":
          - /url: "#rimba-ngozi"
        - text: ", floresta onde Orike está"
      - listitem:
        - link "Círculo Azul-Frio":
          - /url: "#c%C3%ADrculo-azul-frio"
        - text: ", perto da base de Orike"
      - listitem:
        - link "Jobi-Koro":
          - /url: "#jobi-koro"
        - text: ", o único arquivo mais denso, mas inacessível"
    - paragraph:
      - text: "→ Documentado em:"
      - link "Parte 02, Geografia":
        - /url: /biblia/parte-02
      - text: ·
      - link "Parte 04, Criaturas (Ariku)":
        - /url: /biblia/parte-04
      - text: "→ Aparece no livro: Capítulo III ("
      - button "Temiku"
      - text: encosta a testa na raiz de Orike e recebe a direção do apagamento)
    - heading "Bomi-Weh" [level=3]
    - paragraph:
      - strong: "Tipo:"
      - text: zona regional, planícies abertas
      - strong: "Etimologia:"
      - text: Malaio Bumi = terra + Coreano Weh = lugar de passagem
    - blockquote:
      - paragraph:
        - emphasis: As planícies onde o teto do Akwu não tem filtro, luz crua, sem sombra, sem Ariku.
    - 'region "Tabela: Atributo, Valor (3)"':
      - table:
        - rowgroup:
          - row "Atributo Valor":
            - columnheader "Atributo"
            - columnheader "Valor"
        - rowgroup:
          - row "Bomi Veh Valor Lilás ativo, sem dossel de Ariku para mediar":
            - cell "Bomi Veh"
            - cell "Valor Lilás ativo, sem dossel de Ariku para mediar"
          - row "Zoeji Valor Normal, sem densidade especial":
            - cell "Zoeji"
            - cell "Valor Normal, sem densidade especial"
          - row "Luz durante Mwanga Valor Dourado intenso sem sombra. Mais forte que na floresta.":
            - cell "Luz durante Mwanga"
            - cell "Valor Dourado intenso sem sombra. Mais forte que na floresta."
          - row "Luz durante Temu Valor Lilás do teto encontra lilás do chão, sem distinção entre cima e baixo":
            - cell "Luz durante Temu"
            - cell "Valor Lilás do teto encontra lilás do chão, sem distinção entre cima e baixo"
          - row "Acesso Valor Livre":
            - cell "Acesso"
            - cell "Valor Livre"
          - row "Função Valor Nomadismo, festividades, encontros formais entre Chi-Oa":
            - cell "Função"
            - cell "Valor Nomadismo, festividades, encontros formais entre Chi-Oa"
    - paragraph:
      - strong: "Para memorizar:"
      - button "Bomi-Weh"
      - text: é o oposto do Rimba Ngozi, aberto, sem filtro, sem arquivo. A luz chega bruta. Sem Ariku = sem mediação = sem estrutura permanente possível.
    - paragraph:
      - strong: "Ver também:"
    - list:
      - listitem:
        - link "Njia-Kwe":
          - /url: "#njia-kwe"
        - text: ", rotas que atravessam o Bomi-Weh"
      - listitem:
        - link "Omi-Kwe":
          - /url: "#omi-kwe"
        - text: ","
        - button "Chi-Oa"
        - text: localizado no Bomi-Weh
      - listitem:
        - link "Rimba Ngozi":
          - /url: "#rimba-ngozi"
        - text: ", o oposto: filtrado, arquivado, denso"
      - listitem:
        - link "Chi-Oa":
          - /url: "#chi-oa"
        - text: ", alguns existem no Bomi-Weh (estrutura mais simples)"
    - paragraph:
      - text: "→ Documentado em:"
      - link "Parte 02, Geografia":
        - /url: /biblia/parte-02
    - heading "Chi-Oa" [level=3]
    - paragraph:
      - strong: "Tipo:"
      - text: conceito de habitação comunitária
      - strong: "Etimologia:"
      - text: Igbo, espírito da comunidade
    - blockquote:
      - paragraph:
        - emphasis: Qualquer assentamento permanente de Korú, estrutura em espiral ao redor de núcleo comunitário, separação por frequência e vegetação.
    - 'region "Tabela: Atributo, Valor (4)"':
      - table:
        - rowgroup:
          - row "Atributo Valor":
            - columnheader "Atributo"
            - columnheader "Valor"
        - rowgroup:
          - row "Estrutura Valor Mandala arquitetônica em espiral":
            - cell "Estrutura"
            - cell "Valor Mandala arquitetônica em espiral"
          - row "Separação interna Valor Vegetação e frequência, não paredes":
            - cell "Separação interna"
            - cell "Valor Vegetação e frequência, não paredes"
          - row "Jobi-Ariku Valor Presentes em todos os Chi-Oa permanentes":
            - cell "Jobi-Ariku"
            - cell "Valor Presentes em todos os Chi-Oa permanentes"
          - row "Governo Valor Cada Chi-Oa tem seu Oa-Chi, sem hierarquia entre Chi-Oa":
            - cell "Governo"
            - cell "Valor Cada Chi-Oa tem seu Oa-Chi, sem hierarquia entre Chi-Oa"
          - row "Pontos de ressonância Valor Todo Chi-Oa tem pontos de Zoeji mais denso, transmitidos oralmente":
            - cell "Pontos de ressonância"
            - cell "Valor Todo Chi-Oa tem pontos de Zoeji mais denso, transmitidos oralmente"
    - paragraph:
      - strong: "Para memorizar:"
      - text: Chi-Oa não é apenas "cidade", é a forma como criaturas acordam viver juntas. A espiral ao redor do núcleo reflete a física do Zoeji (espiral). O coletivo no centro, o privado nas bordas.
    - paragraph:
      - strong: "Chi-Oa conhecidos:"
    - list:
      - listitem:
        - link "Orunjó":
          - /url: "#orunj%C3%B3"
        - text: ", o maior, atrás do Rimba Ngozi"
      - listitem:
        - link "Omi-Kwe":
          - /url: "#omi-kwe"
        - text: ", nas planícies, fluido"
      - listitem:
        - link "Nzu-Chi":
          - /url: "#nzu-chi"
        - text: ", borda leste da floresta, conhecimento"
    - paragraph:
      - strong: "Ver também:"
    - list:
      - listitem:
        - link "Jobi-Ariku":
          - /url: "#jobi-ariku"
        - text: ", as estruturas físicas dos Chi-Oa"
      - listitem:
        - link "Ima-ri":
          - /url: "#ima-ri"
        - text: ", espaços de aprendizado dentro dos Chi-Oa"
    - paragraph:
      - text: "→ Documentado em:"
      - link "Parte 02, Geografia":
        - /url: /biblia/parte-02
      - text: ·
      - link "Parte 07, Cultura & Cotidiano":
        - /url: /biblia/parte-07
    - heading "Círculo Azul-Frio" [level=3]
    - paragraph:
      - strong: "Tipo:"
      - text: ponto único no Rimba Ngozi
      - strong: "Localização:"
      - text: interior médio do Rimba Ngozi, clareira próxima à base de Orike
      - strong: "Nome oficial:"
      - text: nenhum. Chamado de "o círculo".
    - blockquote:
      - paragraph:
        - emphasis:
          - text: Onde
          - button "Amara"
          - text: se dissolveu, o solo recebeu memória
          - button "Onkweri"
          - text: e frequência
          - button "Azuri"
          - text: ao mesmo tempo e não sabe onde arquivar.
    - 'region "Tabela: Atributo, Valor (5)"':
      - table:
        - rowgroup:
          - row "Atributo Valor":
            - columnheader "Atributo"
            - columnheader "Valor"
        - rowgroup:
          - row "Bomi Veh Valor Azul-esbranquiçado frio, único caso estável documentado":
            - cell "Bomi Veh"
            - cell "Valor Azul-esbranquiçado frio, único caso estável documentado"
          - row "Zoeji Valor Levemente mais denso, eco da presença de Oruku":
            - cell "Zoeji"
            - cell "Valor Levemente mais denso, eco da presença de Oruku"
          - row "Escala Valor Pequeno. Não monumental.":
            - cell "Escala"
            - cell "Valor Pequeno. Não monumental."
          - row "Fosforescência Valor Horizontal e suave, como todo Bomi Veh, mas na cor errada":
            - cell "Fosforescência"
            - cell "Valor Horizontal e suave, como todo Bomi Veh, mas na cor errada"
          - row "Status no sistema Valor Frequência sem categoria. O solo está segurando, esperando.":
            - cell "Status no sistema"
            - cell "Valor Frequência sem categoria. O solo está segurando, esperando."
    - paragraph:
      - strong: "Para memorizar:"
      - text: o
      - button "Bomi Veh"
      - text: processa tudo, exceto isso. Amara +
      - button "Oruku"
      - text: no mesmo ponto ao mesmo tempo criou combinação sem precedente. O círculo permanece porque o sistema não tem onde colocar o que recebeu. É a única marca física de Oruku no mundo.
    - paragraph:
      - strong: "Para ilustrações:"
      - text: o azul não ilumina o entorno. Não projeta luz para cima. É frio de frequência, não de temperatura. Contrasta com o lilás ao redor pela paleta, não pela intensidade.
    - paragraph:
      - strong: "Ver também:"
    - list:
      - listitem:
        - link "Base de Orike":
          - /url: "#base-de-orike"
        - text: ", perto do círculo"
      - listitem:
        - link "Rimba Ngozi":
          - /url: "#rimba-ngozi"
        - text: ", floresta onde o círculo está"
      - listitem:
        - text: Amara,
        - link "Parte 05, Personagens":
          - /url: /biblia/parte-05
      - listitem:
        - text: Oruku,
        - link "Parte 05, Personagens":
          - /url: /biblia/parte-05
      - listitem:
        - text: Temiku, origem vinculada ao círculo,
        - link "Parte 05, Personagens":
          - /url: /biblia/parte-05
    - paragraph:
      - text: "→ Documentado em:"
      - link "Parte 02, Geografia":
        - /url: /biblia/parte-02
      - text: ·
      - link "Parte 03, Ecossistema (Bomi Veh azul-frio)":
        - /url: /biblia/parte-03
      - text: "→ Aparece no livro: Capítulo I (Temiku o verifica toda vez que passa) · Epílogo (Temiku coloca a pedra sobre o círculo)"
    - heading "Clareira Leste" [level=3]
    - paragraph:
      - strong: "Tipo:"
      - text: sub-local específico do Rimba Ngozi
      - strong: "Localização:"
      - text: interior médio do Rimba Ngozi, acessível de
      - button "Orunjó"
    - blockquote:
      - paragraph:
        - emphasis:
          - text: A clareira de
          - button "Ima-ri"
          - text: mais próxima de Orunjó, onde um Azuri olhou para Temiku sem razão funcional e o solo registrou o olhar.
    - 'region "Tabela: Atributo, Valor (6)"':
      - table:
        - rowgroup:
          - row "Atributo Valor":
            - columnheader "Atributo"
            - columnheader "Valor"
        - rowgroup:
          - row "Bomi Veh Valor Rico, frequência residual de aulas acumulada":
            - cell "Bomi Veh"
            - cell "Valor Rico, frequência residual de aulas acumulada"
          - row "Zoeji Valor Normal-espiral":
            - cell "Zoeji"
            - cell "Valor Normal-espiral"
          - row "Evento documentado Valor Azuri apareceu aos 14 ciclos de Temiku. Bomi Veh ficou com veias azul-frias por 3 dias.":
            - cell "Evento documentado"
            - cell "Valor Azuri apareceu aos 14 ciclos de Temiku. Bomi Veh ficou com veias azul-frias por 3 dias."
          - row "Uso atual Valor Aulas de Ima-ri, leitura de Bomi Veh, contato com Ariku":
            - cell "Uso atual"
            - cell "Valor Aulas de Ima-ri, leitura de Bomi Veh, contato com Ariku"
    - paragraph:
      - strong: "Para memorizar:"
      - text: a clareira leste é o lugar onde o mundo percebeu Temiku antes de ela perceber o que era. O Azuri não tinha razão funcional para aparecer, e o solo registrou a interação como se fosse ela, não o Azuri, a novidade.
    - paragraph:
      - strong: "Ver também:"
    - list:
      - listitem:
        - link "Clareiras de Ima-ri":
          - /url: "#clareiras-de-ima-ri"
        - text: ", o tipo de lugar que a clareira leste é"
      - listitem:
        - link "Ima-ri":
          - /url: "#ima-ri"
        - text: ", o sistema de aprendizado"
      - listitem:
        - link "Rimba Ngozi":
          - /url: "#rimba-ngozi"
        - text: ", floresta onde está"
    - paragraph:
      - text: "→ Documentado em:"
      - link "Parte 02, Geografia":
        - /url: /biblia/parte-02
      - text: "→ Aparece no livro: Capítulo I (a cena dos 14 ciclos de Temiku)"
    - heading "Clareiras de Ima-ri" [level=3]
    - paragraph:
      - strong: "Tipo:"
      - text: sub-locais do Rimba Ngozi
      - strong: "Localização:"
      - text: interior médio da floresta, não no centro, não nas bordas
    - blockquote:
      - paragraph:
        - emphasis:
          - text: Clareiras naturais onde Ariku com
          - button "Ubomi-chi"
          - text: ricos permitem transmissão de conhecimento por contato da testa.
    - 'region "Tabela: Atributo, Valor (7)"':
      - table:
        - rowgroup:
          - row "Atributo Valor":
            - columnheader "Atributo"
            - columnheader "Valor"
        - rowgroup:
          - row "Bomi Veh Valor Mais rico que o entorno, emoção intensa de crianças alimenta os Ubomi-chi":
            - cell "Bomi Veh"
            - cell "Valor Mais rico que o entorno, emoção intensa de crianças alimenta os Ubomi-chi"
          - row "Zoeji Valor Normal-espiral":
            - cell "Zoeji"
            - cell "Valor Normal-espiral"
          - row "Acesso Valor Livre para estudantes com professores de Ima-ri":
            - cell "Acesso"
            - cell "Valor Livre para estudantes com professores de Ima-ri"
          - row "Localização estratégica Valor Interior médio, arquivo suficientemente profundo sem o peso do centro":
            - cell "Localização estratégica"
            - cell "Valor Interior médio, arquivo suficientemente profundo sem o peso do centro"
    - paragraph:
      - strong: "Para memorizar:"
      - text: as clareiras de Ima-ri estão onde a floresta é densa o suficiente para ter arquivo, mas não tão densa que a frequência sufoque. O aprendizado aqui é físico, a testa toca a casca e impressões chegam, não palavras.
    - paragraph:
      - strong: "Ver também:"
    - list:
      - listitem:
        - link "Clareira Leste":
          - /url: "#clareira-leste"
        - text: ", a mais documentada narrativamente"
      - listitem:
        - link "Ima-ri":
          - /url: "#ima-ri"
        - text: ", o sistema de aprendizado"
      - listitem:
        - link "Ima-ri de Orunjó":
          - /url: "#jobi-ariku"
        - text: ", versão urbana sem Ariku naturais"
    - paragraph:
      - text: "→ Documentado em:"
      - link "Parte 02, Geografia":
        - /url: /biblia/parte-02
      - text: ·
      - link "Parte 07, Cultura & Cotidiano":
        - /url: /biblia/parte-07
    - heading "Ikwe" [level=3]
    - paragraph:
      - strong: "Tipo:"
      - text: continental
      - strong: "Etimologia:"
      - text: Igbo, aquele que consente, o que abre passagem
    - blockquote:
      - paragraph:
        - emphasis: O ato de habitar, não o nome de uma terra, mas o nome de estar nela.
    - 'region "Tabela: Atributo, Valor (8)"':
      - table:
        - rowgroup:
          - row "Atributo Valor":
            - columnheader "Atributo"
            - columnheader "Valor"
        - rowgroup:
          - row "Composição Valor Bomi-Weh (planícies) + Rimba Ngozi (floresta) + Chi-Oa (assentamentos)":
            - cell "Composição"
            - cell "Valor Bomi-Weh (planícies) + Rimba Ngozi (floresta) + Chi-Oa (assentamentos)"
          - row "Jobi-Koro Valor Dentro das bordas da floresta, não zona separada":
            - cell "Jobi-Koro"
            - cell "Valor Dentro das bordas da floresta, não zona separada"
          - row "Vista aérea Valor Formas orgânicas como raízes. Manchas de musgo = Bomi Veh. Cinza = Jobi-Koro.":
            - cell "Vista aérea"
            - cell "Valor Formas orgânicas como raízes. Manchas de musgo = Bomi Veh. Cinza = Jobi-Koro."
          - row "Nomenclatura Valor Relacional, não geopolítica, o ato de habitar, não a massa de terra":
            - cell "Nomenclatura"
            - cell "Valor Relacional, não geopolítica, o ato de habitar, não a massa de terra"
    - paragraph:
      - strong: "Para memorizar:"
      - button "Ikwe"
      - text: não é o nome de um continente, é o nome de uma relação. Nomear Ikwe é declarar pertencimento ao ato de estar em Korú.
    - paragraph:
      - strong: "Ver também:"
    - list:
      - listitem:
        - link "Akwu":
          - /url: "#akwu"
        - text: ", o que contém Ikwe"
      - listitem:
        - link "Bomi-Weh":
          - /url: "#bomi-weh"
        - text: ", zona aberta de Ikwe"
      - listitem:
        - link "Rimba Ngozi":
          - /url: "#rimba-ngozi"
        - text: ", zona central de Ikwe"
    - paragraph:
      - text: "→ Documentado em:"
      - link "Parte 02, Geografia":
        - /url: /biblia/parte-02
    - heading "Ima-ri" [level=3]
    - paragraph:
      - strong: "Tipo:"
      - text: tipo de lugar (não instituição)
      - strong: "Etimologia:"
      - text: Yoruba, lugar do conhecimento
    - blockquote:
      - paragraph:
        - emphasis: Qualquer lugar com Ariku e Ubomi-chi ricos onde conhecimento se transmite pelo toque da testa, não uma escola, um tipo de espaço.
    - 'region "Tabela: Tipo de Ima-ri, Localização, Profundidade de arquivo"':
      - table:
        - rowgroup:
          - row "Tipo de Ima-ri Localização Profundidade de arquivo":
            - columnheader "Tipo de Ima-ri"
            - columnheader "Localização"
            - columnheader "Profundidade de arquivo"
        - rowgroup:
          - row "Do Rimba Ngozi Localização Clareiras naturais da floresta Profundidade de arquivo Profunda, acessa eras históricas":
            - cell "Do Rimba Ngozi"
            - cell "Localização Clareiras naturais da floresta"
            - cell "Profundidade de arquivo Profunda, acessa eras históricas"
          - row "De Chi-Oa Localização Dentro das estruturas urbanas Profundidade de arquivo Recente, arquivo do Chi-Oa":
            - cell "De Chi-Oa"
            - cell "Localização Dentro das estruturas urbanas"
            - cell "Profundidade de arquivo Recente, arquivo do Chi-Oa"
          - row "Itinerante Localização Qualquer ponto com Ariku Profundidade de arquivo Variável":
            - cell "Itinerante"
            - cell "Localização Qualquer ponto com Ariku"
            - cell "Profundidade de arquivo Variável"
    - paragraph:
      - strong: "Para memorizar:"
      - text: "Ima-ri não é um prédio, é uma condição. Onde há Ariku com Ubomi-chi e uma criatura disposta a encostar a testa, há Ima-ri. A diferença entre as Ima-ri do Rimba Ngozi e as de Orunjó é a profundidade do arquivo: anos vs. eras."
    - paragraph:
      - strong: "Ver também:"
    - list:
      - listitem:
        - link "Clareiras de Ima-ri":
          - /url: "#clareiras-de-ima-ri"
        - text: ", versão no Rimba Ngozi"
      - listitem:
        - link "Orunjó":
          - /url: "#orunj%C3%B3"
        - text: ", tem Ima-ri interna"
      - listitem:
        - link "Nzu-Chi":
          - /url: "#nzu-chi"
        - text: ", Chi-Oa especializado em Ima-ri"
    - paragraph:
      - text: "→ Documentado em:"
      - link "Parte 02, Geografia":
        - /url: /biblia/parte-02
      - text: ·
      - link "Parte 07, Cultura & Cotidiano":
        - /url: /biblia/parte-07
    - heading "Jobi-Ariku" [level=3]
    - paragraph:
      - strong: "Tipo:"
      - text: estrutura habitada
      - strong: "Etimologia:"
      - text: Jobi (forma Bambara) + Ariku
    - blockquote:
      - paragraph:
        - emphasis: As casas de Orunjó, pedra escura com Ubomi-chi nas paredes. Paredes que pulsam estão vivas. Paredes que param de pulsar são alerta.
    - 'region "Tabela: Atributo, Valor (9)"':
      - table:
        - rowgroup:
          - row "Atributo Valor":
            - columnheader "Atributo"
            - columnheader "Valor"
        - rowgroup:
          - row "Material base Valor Pedra escura local":
            - cell "Material base"
            - cell "Valor Pedra escura local"
          - row "Componente vivo Valor Ubomi-chi crescem nas paredes ao longo de gerações":
            - cell "Componente vivo"
            - cell "Valor Ubomi-chi crescem nas paredes ao longo de gerações"
          - row "Sinal de saúde Valor Pulsação lilás nas rachaduras":
            - cell "Sinal de saúde"
            - cell "Valor Pulsação lilás nas rachaduras"
          - row "Sinal de alerta Valor Seção de parede que para de pulsar, colônia em morte":
            - cell "Sinal de alerta"
            - cell "Valor Seção de parede que para de pulsar, colônia em morte"
          - row "Adaptação Valor Crescem em direção a onde há mais frequência emocional dos habitantes":
            - cell "Adaptação"
            - cell "Valor Crescem em direção a onde há mais frequência emocional dos habitantes"
    - paragraph:
      - strong: "Para memorizar:"
      - button "Jobi-Ariku"
      - text: é habitação viva, a parede sente quem mora nela. Uma câmara velha tem o padrão de frequência do habitante impresso. Abandonar uma Jobi-Ariku por muito tempo é deixar os Ubomi-chi sem alimentação.
    - paragraph:
      - strong: "Ver também:"
    - list:
      - listitem:
        - link "Orunjó":
          - /url: "#orunj%C3%B3"
        - text: ", Chi-Oa onde as Jobi-Ariku são mais desenvolvidas"
      - listitem:
        - link "Ubomi-chi":
          - /url: /biblia/parte-04
        - text: ", o que torna as paredes vivas"
      - listitem:
        - link "Chi-Oa":
          - /url: "#chi-oa"
        - text: ", contexto de habitação"
    - paragraph:
      - text: "→ Documentado em:"
      - link "Parte 02, Geografia":
        - /url: /biblia/parte-02
      - text: ·
      - link "Parte 07, Cultura & Cotidiano":
        - /url: /biblia/parte-07
    - heading "Jobi-Koro" [level=3]
    - paragraph:
      - strong: "Tipo:"
      - text: limiar permanente
      - strong: "Etimologia:"
      - text: Bambara, Koro = o antigo + Jo = forma
      - strong: "Nome local:"
      - emphasis: memórias em pé
    - blockquote:
      - paragraph:
        - emphasis: Ruínas da Era IV engolidas pela floresta, onde o solo parou de processar e o passado e o presente existem ao mesmo tempo.
    - 'region "Tabela: Atributo, Valor (10)"':
      - table:
        - rowgroup:
          - row "Atributo Valor":
            - columnheader "Atributo"
            - columnheader "Valor"
        - rowgroup:
          - row "Bomi Veh Valor Cinza permanente, memória sem destinatário, sem rota de processamento":
            - cell "Bomi Veh"
            - cell "Valor Cinza permanente, memória sem destinatário, sem rota de processamento"
          - row "Zoeji Valor Colapsado, passado e presente simultâneos":
            - cell "Zoeji"
            - cell "Valor Colapsado, passado e presente simultâneos"
          - row "Limiar Valor Permanente, diferente dos limiares temporários do Asa Temu":
            - cell "Limiar"
            - cell "Valor Permanente, diferente dos limiares temporários do Asa Temu"
          - row "Ariku internas Valor Mais escuras. Interior vermelho mais intenso. Como coisa presa.":
            - cell "Ariku internas"
            - cell "Valor Mais escuras. Interior vermelho mais intenso. Como coisa presa."
          - row "Nkosi-ha Valor Não entram. Param na entrada.":
            - cell "Nkosi-ha"
            - cell "Valor Não entram. Param na entrada."
          - row "Acesso Valor Restrito, Regra 06":
            - cell "Acesso"
            - cell "Valor Restrito, Regra 06"
    - paragraph:
      - strong: "Estados de acesso:"
    - list:
      - listitem:
        - text: Asa normal → apenas
        - button "Isilo-Ori"
      - listitem:
        - text: Asa
        - button "Temu"
        - text: → ninguém sem missão declarada ao
        - button "Oa-Chi"
      - listitem: "Temiku → caso sem precedente: ser de limiar que habita o limiar em vez de atravessá-lo"
    - paragraph:
      - strong: "Para memorizar:"
      - button "Jobi-Koro"
      - text: não são "ruínas" no sentido de destruição, são memórias em pé. O problema não é o que foi destruído, é o que ficou preso. O Bomi Veh cinza não é morto, é congestionado. A memória está lá, sem endereço.
    - paragraph:
      - strong: "Ver também:"
    - list:
      - listitem:
        - link "Rimba Ngozi":
          - /url: "#rimba-ngozi"
        - text: ", floresta que engoliu as Jobi-Koro"
      - listitem:
        - link "Círculo Azul-Frio":
          - /url: "#c%C3%ADrculo-azul-frio"
        - text: ", outro lugar de frequência anômala (mas oposta, este aguarda, não prende)"
      - listitem:
        - link "Regra 06":
          - /url: /biblia/parte-06
        - text: ", regra de acesso"
      - listitem:
        - link "Era IV":
          - /url: /biblia/parte-08
        - text: ", origem histórica"
    - paragraph:
      - text: "→ Documentado em:"
      - link "Parte 02, Geografia":
        - /url: /biblia/parte-02
      - text: ·
      - link "Parte 06, Regras":
        - /url: /biblia/parte-06
      - text: ·
      - link "Parte 08, Linha do Tempo":
        - /url: /biblia/parte-08
      - text: "→ Aparece no livro: Capítulo II (missão), Capítulo V (Temiku entra e habita o limiar), Capítulo VI (Temiku oferece memórias)"
    - heading "Njia-Kwe" [level=3]
    - paragraph:
      - strong: "Tipo:"
      - text: rota funcional
      - strong: "Etimologia:"
      - text: Swahili Njia = caminho + Igbo Kwe = que abre
    - blockquote:
      - paragraph:
        - emphasis: Caminhos invisíveis entre Chi-Oa que encurtam a experiência de distância, onde o Zoeji é mais fino porque muitos já chegaram.
    - 'region "Tabela: Atributo, Valor (11)"':
      - table:
        - rowgroup:
          - row "Atributo Valor":
            - columnheader "Atributo"
            - columnheader "Valor"
        - rowgroup:
          - row "Natureza Valor Não são trilhas físicas, são zonas onde o Zoeji está mais fino":
            - cell "Natureza"
            - cell "Valor Não são trilhas físicas, são zonas onde o Zoeji está mais fino"
          - row "Bomi Veh Valor Levemente comprimido ao longo da rota":
            - cell "Bomi Veh"
            - cell "Valor Levemente comprimido ao longo da rota"
          - row "Sinal Valor Detectável por Ima-Kwe experientes, não visível a olho nu":
            - cell "Sinal"
            - cell "Valor Detectável por Ima-Kwe experientes, não visível a olho nu"
          - row "Formação Valor Era III, quando o fluxo entre Chi-Oa aumentou":
            - cell "Formação"
            - cell "Valor Era III, quando o fluxo entre Chi-Oa aumentou"
          - row "Duração Valor Persistem enquanto usadas. Abandono dissolve a rota.":
            - cell "Duração"
            - cell "Valor Persistem enquanto usadas. Abandono dissolve a rota."
          - row "Registro Valor Oral, nunca marcado fisicamente":
            - cell "Registro"
            - cell "Valor Oral, nunca marcado fisicamente"
    - paragraph:
      - strong: "Para memorizar:"
      - button "Njia-Kwe"
      - text: é o rastro deixado por criaturas que chegaram. O "passado de ter chegado" comprime o "presente de estar chegando". Quanto mais antiga a rota, mais presente está esse passado. Seguir uma Njia-Kwe é chegar mais inteiro.
    - paragraph:
      - strong: "Ver também:"
    - list:
      - listitem:
        - link "Bomi-Weh":
          - /url: "#bomi-weh"
        - text: ", onde as Njia-Kwe mais longas atravessam"
      - listitem:
        - link "Rimba Ngozi":
          - /url: "#rimba-ngozi"
        - text: ", Njia-Kwe também dentro da floresta"
      - listitem:
        - link "Zoeji":
          - /url: /biblia/parte-01
        - text: ", o tempo espiral que as Njia-Kwe tornam mais permeável"
    - paragraph:
      - text: "→ Documentado em:"
      - link "Parte 02, Geografia":
        - /url: /biblia/parte-02
      - text: ·
      - link "Parte 08, Linha do Tempo, Era III":
        - /url: /biblia/parte-08
    - heading "Nzu-Chi" [level=3]
    - paragraph:
      - strong: "Tipo:"
      - text: Chi-Oa, assentamento urbano
      - strong: "Etimologia:"
      - text: Igbo Nzu = argila branca, base fundacional + Chi = espírito comunitário
    - blockquote:
      - paragraph:
        - emphasis:
          - text: Chi-Oa de conhecimento na borda leste do Rimba Ngozi, onde
          - button "Ima-Kwe"
          - text: se formam antes de chegar a Orunjó.
    - 'region "Tabela: Atributo, Valor (12)"':
      - table:
        - rowgroup:
          - row "Atributo Valor":
            - columnheader "Atributo"
            - columnheader "Valor"
        - rowgroup:
          - row "Localização Valor Bordas leste do Rimba Ngozi":
            - cell "Localização"
            - cell "Valor Bordas leste do Rimba Ngozi"
          - row "Característica Valor Alta concentração de Ima-Kwe":
            - cell "Característica"
            - cell "Valor Alta concentração de Ima-Kwe"
          - row "Ima-ri Valor Ampla, com acesso direto a Ariku da borda da floresta":
            - cell "Ima-ri"
            - cell "Valor Ampla, com acesso direto a Ariku da borda da floresta"
          - row "Bomi Veh Valor Rico, alimentado pelas Ariku da borda":
            - cell "Bomi Veh"
            - cell "Valor Rico, alimentado pelas Ariku da borda"
          - 'row "Papel no mundo Valor Arquivo de borda: mais acessível que o centro, mais profundo que Orunjó"':
            - cell "Papel no mundo"
            - 'cell "Valor Arquivo de borda: mais acessível que o centro, mais profundo que Orunjó"'
    - paragraph:
      - strong: "Para memorizar:"
      - button "Nzu-Chi"
      - text: é onde o conhecimento tem acesso à floresta sem estar dentro dela. A borda do Rimba Ngozi filtra o peso do centro, profundidade acessível, não esmagadora.
    - paragraph:
      - emphasis: "Nota: não aparece na narrativa principal, documentado para integridade do mapa."
    - paragraph:
      - strong: "Ver também:"
    - list:
      - listitem:
        - link "Rimba Ngozi":
          - /url: "#rimba-ngozi"
        - text: ", floresta adjacente"
      - listitem:
        - link "Orunjó":
          - /url: "#orunj%C3%B3"
        - text: ", Chi-Oa maior ao qual Nzu-Chi é complementar"
      - listitem:
        - link "Ima-ri":
          - /url: "#ima-ri"
        - text: ", sistema de aprendizado especializado aqui"
    - paragraph:
      - text: "→ Documentado em:"
      - link "Parte 02, Geografia":
        - /url: /biblia/parte-02
    - heading "Omi-Kwe" [level=3]
    - paragraph:
      - strong: "Tipo:"
      - text: Chi-Oa, assentamento urbano
      - strong: "Etimologia:"
      - text: Yoruba Omi = fluido, corrente + Igbo Kwe = que abre
    - blockquote:
      - paragraph:
        - emphasis: Chi-Oa de passagem nas planícies, composição variável, alta presença de nômades, ponto de confluência do Bomi-Weh.
    - 'region "Tabela: Atributo, Valor (13)"':
      - table:
        - rowgroup:
          - row "Atributo Valor":
            - columnheader "Atributo"
            - columnheader "Valor"
        - rowgroup:
          - row "Localização Valor Planícies do Bomi-Weh, distante do Rimba Ngozi":
            - cell "Localização"
            - cell "Valor Planícies do Bomi-Weh, distante do Rimba Ngozi"
          - row "Característica Valor Alta rotatividade, nômades e delegações em passagem":
            - cell "Característica"
            - cell "Valor Alta rotatividade, nômades e delegações em passagem"
          - row "Ima-ri Valor Pequena, sem Ariku naturais, usa Ubomi-chi cultivados":
            - cell "Ima-ri"
            - cell "Valor Pequena, sem Ariku naturais, usa Ubomi-chi cultivados"
          - row "Bomi Veh Valor Moderado, ativo pelo fluxo, sem profundidade de arquivo":
            - cell "Bomi Veh"
            - cell "Valor Moderado, ativo pelo fluxo, sem profundidade de arquivo"
          - row "Papel no mundo Valor Ponto de confluência entre Chi-Oa do Bomi-Weh. Temi parte de Omi-Kwe com frequência.":
            - cell "Papel no mundo"
            - cell "Valor Ponto de confluência entre Chi-Oa do Bomi-Weh. Temi parte de Omi-Kwe com frequência."
    - paragraph:
      - strong: "Para memorizar:"
      - button "Omi-Kwe"
      - text: é o Chi-Oa que não prende, criaturas chegam e partem. O arquivo é raso porque o que alimenta os Ubomi-chi é frequência de passagem, não de permanência.
    - paragraph:
      - emphasis: "Nota: não aparece na narrativa principal, documentado para integridade do mapa."
    - paragraph:
      - strong: "Ver também:"
    - list:
      - listitem:
        - link "Bomi-Weh":
          - /url: "#bomi-weh"
        - text: ", planícies onde fica"
      - listitem:
        - link "Chi-Oa":
          - /url: "#chi-oa"
        - text: ", conceito de habitação"
      - listitem:
        - button "Temi"
        - text: ","
        - link "Parte 05, Personagens":
          - /url: /biblia/parte-05
    - paragraph:
      - text: "→ Documentado em:"
      - link "Parte 02, Geografia":
        - /url: /biblia/parte-02
    - heading "Orunjó" [level=3]
    - paragraph:
      - strong: "Tipo:"
      - text: Chi-Oa principal, assentamento urbano
      - strong: "Etimologia:"
      - text: Yoruba Orun = céu espiritual + Jo = dançar,
      - emphasis: o céu que dança
    - blockquote:
      - paragraph:
        - emphasis: A cidade atrás da floresta, o maior Chi-Oa, maior confluência de Ima-Kwe, paredes vivas com Ubomi-chi.
    - 'region "Tabela: Atributo, Valor (14)"':
      - table:
        - rowgroup:
          - row "Atributo Valor":
            - columnheader "Atributo"
            - columnheader "Valor"
        - rowgroup:
          - row "Localização Valor Atrás do Rimba Ngozi, você chega depois de atravessar a floresta":
            - cell "Localização"
            - cell "Valor Atrás do Rimba Ngozi, você chega depois de atravessar a floresta"
          - row "Bomi Veh Valor Rico, Ubomi-chi nas paredes de todas as Jobi-Ariku":
            - cell "Bomi Veh"
            - cell "Valor Rico, Ubomi-chi nas paredes de todas as Jobi-Ariku"
          - row "Zoeji Valor Espiral moderado":
            - cell "Zoeji"
            - cell "Valor Espiral moderado"
          - row "Luz durante Mwanga Valor Reflexo dourado das Ariku ao redor":
            - cell "Luz durante Mwanga"
            - cell "Valor Reflexo dourado das Ariku ao redor"
          - row "Luz durante Temu Valor Lilás frio das rachaduras dos Ubomi-chi":
            - cell "Luz durante Temu"
            - cell "Valor Lilás frio das rachaduras dos Ubomi-chi"
          - row "Governo Valor Oa-Chi com Orime, Isilo-Ori, Ima-Kwe":
            - cell "Governo"
            - cell "Valor Oa-Chi com Orime, Isilo-Ori, Ima-Kwe"
          - row "Acesso Valor Livre":
            - cell "Acesso"
            - cell "Valor Livre"
    - paragraph:
      - strong: "Sub-locais de Orunjó:"
    - list:
      - listitem: Núcleo Comunitário, governo, acordos, colônias mais antigas
      - listitem: Ima-ri, educação urbana com Ubomi-chi cultivados
      - listitem: Jobi-Ariku, habitações com paredes vivas
      - listitem: Câmaras privadas, delimitadas por frequência, não por paredes
    - paragraph:
      - strong: "Para memorizar:"
      - text: "Orunjó é o Chi-Oa que a floresta protege, você não vê a cidade antes de atravessar as Ariku. O nome diz tudo: o céu que dança. A relação entre o teto do Akwu e as Ariku cria exatamente isso, luz que se move conforme os galhos filtram."
    - paragraph:
      - strong: "Ver também:"
    - list:
      - listitem:
        - link "Rimba Ngozi":
          - /url: "#rimba-ngozi"
        - text: ", floresta que precede Orunjó"
      - listitem:
        - link "Jobi-Ariku":
          - /url: "#jobi-ariku"
        - text: ", estruturas de Orunjó"
      - listitem:
        - link "Jobi-Koro":
          - /url: "#jobi-koro"
        - text: ", as ruínas, que Orunjó deliberadamente não chama de ruínas"
      - listitem:
        - link "Chi-Oa":
          - /url: "#chi-oa"
        - text: ", conceito de habitação do qual Orunjó é o maior exemplo"
    - paragraph:
      - text: "→ Documentado em:"
      - link "Parte 02, Geografia":
        - /url: /biblia/parte-02
      - text: ·
      - link "Parte 07, Cultura & Cotidiano":
        - /url: /biblia/parte-07
      - text: "→ Aparece no livro: todos os capítulos, é o centro da narrativa"
    - heading "Rimba Ngozi" [level=3]
    - paragraph:
      - strong: "Tipo:"
      - text: regional, floresta sagrada
      - strong: "Etimologia:"
      - text: Malaio Rimba = floresta densa + Swahili Ngozi = bênção, pele
    - blockquote:
      - paragraph:
        - emphasis: A floresta sagrada entre as planícies e a cidade, arquivo vivo, filtro de luz, barreira e passagem ao mesmo tempo.
    - 'region "Tabela: Atributo, Valor (15)"':
      - table:
        - rowgroup:
          - row "Atributo Valor":
            - columnheader "Atributo"
            - columnheader "Valor"
        - rowgroup:
          - row "Troncos Valor Carvão escuro, quase roxo, verticais, alongados":
            - cell "Troncos"
            - cell "Valor Carvão escuro, quase roxo, verticais, alongados"
          - row "Interior das Ariku Valor Vermelho-sangue nas rachaduras, luz interna, não ferida":
            - cell "Interior das Ariku"
            - cell "Valor Vermelho-sangue nas rachaduras, luz interna, não ferida"
          - row "Bomi Veh Valor Lilás-rosado rico, fosforescência horizontal suave":
            - cell "Bomi Veh"
            - cell "Valor Lilás-rosado rico, fosforescência horizontal suave"
          - row "Atmosfera Valor Roxa-cinza filtrada. Dourado dappled durante Mwanga.":
            - cell "Atmosfera"
            - cell "Valor Roxa-cinza filtrada. Dourado dappled durante Mwanga."
          - row "Zoeji Valor Espiral denso, o passado está mais próximo aqui":
            - cell "Zoeji"
            - cell "Valor Espiral denso, o passado está mais próximo aqui"
          - row "Função Valor Arquivo vivo de Korú + filtro de luz + barreira natural de Orunjó":
            - cell "Função"
            - cell "Valor Arquivo vivo de Korú + filtro de luz + barreira natural de Orunjó"
    - paragraph:
      - strong: "Zonas internas:"
    - list:
      - listitem: Bordas, Ariku jovens, Jobi-Koro absorvidas
      - listitem: Interior médio, clareiras de Ima-ri, Ariku de meia vida
      - listitem: Centro, Orike, Bomi Veh mais denso, frequência máxima
    - paragraph:
      - strong: "Para memorizar:"
      - text: o Rimba Ngozi é a pele do mundo, é onde o Bomi Veh recebe, as Ariku processam e a luz é filtrada antes de chegar a qualquer criatura. Sem a floresta, a luz do teto chegaria crua. Com a floresta, chega traduzida.
    - paragraph:
      - strong: "Sub-locais:"
    - list:
      - listitem:
        - link "Círculo Azul-Frio":
          - /url: "#c%C3%ADrculo-azul-frio"
      - listitem:
        - link "Base de Orike":
          - /url: "#base-de-orike"
      - listitem:
        - link "Clareiras de Ima-ri":
          - /url: "#clareiras-de-ima-ri"
      - listitem:
        - link "Clareira Leste":
          - /url: "#clareira-leste"
      - listitem:
        - link "Jobi-Koro":
          - /url: "#jobi-koro"
        - text: (bordas)
    - paragraph:
      - strong: "Ver também:"
    - list:
      - listitem:
        - link "Bomi-Weh":
          - /url: "#bomi-weh"
        - text: ", o oposto: aberto, sem filtro"
      - listitem:
        - link "Orunjó":
          - /url: "#orunj%C3%B3"
        - text: ", a cidade que o Rimba Ngozi precede e protege"
      - listitem:
        - link "Ariku":
          - /url: /biblia/parte-04
        - text: ", as criaturas que são o Rimba Ngozi"
    - paragraph:
      - text: "→ Documentado em:"
      - link "Parte 02, Geografia":
        - /url: /biblia/parte-02
      - text: ·
      - link "Parte 03, Ecossistema":
        - /url: /biblia/parte-03
      - text: "→ Aparece no livro: todos os capítulos, a floresta é o espaço central da narrativa"
    - heading "Mapa de dependências rápidas" [level=2]
    - region "Diagrama":
      - code: "JOBI-KORO ──────────────────────── RIMBA NGOZI ─────────── BASE DE ORIKE (limiar permanente, bordas) (arquivo vivo) (centro) │ │ │ CÍRCULO AZUL-FRIO │ CLAREIRAS DE IMA-RI │ CLAREIRA LESTE │ │ │ ▼ BOMI-WEH ─── NJIA-KWE ──────────── ORUNJÓ ──────────────── OMI-KWE (planícies) (rotas) (Chi-Oa principal) NZU-CHI │ JOBI-ARIKU NÚCLEO COMUNITÁRIO IMA-RI DE ORUNJÓ Tudo dentro de: IKWE ← AKWU (o teto)"
    - heading "Glossário de conceitos geográficos" [level=2]
    - paragraph: Termos que descrevem estados ou tipos de terreno, não lugares específicos, mas categorias que aparecem em vários lugares.
    - 'region "Tabela: Conceito, Definição em uma linha"':
      - table:
        - rowgroup:
          - row "Conceito Definição em uma linha":
            - columnheader "Conceito"
            - columnheader "Definição em uma linha"
        - rowgroup:
          - row "Bomi Veh vivo Definição em uma linha Solo ativo, lilás-rosado, fosforescência suave, processando memória normalmente":
            - cell "Bomi Veh vivo":
              - strong: Bomi Veh vivo
            - cell "Definição em uma linha Solo ativo, lilás-rosado, fosforescência suave, processando memória normalmente"
          - row "Bomi Veh solidificado Definição em uma linha Solo denso, escuro, memória coagulada. Os Onkweri são este estado.":
            - cell "Bomi Veh solidificado":
              - strong: Bomi Veh solidificado
            - cell "Definição em uma linha Solo denso, escuro, memória coagulada. Os Onkweri são este estado.":
              - text: Definição em uma linha Solo denso, escuro, memória coagulada. Os Onkweri
              - emphasis: são
              - text: este estado.
          - row "Bomi Veh preto Definição em uma linha Ausência de cor, Ubomi-chi mortos. Memória presa sem rota. Irreversível sem intervenção.":
            - cell "Bomi Veh preto":
              - strong: Bomi Veh preto
            - cell "Definição em uma linha Ausência de cor, Ubomi-chi mortos. Memória presa sem rota. Irreversível sem intervenção."
          - row "Bomi Veh cinza Definição em uma linha Cinza frio, sem fosforescência, memória sem destinatário. Jobi-Koro. Saturação por violação do ciclo.":
            - cell "Bomi Veh cinza":
              - strong: Bomi Veh cinza
            - cell "Definição em uma linha Cinza frio, sem fosforescência, memória sem destinatário. Jobi-Koro. Saturação por violação do ciclo."
          - 'row "Bomi Veh azul-frio Definição em uma linha Azul-esbranquiçado, frequência sem categoria. Único caso: dissolução de Amara + presença de Oruku."':
            - cell "Bomi Veh azul-frio":
              - strong: Bomi Veh azul-frio
            - 'cell "Definição em uma linha Azul-esbranquiçado, frequência sem categoria. Único caso: dissolução de Amara + presença de Oruku."'
          - row "Limiar Definição em uma linha Zona de transição entre estados, temporários (Asa Temu) ou permanentes (Jobi-Koro)":
            - cell "Limiar":
              - strong: Limiar
            - cell "Definição em uma linha Zona de transição entre estados, temporários (Asa Temu) ou permanentes (Jobi-Koro)"
          - row "Limiar permanente Definição em uma linha Jobi-Koro, zona onde passado e presente existem simultaneamente sem distância":
            - cell "Limiar permanente":
              - strong: Limiar permanente
            - cell "Definição em uma linha Jobi-Koro, zona onde passado e presente existem simultaneamente sem distância"
          - row "Ressonância de lugar Definição em uma linha Ponto de Zoeji denso, onde o passado está mais próximo do presente. Todo Chi-Oa tem.":
            - cell "Ressonância de lugar":
              - strong: Ressonância de lugar
            - cell "Definição em uma linha Ponto de Zoeji denso, onde o passado está mais próximo do presente. Todo Chi-Oa tem."
          - row "Dossel de Ariku Definição em uma linha O teto da floresta formado pelos galhos das Ariku, o que filtra a luz do Akwu":
            - cell "Dossel de Ariku":
              - strong: Dossel de Ariku
            - cell "Definição em uma linha O teto da floresta formado pelos galhos das Ariku, o que filtra a luz do Akwu"
    - paragraph:
      - text: →
      - emphasis: "Estados do Bomi Veh documentados em detalhe:"
      - link "Parte 03, Ecossistema":
        - /url: /biblia/parte-03
    - paragraph:
      - emphasis: KORÚ, Glossário de Lugares v1.0
      - emphasis: "Sincronizado com: Parte 02, Geografia v2.1 | Bíblia v2.0"
    - region "Fim da Bíblia. Agora, os contos.":
      - paragraph: Fim da Bíblia. Agora, os contos.
      - 'link "Próximo: Amara · Conto de Origem"':
        - /url: /contos/amara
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