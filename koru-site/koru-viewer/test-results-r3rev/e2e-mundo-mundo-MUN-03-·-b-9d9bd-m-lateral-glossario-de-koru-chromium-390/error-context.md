# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\mundo\mundo.spec.ts >> MUN-03 · bíblia no esqueleto de leitura >> tabelas rotuladas e página sem rolagem lateral: glossario-de-koru
- Location: tests\e2e\mundo\mundo.spec.ts:86:9

# Error details

```
Error: expect(locator).toHaveAttribute(expected) failed

Locator: locator('section[aria-label="Fim do texto"] a').first()
Expected: "/biblia/glossario-de-lugares"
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
    - heading "Glossário de Korú" [level=1]
    - group "Controles da leitura":
      - button "Ouvir Glossário de Korú"
      - status
      - button "Tamanho da letra e outras ações"
      - button "Sumário"
    - paragraph:
      - strong: Korú
      - text: carrega em seu som duas raízes.
      - emphasis: Ko
      - text: ", fragmento presente em várias das línguas-base do mundo, significando aquilo que recolhe, aquilo que leva consigo."
      - emphasis: Rú
      - text: ", em Yoruba, significa levantar-se, brotar, carregar sobre a cabeça. Korú é então"
      - emphasis: aquilo que carrega o que levanta
      - text: ", um mundo nomeado pela função que o define: lugar onde a memória sobe, lugar que leva consigo o vivido. Antes de ter história, o mundo tem esse nome. É a primeira declaração que Korú faz sobre si mesmo: não somos feitos do que esquecemos, somos feitos do que carregamos."
    - heading "Referência rápida" [level=2]
    - paragraph:
      - text: Este glossário reúne
      - strong: todos os termos nomeados
      - text: da bíblia de Korú em ordem alfabética.
    - paragraph:
      - text: Para navegação geográfica específica, ver
      - link "Glossário de Lugares":
        - /url: /biblia/glossario-de-lugares
      - text: .
    - heading "A, C" [level=2]
    - 'region "Tabela: Termo, Tipo, Definição"':
      - table:
        - rowgroup:
          - row "Termo Tipo Definição Aplicação no mundo Fonte":
            - columnheader "Termo"
            - columnheader "Tipo"
            - columnheader "Definição"
            - columnheader "Aplicação no mundo"
            - columnheader "Fonte"
        - rowgroup:
          - row "Akwu · Igbo, aquilo que sustenta Tipo Lugar / cosmológico Definição Câmara fechada que contém Korú. Não foi criada por entidade; aconteceu como evento cosmológico. Aplicação no mundo Sustenta tudo o que Korú precisa (Ngurui, luz, Zoeji, ciclo de memória). Teto interno é o emissor primário de luz (Oru, Temu); fora do Akwu não há espaço acessível. É a borda do pensável. Fonte Parte 01":
            - cell "Akwu · Igbo, aquilo que sustenta":
              - strong: Akwu
              - text: · Igbo,
              - emphasis: aquilo que sustenta
            - cell "Tipo Lugar / cosmológico"
            - cell "Definição Câmara fechada que contém Korú. Não foi criada por entidade; aconteceu como evento cosmológico."
            - cell "Aplicação no mundo Sustenta tudo o que Korú precisa (Ngurui, luz, Zoeji, ciclo de memória). Teto interno é o emissor primário de luz (Oru, Temu); fora do Akwu não há espaço acessível. É a borda do pensável."
            - cell "Fonte Parte 01":
              - text: Fonte
              - link "Parte 01":
                - /url: /biblia/parte-01
          - row "Amara · Igbo, graça imortal Tipo Personagem (Onkweri, dissolvida) Definição Onkweri cuja dissolução no Rimba Ngozi, simultânea à presença de Oruku, originou o Círculo Azul-Frio e a emergência de Temiku. Aplicação no mundo Aparece apenas em flashbacks. Postura de escuta inclinada; pelagem marrom-terra com verde-musgo nas bordas. Dissolução depositou memória Onkweri em solo saturado por Luz Limiar, combinação sem precedente. Fonte Parte 05":
            - cell "Amara · Igbo, graça imortal":
              - strong: Amara
              - text: · Igbo,
              - emphasis: graça imortal
            - cell "Tipo Personagem (Onkweri, dissolvida)"
            - cell "Definição Onkweri cuja dissolução no Rimba Ngozi, simultânea à presença de Oruku, originou o Círculo Azul-Frio e a emergência de Temiku."
            - cell "Aplicação no mundo Aparece apenas em flashbacks. Postura de escuta inclinada; pelagem marrom-terra com verde-musgo nas bordas. Dissolução depositou memória Onkweri em solo saturado por Luz Limiar, combinação sem precedente."
            - cell "Fonte Parte 05":
              - text: Fonte
              - link "Parte 05":
                - /url: /biblia/parte-05
          - row "Ariku · raiz Korú, arquivo vivo Tipo Criatura / arquivo vivo Definição Colunas vegetais verticais que funcionam como arquivo de memória e mediadoras do sistema de luz. Categoria distinta, anterior ao acordo fundador. Aplicação no mundo Filtram luz bruta do teto (Oru, Temu) e redistribuem lateralmente. Raízes processam Bomi Veh via Ubomi-chis e arquivam memória permanente. Não falam, transmitem pressão. Crescem de sementes do Asa Nkosi. Orike é a mais antiga. Fonte Parte 04":
            - cell "Ariku · raiz Korú, arquivo vivo":
              - strong: Ariku
              - text: · raiz Korú,
              - emphasis: arquivo vivo
            - cell "Tipo Criatura / arquivo vivo"
            - cell "Definição Colunas vegetais verticais que funcionam como arquivo de memória e mediadoras do sistema de luz. Categoria distinta, anterior ao acordo fundador."
            - cell "Aplicação no mundo Filtram luz bruta do teto (Oru, Temu) e redistribuem lateralmente. Raízes processam Bomi Veh via Ubomi-chis e arquivam memória permanente. Não falam, transmitem pressão. Crescem de sementes do Asa Nkosi. Orike é a mais antiga."
            - cell "Fonte Parte 04":
              - text: Fonte
              - link "Parte 04":
                - /url: /biblia/parte-04
          - 'row "Asa · Yoruba, o jeito que o mundo tem de ser Tipo Ciclo / estado afetivo Definição Ciclos do teto interno do Akwu. Estados que alteram simultaneamente luz, Ngurui, Zoeji e comportamento de todas as espécies. Aplicação no mundo Quatro Asas: Mwanga (claridade), Rimbi (chuva densa), Temu (crepúsculo lilás-frio), Nkosi (transição). Ciclo: Mwanga → Rimbi → Temu → Nkosi → Mwanga. Sem duração fixa. Fonte Parte 03"':
            - cell "Asa · Yoruba, o jeito que o mundo tem de ser":
              - strong: Asa
              - text: · Yoruba,
              - emphasis: o jeito que o mundo tem de ser
            - cell "Tipo Ciclo / estado afetivo"
            - cell "Definição Ciclos do teto interno do Akwu. Estados que alteram simultaneamente luz, Ngurui, Zoeji e comportamento de todas as espécies."
            - 'cell "Aplicação no mundo Quatro Asas: Mwanga (claridade), Rimbi (chuva densa), Temu (crepúsculo lilás-frio), Nkosi (transição). Ciclo: Mwanga → Rimbi → Temu → Nkosi → Mwanga. Sem duração fixa."':
              - text: "Aplicação no mundo Quatro Asas:"
              - strong: Mwanga
              - text: (claridade),
              - strong: Rimbi
              - text: (chuva densa),
              - strong: Temu
              - text: (crepúsculo lilás-frio),
              - strong: Nkosi
              - text: "(transição). Ciclo: Mwanga → Rimbi → Temu → Nkosi → Mwanga. Sem duração fixa."
            - cell "Fonte Parte 03":
              - text: Fonte
              - link "Parte 03":
                - /url: /biblia/parte-03
          - row "Azuri · raiz Korú, criatura de limiar Tipo Criatura / tradutora de limiar Definição Quadrúpede cervídeo, tradutora de memória entre vivos e Arikus. Não-material no sentido Onkweri. Aplicação no mundo Sem mãos, sem palmas; contato pela testa ou focinho. Emite Luz Limiar (altera frequência sem iluminar). Não deixa rastro no Bomi Veh. Toque não-intencional causa dissolução; toque de eleição imprime Isilo-Ori. Fonte Parte 04":
            - cell "Azuri · raiz Korú, criatura de limiar":
              - strong: Azuri
              - text: · raiz Korú,
              - emphasis: criatura de limiar
            - cell "Tipo Criatura / tradutora de limiar"
            - cell "Definição Quadrúpede cervídeo, tradutora de memória entre vivos e Arikus. Não-material no sentido Onkweri."
            - cell "Aplicação no mundo Sem mãos, sem palmas; contato pela testa ou focinho. Emite Luz Limiar (altera frequência sem iluminar). Não deixa rastro no Bomi Veh. Toque não-intencional causa dissolução; toque de eleição imprime Isilo-Ori."
            - cell "Fonte Parte 04":
              - text: Fonte
              - link "Parte 04":
                - /url: /biblia/parte-04
          - 'row "Beku · Edo, aquele que separa Tipo Personagem (Onkweri, Orime) Definição Onkweri mais velho do elenco ativo, Orime de Orunjó e antagonista político. Lidera o projeto Mwanga-ji. Aplicação no mundo Densidade máxima, chifres monumentais, postura arquitetônica. Cuidou quinze ciclos de Kemi, cuja memória constitutiva foi sobrescrita nas Jobi-Koro durante o Asa Temu. Nunca chamou de punição: chamou de crueldade de design. Fonte Parte 05"':
            - cell "Beku · Edo, aquele que separa":
              - strong: Beku
              - text: · Edo,
              - emphasis: aquele que separa
            - cell "Tipo Personagem (Onkweri, Orime)"
            - cell "Definição Onkweri mais velho do elenco ativo, Orime de Orunjó e antagonista político. Lidera o projeto Mwanga-ji."
            - 'cell "Aplicação no mundo Densidade máxima, chifres monumentais, postura arquitetônica. Cuidou quinze ciclos de Kemi, cuja memória constitutiva foi sobrescrita nas Jobi-Koro durante o Asa Temu. Nunca chamou de punição: chamou de crueldade de design."'
            - cell "Fonte Parte 05":
              - text: Fonte
              - link "Parte 05":
                - /url: /biblia/parte-05
          - 'row "Bomi Veh · raiz Korú, solo-memória Tipo Ecossistema / substrato vivo Definição Solo de Korú em estado ativo de processar memória. Substrato vivo do ciclo memória-energia. Sem hífen. Aplicação no mundo Seis estados: 1. Vivo (lilás, processando), 2. Solidificado (denso, Onkweri são este estado), 3. Preto (ciclo nunca iniciou, Ubomi-chi morto), 4. Saturado sem rota (ciclo travou no meio, cinza denso, reversível com densidade afetiva), 5. Cinza permanente (instância máxima do 4º, Jobi-Koro, escala de território), 6. Azul-frio (frequência sem categoria, único caso: Círculo Azul-Frio). Fosforescência é eco horizontal, nunca de baixo para cima. Fonte Parte 03"':
            - cell "Bomi Veh · raiz Korú, solo-memória":
              - strong: Bomi Veh
              - text: · raiz Korú,
              - emphasis: solo-memória
            - cell "Tipo Ecossistema / substrato vivo"
            - cell "Definição Solo de Korú em estado ativo de processar memória. Substrato vivo do ciclo memória-energia. Sem hífen."
            - 'cell "Aplicação no mundo Seis estados: 1. Vivo (lilás, processando), 2. Solidificado (denso, Onkweri são este estado), 3. Preto (ciclo nunca iniciou, Ubomi-chi morto), 4. Saturado sem rota (ciclo travou no meio, cinza denso, reversível com densidade afetiva), 5. Cinza permanente (instância máxima do 4º, Jobi-Koro, escala de território), 6. Azul-frio (frequência sem categoria, único caso: Círculo Azul-Frio). Fosforescência é eco horizontal, nunca de baixo para cima."':
              - text: "Aplicação no mundo Seis estados:"
              - strong: 1. Vivo
              - text: (lilás, processando),
              - strong: 2. Solidificado
              - text: (denso, Onkweri
              - emphasis: são
              - text: este estado),
              - strong: 3. Preto
              - text: (ciclo nunca iniciou, Ubomi-chi morto),
              - strong: 4. Saturado sem rota
              - text: (ciclo travou no meio, cinza denso, reversível com densidade afetiva),
              - strong: 5. Cinza permanente
              - text: (instância máxima do 4º, Jobi-Koro, escala de território),
              - strong: 6. Azul-frio
              - text: "(frequência sem categoria, único caso: Círculo Azul-Frio). Fosforescência é eco horizontal, nunca de baixo para cima."
            - cell "Fonte Parte 03":
              - text: Fonte
              - link "Parte 03":
                - /url: /biblia/parte-03
          - row "Bomi-Weh · Malaio Bumi + Coreano Weh. Com hífen. Tipo Lugar / região Definição Planícies abertas de Ikwe, sem dossel de Arikus, teto do Akwu visível diretamente. Aplicação no mundo Envolve o Rimba Ngozi. Habitat de nômades e Chi-Oa de passagem (Omi-Kwe). No Asa Temu a frequência chega bruta, tornando encontros com Azuris mais perigosos. Sem Jobi-Ariku permanentes. Fonte Parte 02":
            - cell "Bomi-Weh · Malaio Bumi + Coreano Weh. Com hífen.":
              - strong: Bomi-Weh
              - text: · Malaio
              - emphasis: Bumi
              - text: + Coreano
              - emphasis: Weh
              - text: . Com hífen.
            - cell "Tipo Lugar / região"
            - cell "Definição Planícies abertas de Ikwe, sem dossel de Arikus, teto do Akwu visível diretamente."
            - cell "Aplicação no mundo Envolve o Rimba Ngozi. Habitat de nômades e Chi-Oa de passagem (Omi-Kwe). No Asa Temu a frequência chega bruta, tornando encontros com Azuris mais perigosos. Sem Jobi-Ariku permanentes."
            - cell "Fonte Parte 02":
              - text: Fonte
              - link "Parte 02":
                - /url: /biblia/parte-02
          - row "Chi-Oa · Igbo, espírito da comunidade Tipo Instituição / habitação Definição Unidade básica de habitação. Comunidade em mandala-espiral ao redor de núcleo comunitário. Aplicação no mundo Separação privado/coletivo por vegetação e densidade de Ubomi-chis, não paredes. Cada Chi-Oa tem pontos de ressonância de Zoeji. Orunjó é o maior; Omi-Kwe (passagem) e Nzu-Chi (conhecimento) também documentados. Fonte Parte 02":
            - cell "Chi-Oa · Igbo, espírito da comunidade":
              - strong: Chi-Oa
              - text: · Igbo,
              - emphasis: espírito da comunidade
            - cell "Tipo Instituição / habitação"
            - cell "Definição Unidade básica de habitação. Comunidade em mandala-espiral ao redor de núcleo comunitário."
            - cell "Aplicação no mundo Separação privado/coletivo por vegetação e densidade de Ubomi-chis, não paredes. Cada Chi-Oa tem pontos de ressonância de Zoeji. Orunjó é o maior; Omi-Kwe (passagem) e Nzu-Chi (conhecimento) também documentados."
            - cell "Fonte Parte 02":
              - text: Fonte
              - link "Parte 02":
                - /url: /biblia/parte-02
          - row "Círculo Azul-Frio · descritivo, sem nome oficial Tipo Lugar / sub-local Definição Sub-local no Rimba Ngozi onde o Bomi Veh permanece em estado azul-frio estável, único caso documentado. Aplicação no mundo Solo recebeu simultaneamente memória Onkweri (dissolução de Amara) e Luz Limiar (Oruku). O Bomi Veh não arquivou nem dissipou, ficou segurando. Marca física da existência de Oruku. O excesso que não coagulou em Temiku permanece ali. Fonte Parte 02":
            - cell "Círculo Azul-Frio · descritivo, sem nome oficial":
              - strong: Círculo Azul-Frio
              - text: · descritivo, sem nome oficial
            - cell "Tipo Lugar / sub-local"
            - cell "Definição Sub-local no Rimba Ngozi onde o Bomi Veh permanece em estado azul-frio estável, único caso documentado."
            - cell "Aplicação no mundo Solo recebeu simultaneamente memória Onkweri (dissolução de Amara) e Luz Limiar (Oruku). O Bomi Veh não arquivou nem dissipou, ficou segurando. Marca física da existência de Oruku. O excesso que não coagulou em Temiku permanece ali."
            - cell "Fonte Parte 02":
              - text: Fonte
              - link "Parte 02":
                - /url: /biblia/parte-02
    - heading "D K" [level=2]
    - 'region "Tabela: Termo, Tipo, Definição (2)"':
      - table:
        - rowgroup:
          - row "Termo Tipo Definição Aplicação no mundo Fonte":
            - columnheader "Termo"
            - columnheader "Tipo"
            - columnheader "Definição"
            - columnheader "Aplicação no mundo"
            - columnheader "Fonte"
        - rowgroup:
          - 'row "Eras Tipo Divisão histórica Definição Seis eras organizam a linha do tempo do Akwu. Aplicação no mundo I, Akwu Primeiro: câmara se forma, primeira luz. II, Origem: primeiros Onkweris, primeiro Azuri, acordo fundador. III, Florescimento: Orunjó, Ima-ri, Njia-Kwe, Nyame-jo. IV, O Grande Silêncio: acesso sem mediação, Bomi Veh cinza, Azuris se retiram, Jobi-Koro. V, Retorno: Azuris em menor número, Temiku existe como prova de buraco e continuidade; fecha com a restauração do Bomi Veh e a fratura no teto do Akwu. VI, A Costura: costura solta no teto permite entrada de criaturas exteriores ao design original (Kairo é a primeira documentada). O mundo agora inclui presenças sem categoria. Fonte Parte 08"':
            - cell "Eras":
              - strong: Eras
            - cell "Tipo Divisão histórica"
            - cell "Definição Seis eras organizam a linha do tempo do Akwu."
            - 'cell "Aplicação no mundo I, Akwu Primeiro: câmara se forma, primeira luz. II, Origem: primeiros Onkweris, primeiro Azuri, acordo fundador. III, Florescimento: Orunjó, Ima-ri, Njia-Kwe, Nyame-jo. IV, O Grande Silêncio: acesso sem mediação, Bomi Veh cinza, Azuris se retiram, Jobi-Koro. V, Retorno: Azuris em menor número, Temiku existe como prova de buraco e continuidade; fecha com a restauração do Bomi Veh e a fratura no teto do Akwu. VI, A Costura: costura solta no teto permite entrada de criaturas exteriores ao design original (Kairo é a primeira documentada). O mundo agora inclui presenças sem categoria."':
              - text: Aplicação no mundo
              - strong: "I, Akwu Primeiro:"
              - text: câmara se forma, primeira luz.
              - strong: "II, Origem:"
              - text: primeiros Onkweris, primeiro Azuri, acordo fundador.
              - strong: "III, Florescimento:"
              - text: Orunjó, Ima-ri, Njia-Kwe, Nyame-jo.
              - strong: "IV, O Grande Silêncio:"
              - text: acesso sem mediação, Bomi Veh cinza, Azuris se retiram, Jobi-Koro.
              - strong: "V, Retorno:"
              - text: Azuris em menor número, Temiku existe como prova de buraco e continuidade; fecha com a restauração do Bomi Veh e a fratura no teto do Akwu.
              - strong: "VI, A Costura:"
              - text: costura solta no teto permite entrada de criaturas exteriores ao design original (Kairo é a primeira documentada). O mundo agora inclui presenças sem categoria.
            - cell "Fonte Parte 08":
              - text: Fonte
              - link "Parte 08":
                - /url: /biblia/parte-08
          - 'row "Ikwe · Igbo, aquele que consente Tipo Lugar / continente Definição O continente habitado de Korú, dentro do Akwu. Aplicação no mundo Nomenclatura relacional, não geopolítica, nomeia o ato de habitar. Três zonas: Bomi-Weh, Rimba Ngozi, Chi-Oa. Jobi-Koro absorvidas na floresta durante Era IV. Vista de cima, formas orgânicas de raízes. Fonte Parte 02"':
            - cell "Ikwe · Igbo, aquele que consente":
              - strong: Ikwe
              - text: · Igbo,
              - emphasis: aquele que consente
            - cell "Tipo Lugar / continente"
            - cell "Definição O continente habitado de Korú, dentro do Akwu."
            - 'cell "Aplicação no mundo Nomenclatura relacional, não geopolítica, nomeia o ato de habitar. Três zonas: Bomi-Weh, Rimba Ngozi, Chi-Oa. Jobi-Koro absorvidas na floresta durante Era IV. Vista de cima, formas orgânicas de raízes."'
            - cell "Fonte Parte 02":
              - text: Fonte
              - link "Parte 02":
                - /url: /biblia/parte-02
          - row "Ima-Kwe · Yoruba Ima + Igbo Kwe Tipo Cargo / governo Definição Guardiões do conhecimento no Oa-Chi. Transmissão e mediação de memória entre Arikus e comunidade. Aplicação no mundo Poder buscado, não imposto. Únicos autorizados em Jobi-Koro com preparação formal. Identificam Njia-Kwe, mapeiam rotas oralmente. Obaru é Ima-Kwe da narrativa. Distinto de Ima-ri (lugar). Fonte Parte 07":
            - cell "Ima-Kwe · Yoruba Ima + Igbo Kwe":
              - strong: Ima-Kwe
              - text: · Yoruba
              - emphasis: Ima
              - text: + Igbo
              - emphasis: Kwe
            - cell "Tipo Cargo / governo"
            - cell "Definição Guardiões do conhecimento no Oa-Chi. Transmissão e mediação de memória entre Arikus e comunidade."
            - cell "Aplicação no mundo Poder buscado, não imposto. Únicos autorizados em Jobi-Koro com preparação formal. Identificam Njia-Kwe, mapeiam rotas oralmente. Obaru é Ima-Kwe da narrativa. Distinto de Ima-ri (lugar)."
            - cell "Fonte Parte 07":
              - text: Fonte
              - link "Parte 07":
                - /url: /biblia/parte-07
          - row "Ima-ri · Yoruba, lugar do conhecimento Tipo Lugar / instituição-tipo Definição Clareira próxima a Ariku com Ubomi-chi, usada como espaço de aprendizado. Aplicação no mundo Função de lugar, não instituição formal. Conhecimento transmitido por contato da testa com casca de Ariku (impressões, não palavras). Crianças emitem memória emocional intensa. As do Rimba Ngozi são ao ar livre; as de Orunjó, cobertas. Distinto de Ima-Kwe (cargo). Fonte Parte 02":
            - cell "Ima-ri · Yoruba, lugar do conhecimento":
              - strong: Ima-ri
              - text: · Yoruba,
              - emphasis: lugar do conhecimento
            - cell "Tipo Lugar / instituição-tipo"
            - cell "Definição Clareira próxima a Ariku com Ubomi-chi, usada como espaço de aprendizado."
            - cell "Aplicação no mundo Função de lugar, não instituição formal. Conhecimento transmitido por contato da testa com casca de Ariku (impressões, não palavras). Crianças emitem memória emocional intensa. As do Rimba Ngozi são ao ar livre; as de Orunjó, cobertas. Distinto de Ima-Kwe (cargo)."
            - cell "Fonte Parte 02":
              - text: Fonte
              - link "Parte 02":
                - /url: /biblia/parte-02
          - 'row "Isilo-Ori · Zulu Isilo + Yoruba Ori Tipo Marca + cargo Definição Condição de Onkweri que recebeu toque de eleição de Azuri. Marca física e cargo político. Aplicação no mundo Luz lilás-fria na testa em arco frontal e bordas dos olhos. Constitutiva, não superficial, altera frequência na substância base. Não apaga nem encobre. Como cargo: não governam, aconselham; mediam contato Azuri/Onkweri no Asa Temu. Kemdi é Isilo-Ori jovem. Fonte Parte 06 , Parte 07"':
            - cell "Isilo-Ori · Zulu Isilo + Yoruba Ori":
              - strong: Isilo-Ori
              - text: · Zulu
              - emphasis: Isilo
              - text: + Yoruba
              - emphasis: Ori
            - cell "Tipo Marca + cargo"
            - cell "Definição Condição de Onkweri que recebeu toque de eleição de Azuri. Marca física e cargo político."
            - 'cell "Aplicação no mundo Luz lilás-fria na testa em arco frontal e bordas dos olhos. Constitutiva, não superficial, altera frequência na substância base. Não apaga nem encobre. Como cargo: não governam, aconselham; mediam contato Azuri/Onkweri no Asa Temu. Kemdi é Isilo-Ori jovem."'
            - cell "Fonte Parte 06 , Parte 07":
              - text: Fonte
              - link "Parte 06":
                - /url: /biblia/parte-06
              - text: ","
              - link "Parte 07":
                - /url: /biblia/parte-07
          - row "Jobi-Ariku · Bambara Jo + Ariku Tipo Lugar / estrutura Definição Estruturas habitadas de Orunjó, pedra escura com colônias de Ubomi-chis nas paredes. Aplicação no mundo Paredes vivas que respondem à presença. Pulsação lilás = saúde; parada = alerta de morte. Ubomi-chis crescem em direção à frequência emocional. Câmaras delimitadas por vegetação e frequência, não paredes. Distinto de Jobi-Koro. Fonte Parte 02":
            - cell "Jobi-Ariku · Bambara Jo + Ariku":
              - strong: Jobi-Ariku
              - text: · Bambara
              - emphasis: Jo
              - text: +
              - emphasis: Ariku
            - cell "Tipo Lugar / estrutura"
            - cell "Definição Estruturas habitadas de Orunjó, pedra escura com colônias de Ubomi-chis nas paredes."
            - cell "Aplicação no mundo Paredes vivas que respondem à presença. Pulsação lilás = saúde; parada = alerta de morte. Ubomi-chis crescem em direção à frequência emocional. Câmaras delimitadas por vegetação e frequência, não paredes. Distinto de Jobi-Koro."
            - cell "Fonte Parte 02":
              - text: Fonte
              - link "Parte 02":
                - /url: /biblia/parte-02
          - 'row "Jobi-Koro · Bambara Jo + Koro. Memórias em pé. Tipo Lugar / ruínas Definição Ruínas de Chi-Oa da Era IV, Bomi Veh cinza-permanente, limiar cronicamente aberto. Aplicação no mundo Cinza = Onkweris tentaram acesso direto a ancestrais sem Azuris. Solo congestionou memórias sem destinatário. No Asa Temu, entrar sem mediação causa sobrescrição de memória constitutiva (caso: Kemi). Várias distribuídas pela floresta. Distinto de Jobi-Ariku. Fonte Parte 02 , Parte 06"':
            - cell "Jobi-Koro · Bambara Jo + Koro. Memórias em pé.":
              - strong: Jobi-Koro
              - text: · Bambara
              - emphasis: Jo
              - text: +
              - emphasis: Koro
              - text: .
              - emphasis: Memórias em pé.
            - cell "Tipo Lugar / ruínas"
            - cell "Definição Ruínas de Chi-Oa da Era IV, Bomi Veh cinza-permanente, limiar cronicamente aberto."
            - 'cell "Aplicação no mundo Cinza = Onkweris tentaram acesso direto a ancestrais sem Azuris. Solo congestionou memórias sem destinatário. No Asa Temu, entrar sem mediação causa sobrescrição de memória constitutiva (caso: Kemi). Várias distribuídas pela floresta. Distinto de Jobi-Ariku."'
            - cell "Fonte Parte 02 , Parte 06":
              - text: Fonte
              - link "Parte 02":
                - /url: /biblia/parte-02
              - text: ","
              - link "Parte 06":
                - /url: /biblia/parte-06
          - 'row "Kairo · nome registrado como ocorrência, não composição de raízes Korú Tipo Personagem (humana, Era VI) Definição Primeira e única humana documentada em Korú. Biológica (carbono, água, respiração), bípede, com palmas de cinco dedos. Chegou pela fratura no teto do Akwu no fim da Era V. Aplicação no mundo O sistema não a lê: Bomi Veh não arquiva, Ariku não recebe pela testa (fronte sem frequência compatível), Azuris não a dissolvem (Regra 08 inoperante), toque de eleição impossível (Regra 10 inoperante). Onde toca o solo com a palma, Bomi Veh fica cinza-neutro (não-categoria, distinto do 3º, 4º e 5º estados). Não deixa pegadas duradouras. Comunica apenas via Fala-Fora. Única criatura de Korú que esquece. Sustenta-se de Kanda cru. Contraponto simétrico de Temiku: ausência vs. excesso de memória. Fonte Parte 05 , Parte 08"':
            - cell "Kairo · nome registrado como ocorrência, não composição de raízes Korú":
              - strong: Kairo
              - text: · nome registrado como ocorrência, não composição de raízes Korú
            - cell "Tipo Personagem (humana, Era VI)"
            - cell "Definição Primeira e única humana documentada em Korú. Biológica (carbono, água, respiração), bípede, com palmas de cinco dedos. Chegou pela fratura no teto do Akwu no fim da Era V."
            - 'cell "Aplicação no mundo O sistema não a lê: Bomi Veh não arquiva, Ariku não recebe pela testa (fronte sem frequência compatível), Azuris não a dissolvem (Regra 08 inoperante), toque de eleição impossível (Regra 10 inoperante). Onde toca o solo com a palma, Bomi Veh fica cinza-neutro (não-categoria, distinto do 3º, 4º e 5º estados). Não deixa pegadas duradouras. Comunica apenas via Fala-Fora. Única criatura de Korú que esquece. Sustenta-se de Kanda cru. Contraponto simétrico de Temiku: ausência vs. excesso de memória."':
              - text: "Aplicação no mundo O sistema não a lê: Bomi Veh não arquiva, Ariku não recebe pela testa (fronte sem frequência compatível), Azuris não a dissolvem (Regra 08 inoperante), toque de eleição impossível (Regra 10 inoperante). Onde toca o solo com a palma, Bomi Veh fica cinza-neutro (não-categoria, distinto do 3º, 4º e 5º estados). Não deixa pegadas duradouras. Comunica apenas via Fala-Fora."
              - strong: Única criatura de Korú que esquece.
              - text: "Sustenta-se de Kanda cru. Contraponto simétrico de Temiku: ausência vs. excesso de memória."
            - cell "Fonte Parte 05 , Parte 08":
              - text: Fonte
              - link "Parte 05":
                - /url: /biblia/parte-05
              - text: ","
              - link "Parte 08":
                - /url: /biblia/parte-08
          - 'row "Kanda · Bambara, raiz profunda Tipo Alimento / tubérculo Definição Tubérculo cujo sabor muda conforme estado emocional de quem prepara. Aplicação no mundo Cozinhar é prática de autorregulação. Raiva = amargo-metálico. Cuidado emocional é parte da receita. O Kanda de Temi para Temiku: doce, com fundo amargo e algo sem nome. Fonte Parte 07"':
            - cell "Kanda · Bambara, raiz profunda":
              - strong: Kanda
              - text: · Bambara,
              - emphasis: raiz profunda
            - cell "Tipo Alimento / tubérculo"
            - cell "Definição Tubérculo cujo sabor muda conforme estado emocional de quem prepara."
            - 'cell "Aplicação no mundo Cozinhar é prática de autorregulação. Raiva = amargo-metálico. Cuidado emocional é parte da receita. O Kanda de Temi para Temiku: doce, com fundo amargo e algo sem nome."'
            - cell "Fonte Parte 07":
              - text: Fonte
              - link "Parte 07":
                - /url: /biblia/parte-07
          - row "Kemdi · Igbo, o meu que existe Tipo Personagem (Onkweri) Definição Onkweri jovem (16 ciclos), Isilo-Ori eleita, aliada de Temiku. Aplicação no mundo Pouca estratificação, chifres finos em crescimento ativo. Marcas lilás-frias na testa e bordas dos olhos. Única do elenco sem postura de defesa. Marrom-jovem, menos densa. Em formação para mediação no Asa Temu. Fonte Parte 05":
            - cell "Kemdi · Igbo, o meu que existe":
              - strong: Kemdi
              - text: · Igbo,
              - emphasis: o meu que existe
            - cell "Tipo Personagem (Onkweri)"
            - cell "Definição Onkweri jovem (16 ciclos), Isilo-Ori eleita, aliada de Temiku."
            - cell "Aplicação no mundo Pouca estratificação, chifres finos em crescimento ativo. Marcas lilás-frias na testa e bordas dos olhos. Única do elenco sem postura de defesa. Marrom-jovem, menos densa. Em formação para mediação no Asa Temu."
            - cell "Fonte Parte 05":
              - text: Fonte
              - link "Parte 05":
                - /url: /biblia/parte-05
          - 'row "Korú (linguagem) Tipo Sistema linguístico Definição Nove línguas-base: Yoruba, Igbo, Swahili, Zulu, Amhárico, Bambara, Malaio, Bengali e Edo. Aplicação no mundo Recusa deliberada de idiomas ocidentais como referência fundadora. Sete africanas + duas asiáticas, escolhidas por densidade semântica e cosmologias compatíveis com a física do mundo. Cada nome é composição entre duas ou três dessas línguas. Fonte Parte 00"':
            - cell "Korú (linguagem)":
              - strong: Korú (linguagem)
            - cell "Tipo Sistema linguístico"
            - 'cell "Definição Nove línguas-base: Yoruba, Igbo, Swahili, Zulu, Amhárico, Bambara, Malaio, Bengali e Edo."'
            - cell "Aplicação no mundo Recusa deliberada de idiomas ocidentais como referência fundadora. Sete africanas + duas asiáticas, escolhidas por densidade semântica e cosmologias compatíveis com a física do mundo. Cada nome é composição entre duas ou três dessas línguas."
            - cell "Fonte Parte 00":
              - text: Fonte
              - link "Parte 00":
                - /url: /biblia/parte-00
    - heading "L N" [level=2]
    - 'region "Tabela: Termo, Tipo, Definição (3)"':
      - table:
        - rowgroup:
          - row "Termo Tipo Definição Aplicação no mundo Fonte":
            - columnheader "Termo"
            - columnheader "Tipo"
            - columnheader "Definição"
            - columnheader "Aplicação no mundo"
            - columnheader "Fonte"
        - rowgroup:
          - row "Limiar (Luz) · Português, ponto de passagem Tipo Conceito físico (3o tipo de luz) Definição Luz emitida pelos Azuris, distinta de Oru e Temu. Não ilumina fisicamente. Aplicação no mundo Não aquece, não muda cor, não projeta sombra. Altera a frequência do ar, presença que torna criaturas mais nítidas, como se o ruído diminuísse. Saturou o Bomi Veh no Círculo Azul-Frio. Permanece como frequência residual em Temiku. Fonte Parte 01":
            - cell "Limiar (Luz) · Português, ponto de passagem":
              - strong: Limiar (Luz)
              - text: · Português,
              - emphasis: ponto de passagem
            - cell "Tipo Conceito físico (3o tipo de luz)"
            - cell "Definição Luz emitida pelos Azuris, distinta de Oru e Temu. Não ilumina fisicamente."
            - cell "Aplicação no mundo Não aquece, não muda cor, não projeta sombra. Altera a frequência do ar, presença que torna criaturas mais nítidas, como se o ruído diminuísse. Saturou o Bomi Veh no Círculo Azul-Frio. Permanece como frequência residual em Temiku."
            - cell "Fonte Parte 01":
              - text: Fonte
              - link "Parte 01":
                - /url: /biblia/parte-01
          - 'row "Luz Tipo Conceito físico (sistema) Definição Em Korú, luz é traduzida: recebida pelo teto do Akwu, filtrada pelas Arikus, depositada onde as criaturas vivem. Aplicação no mundo Três tipos: Oru (âmbar-dourado, tarde de verão), Temu (lilás frio, sombras marcadas), Limiar (Azuri, altera frequência sem iluminar). Bomi-Weh recebe bruta; Rimba Ngozi recebe filtrada. Mwanga-ji degrada o sistema. Fonte Parte 01"':
            - cell "Luz":
              - strong: Luz
            - cell "Tipo Conceito físico (sistema)"
            - 'cell "Definição Em Korú, luz é traduzida: recebida pelo teto do Akwu, filtrada pelas Arikus, depositada onde as criaturas vivem."'
            - 'cell "Aplicação no mundo Três tipos: Oru (âmbar-dourado, tarde de verão), Temu (lilás frio, sombras marcadas), Limiar (Azuri, altera frequência sem iluminar). Bomi-Weh recebe bruta; Rimba Ngozi recebe filtrada. Mwanga-ji degrada o sistema."':
              - text: "Aplicação no mundo Três tipos:"
              - strong: Oru
              - text: (âmbar-dourado, tarde de verão),
              - strong: Temu
              - text: (lilás frio, sombras marcadas),
              - strong: Limiar
              - text: (Azuri, altera frequência sem iluminar). Bomi-Weh recebe bruta; Rimba Ngozi recebe filtrada. Mwanga-ji degrada o sistema.
            - cell "Fonte Parte 01":
              - text: Fonte
              - link "Parte 01":
                - /url: /biblia/parte-01
          - 'row "Mwanga (Asa) · Swahili, claridade Tipo Ciclo (Asa) Definição Teto em Oru pleno. Estado afetivo de claridade, expansão e criação. Aplicação no mundo Ngurui leve e acelerado, Bomi Veh vivo, Azuris dispersos, Nkosi-has em migração. Onkweris jovens do Mwanga são mais leves. Asa dos encontros, acordos e Nyame-jo. Contraface ritual do Temu: aceitar receber vs. aceitar despedir. Fonte Parte 03"':
            - cell "Mwanga (Asa) · Swahili, claridade":
              - strong: Mwanga (Asa)
              - text: · Swahili,
              - emphasis: claridade
            - cell "Tipo Ciclo (Asa)"
            - cell "Definição Teto em Oru pleno. Estado afetivo de claridade, expansão e criação."
            - 'cell "Aplicação no mundo Ngurui leve e acelerado, Bomi Veh vivo, Azuris dispersos, Nkosi-has em migração. Onkweris jovens do Mwanga são mais leves. Asa dos encontros, acordos e Nyame-jo. Contraface ritual do Temu: aceitar receber vs. aceitar despedir."'
            - cell "Fonte Parte 03":
              - text: Fonte
              - link "Parte 03":
                - /url: /biblia/parte-03
          - 'row "Mwanga-ji · Swahili mwanga + ji (excesso) Tipo Tecnologia (extração corrompida) Definição Versão corrompida da extração: força além do que o sistema escuta, atingindo memória-núcleo dos Ubomi-chis. Aplicação no mundo Arranca o registro central da colônia. Resultado: colônia perde identidade, Bomi Veh fica preto, Arikus sem rede, sistema de luz enfraquece. Irreversível sem reimplante. Contraparte destrutiva do Nguvu-Chi. Fonte Parte 03"':
            - cell "Mwanga-ji · Swahili mwanga + ji (excesso)":
              - strong: Mwanga-ji
              - text: · Swahili
              - emphasis: mwanga
              - text: +
              - emphasis: ji
              - text: (excesso)
            - cell "Tipo Tecnologia (extração corrompida)"
            - 'cell "Definição Versão corrompida da extração: força além do que o sistema escuta, atingindo memória-núcleo dos Ubomi-chis."'
            - 'cell "Aplicação no mundo Arranca o registro central da colônia. Resultado: colônia perde identidade, Bomi Veh fica preto, Arikus sem rede, sistema de luz enfraquece. Irreversível sem reimplante. Contraparte destrutiva do Nguvu-Chi."'
            - cell "Fonte Parte 03":
              - text: Fonte
              - link "Parte 03":
                - /url: /biblia/parte-03
          - row "Ngurui · Swahili, raiz ngu- (força pulsante) Tipo Conceito físico (gravidade-pulso) Definição Gravidade dentro do Akwu, que não é constante, pulsa como batimento cardíaco lento. Aplicação no mundo Criaturas aprendem a se mover com esse ritmo antes de tudo. Mais intenso no Temu, irregular no Nkosi, leve no Mwanga, estável no Rimbi. Jovens sentem mais; velhos sincronizam instintivamente. Base física junto com luz e Zoeji. Fonte Parte 01":
            - cell "Ngurui · Swahili, raiz ngu- (força pulsante)":
              - strong: Ngurui
              - text: · Swahili, raiz
              - emphasis: ngu-
              - text: (força pulsante)
            - cell "Tipo Conceito físico (gravidade-pulso)"
            - cell "Definição Gravidade dentro do Akwu, que não é constante, pulsa como batimento cardíaco lento."
            - cell "Aplicação no mundo Criaturas aprendem a se mover com esse ritmo antes de tudo. Mais intenso no Temu, irregular no Nkosi, leve no Mwanga, estável no Rimbi. Jovens sentem mais; velhos sincronizam instintivamente. Base física junto com luz e Zoeji."
            - cell "Fonte Parte 01":
              - text: Fonte
              - link "Parte 01":
                - /url: /biblia/parte-01
          - 'row "Nguvu-Chi · Swahili Nguvu + Igbo Chi Tipo Tecnologia (extração sustentável) Definição Rede de extração calibrada por Ima-Kwe para colher frequência de superfície sem atingir memória-núcleo. Aplicação no mundo Abastece Jobi-Ariku com energia-frequência. Reversível, com tempo de recuperação. Sinal: frequência variável (saudável) → uniforme (estresse). Ima-Kwe monitora o \"limite de escuta\". Princípio íntegro do qual Mwanga-ji é a corrupção. Fonte Parte 03"':
            - cell "Nguvu-Chi · Swahili Nguvu + Igbo Chi":
              - strong: Nguvu-Chi
              - text: · Swahili
              - emphasis: Nguvu
              - text: + Igbo
              - emphasis: Chi
            - cell "Tipo Tecnologia (extração sustentável)"
            - cell "Definição Rede de extração calibrada por Ima-Kwe para colher frequência de superfície sem atingir memória-núcleo."
            - 'cell "Aplicação no mundo Abastece Jobi-Ariku com energia-frequência. Reversível, com tempo de recuperação. Sinal: frequência variável (saudável) → uniforme (estresse). Ima-Kwe monitora o \"limite de escuta\". Princípio íntegro do qual Mwanga-ji é a corrupção."'
            - cell "Fonte Parte 03":
              - text: Fonte
              - link "Parte 03":
                - /url: /biblia/parte-03
          - 'row "Njia-Kwe · Swahili Njia + Igbo Kwe Tipo Lugar (rotas de frequência) Definição Rotas invisíveis de frequência no Bomi-Weh entre Chi-Oa, identificadas por Ima-Kwe. Aplicação no mundo Não encurtam distância física, encurtam a experiência de distância. Zoeji espiral mais permeável. Sem marcação física, transmitidas oralmente. Njia-Kwe percorrida por gerações: sensação de chegada começa antes da chegada. Fonte Parte 02"':
            - cell "Njia-Kwe · Swahili Njia + Igbo Kwe":
              - strong: Njia-Kwe
              - text: · Swahili
              - emphasis: Njia
              - text: + Igbo
              - emphasis: Kwe
            - cell "Tipo Lugar (rotas de frequência)"
            - cell "Definição Rotas invisíveis de frequência no Bomi-Weh entre Chi-Oa, identificadas por Ima-Kwe."
            - 'cell "Aplicação no mundo Não encurtam distância física, encurtam a experiência de distância. Zoeji espiral mais permeável. Sem marcação física, transmitidas oralmente. Njia-Kwe percorrida por gerações: sensação de chegada começa antes da chegada."'
            - cell "Fonte Parte 02":
              - text: Fonte
              - link "Parte 02":
                - /url: /biblia/parte-02
          - row "Nkosi (Asa) · Zulu, soberano, vento Tipo Ciclo (Asa) Definição Teto dinâmico e variável, luz mista. Estado afetivo de mudança e dispersão. Aplicação no mundo Ngurui irregular, sementes de Arikus dispersas (germinam só se pousadas em Bomi Veh maduro do Rimbi anterior). Nkosi-has em nidificação. Asa das reuniões entre Chi-Oa e do plantio simbólico. Antecede retorno ao Mwanga. Fonte Parte 03":
            - cell "Nkosi (Asa) · Zulu, soberano, vento":
              - strong: Nkosi (Asa)
              - text: · Zulu,
              - emphasis: soberano, vento
            - cell "Tipo Ciclo (Asa)"
            - cell "Definição Teto dinâmico e variável, luz mista. Estado afetivo de mudança e dispersão."
            - cell "Aplicação no mundo Ngurui irregular, sementes de Arikus dispersas (germinam só se pousadas em Bomi Veh maduro do Rimbi anterior). Nkosi-has em nidificação. Asa das reuniões entre Chi-Oa e do plantio simbólico. Antecede retorno ao Mwanga."
            - cell "Fonte Parte 03":
              - text: Fonte
              - link "Parte 03":
                - /url: /biblia/parte-03
          - row "Nkosi-ha · Zulu Nkosi + -ha Tipo Criatura (aves) Definição Grandes aves sem penas, marcadores biológicos de limiar. Presença anuncia transição. Aplicação no mundo Ossos translúcidos, silhueta limpa, movimento silencioso. Nidificam no Asa Nkosi, dispersam sementes de Arikus. Sustentam-se de frutas e frequência limiar. Não entram em Jobi-Koro. Corpo vira nutriente limiar para Ubomi-chis. Grupos de 1 a 3. Fonte Parte 04":
            - cell "Nkosi-ha · Zulu Nkosi + -ha":
              - strong: Nkosi-ha
              - text: · Zulu
              - emphasis: Nkosi
              - text: +
              - emphasis: "-ha"
            - cell "Tipo Criatura (aves)"
            - cell "Definição Grandes aves sem penas, marcadores biológicos de limiar. Presença anuncia transição."
            - cell "Aplicação no mundo Ossos translúcidos, silhueta limpa, movimento silencioso. Nidificam no Asa Nkosi, dispersam sementes de Arikus. Sustentam-se de frutas e frequência limiar. Não entram em Jobi-Koro. Corpo vira nutriente limiar para Ubomi-chis. Grupos de 1 a 3."
            - cell "Fonte Parte 04":
              - text: Fonte
              - link "Parte 04":
                - /url: /biblia/parte-04
          - row "Nyame-jo · Akan Nyame + Yoruba Jo Tipo Prática cultural Definição Celebração coletiva do Asa Mwanga, teto em Oru pleno. Aplicação no mundo Criaturas de múltiplos Chi-Oa convergem no Bomi-Weh para acordos, trocas e apresentação de jovens. Desde a Era III. O mundo \"aceita receber\", contraface do Temu. Nas planícies por necessidade de espaço. Fonte Parte 07":
            - cell "Nyame-jo · Akan Nyame + Yoruba Jo":
              - strong: Nyame-jo
              - text: · Akan
              - emphasis: Nyame
              - text: + Yoruba
              - emphasis: Jo
            - cell "Tipo Prática cultural"
            - cell "Definição Celebração coletiva do Asa Mwanga, teto em Oru pleno."
            - cell "Aplicação no mundo Criaturas de múltiplos Chi-Oa convergem no Bomi-Weh para acordos, trocas e apresentação de jovens. Desde a Era III. O mundo \"aceita receber\", contraface do Temu. Nas planícies por necessidade de espaço."
            - cell "Fonte Parte 07":
              - text: Fonte
              - link "Parte 07":
                - /url: /biblia/parte-07
          - 'row "Nzu-Chi · Igbo Nzu + Chi Tipo Lugar (Chi-Oa) Definição Chi-Oa na borda leste do Rimba Ngozi, dedicado ao conhecimento, alta concentração de Ima-Kwe. Aplicação no mundo Ima-ri ampla com acesso direto a Arikus. Bomi Veh rico. Arquivo de borda: mais acessível que o centro da floresta, mais profundo que Orunjó. Ima-Kwe jovens formam-se aqui antes de seguir a Orunjó. Fonte Parte 02"':
            - cell "Nzu-Chi · Igbo Nzu + Chi":
              - strong: Nzu-Chi
              - text: · Igbo
              - emphasis: Nzu
              - text: +
              - emphasis: Chi
            - cell "Tipo Lugar (Chi-Oa)"
            - cell "Definição Chi-Oa na borda leste do Rimba Ngozi, dedicado ao conhecimento, alta concentração de Ima-Kwe."
            - 'cell "Aplicação no mundo Ima-ri ampla com acesso direto a Arikus. Bomi Veh rico. Arquivo de borda: mais acessível que o centro da floresta, mais profundo que Orunjó. Ima-Kwe jovens formam-se aqui antes de seguir a Orunjó."'
            - cell "Fonte Parte 02":
              - text: Fonte
              - link "Parte 02":
                - /url: /biblia/parte-02
    - heading "O, Z" [level=2]
    - 'region "Tabela: Termo, Tipo, Definição (4)"':
      - table:
        - rowgroup:
          - row "Termo Tipo Definição Aplicação no mundo Fonte":
            - columnheader "Termo"
            - columnheader "Tipo"
            - columnheader "Definição"
            - columnheader "Aplicação no mundo"
            - columnheader "Fonte"
        - rowgroup:
          - row "Oa-Chi · Igbo Oa + Chi Tipo Instituição / governo Definição Conselho que governa por escuta, não por decreto. Presente em cada Chi-Oa. Aplicação no mundo Reúne Orime, Isilo-Ori e Ima-Kwe. Decisões coletivas no núcleo comunitário. O de Orunjó tem influência ampliada por concentrar mais Ima-Kwe, não por autoridade formal. Fonte Parte 07":
            - cell "Oa-Chi · Igbo Oa + Chi":
              - strong: Oa-Chi
              - text: · Igbo
              - emphasis: Oa
              - text: +
              - emphasis: Chi
            - cell "Tipo Instituição / governo"
            - cell "Definição Conselho que governa por escuta, não por decreto. Presente em cada Chi-Oa."
            - cell "Aplicação no mundo Reúne Orime, Isilo-Ori e Ima-Kwe. Decisões coletivas no núcleo comunitário. O de Orunjó tem influência ampliada por concentrar mais Ima-Kwe, não por autoridade formal."
            - cell "Fonte Parte 07":
              - text: Fonte
              - link "Parte 07":
                - /url: /biblia/parte-07
          - row "Obaru · Igbo Oba + ru Tipo Personagem (Onkweri, Ima-Kwe) Definição Onkweri de meia vida, Ima-Kwe, aliado relutante na narrativa. Aplicação no mundo Corpo grande, denso, estratificação mais regular do elenco. Chifres largos, pesados, que não crescem mais. Postura fechada, cabeça baixa. Carvão-escuro sem variação, sem luz. Rastro mais fundo entre os personagens. Fonte Parte 05":
            - cell "Obaru · Igbo Oba + ru":
              - strong: Obaru
              - text: · Igbo
              - emphasis: Oba
              - text: +
              - emphasis: ru
            - cell "Tipo Personagem (Onkweri, Ima-Kwe)"
            - cell "Definição Onkweri de meia vida, Ima-Kwe, aliado relutante na narrativa."
            - cell "Aplicação no mundo Corpo grande, denso, estratificação mais regular do elenco. Chifres largos, pesados, que não crescem mais. Postura fechada, cabeça baixa. Carvão-escuro sem variação, sem luz. Rastro mais fundo entre os personagens."
            - cell "Fonte Parte 05":
              - text: Fonte
              - link "Parte 05":
                - /url: /biblia/parte-05
          - row "Omi-Kwe · Yoruba Omi + Igbo Kwe Tipo Lugar (Chi-Oa de passagem) Definição Chi-Oa de passagem nas planícies do Bomi-Weh, alta rotatividade. Aplicação no mundo Ima-ri pequena, sem Arikus naturais, Ubomi-chis cultivados. Bomi Veh moderado, ativo mas raso. Ponto de confluência. Temi parte de Omi-Kwe com frequência. Fonte Parte 02":
            - cell "Omi-Kwe · Yoruba Omi + Igbo Kwe":
              - strong: Omi-Kwe
              - text: · Yoruba
              - emphasis: Omi
              - text: + Igbo
              - emphasis: Kwe
            - cell "Tipo Lugar (Chi-Oa de passagem)"
            - cell "Definição Chi-Oa de passagem nas planícies do Bomi-Weh, alta rotatividade."
            - cell "Aplicação no mundo Ima-ri pequena, sem Arikus naturais, Ubomi-chis cultivados. Bomi Veh moderado, ativo mas raso. Ponto de confluência. Temi parte de Omi-Kwe com frequência."
            - cell "Fonte Parte 02":
              - text: Fonte
              - link "Parte 02":
                - /url: /biblia/parte-02
          - 'row "Onkweri · raiz Korú, corporificação da memória da terra Tipo Criatura Definição Bomi Veh solidificado com intenção de forma. Quadrúpede com chifres, sem mãos, sem palmas. Aplicação no mundo Robusto e baixo, marrom-carvão, textura de terra estratificada. Chifres como raízes mineralizadas. Sem luz própria. Memória é aquilo do que são feitos: esquecer reduz densidade. Contato pela testa ou focinho. Surgem do Bomi Veh em 3 a 7 ciclos. Origem de lugar, não pais. Fonte Parte 04"':
            - cell "Onkweri · raiz Korú, corporificação da memória da terra":
              - strong: Onkweri
              - text: · raiz Korú,
              - emphasis: corporificação da memória da terra
            - cell "Tipo Criatura"
            - cell "Definição Bomi Veh solidificado com intenção de forma. Quadrúpede com chifres, sem mãos, sem palmas."
            - 'cell "Aplicação no mundo Robusto e baixo, marrom-carvão, textura de terra estratificada. Chifres como raízes mineralizadas. Sem luz própria. Memória é aquilo do que são feitos: esquecer reduz densidade. Contato pela testa ou focinho. Surgem do Bomi Veh em 3 a 7 ciclos. Origem de lugar, não pais."'
            - cell "Fonte Parte 04":
              - text: Fonte
              - link "Parte 04":
                - /url: /biblia/parte-04
          - row "Orike · Yoruba Ori + Igbo Kwe. O destino que abre caminho. Tipo Personagem (Ariku, a mais antiga) Definição A Ariku mais antiga do Rimba Ngozi. Personagem singular, não categoria. Aplicação no mundo Maior coluna da floresta, tronco carvão-quase-negro com rachaduras vermelho-sangue. Raízes superficiais formam labirinto no chão. Carrega memórias da Era I. Em seu raio, Zoeji mais denso e Bomi Veh mais rico. Ilustrada como lugar, não personagem. Fonte Parte 05 , Parte 02":
            - cell "Orike · Yoruba Ori + Igbo Kwe. O destino que abre caminho.":
              - strong: Orike
              - text: · Yoruba
              - emphasis: Ori
              - text: + Igbo
              - emphasis: Kwe
              - text: .
              - emphasis: O destino que abre caminho.
            - cell "Tipo Personagem (Ariku, a mais antiga)"
            - cell "Definição A Ariku mais antiga do Rimba Ngozi. Personagem singular, não categoria."
            - cell "Aplicação no mundo Maior coluna da floresta, tronco carvão-quase-negro com rachaduras vermelho-sangue. Raízes superficiais formam labirinto no chão. Carrega memórias da Era I. Em seu raio, Zoeji mais denso e Bomi Veh mais rico. Ilustrada como lugar, não personagem."
            - cell "Fonte Parte 05 , Parte 02":
              - text: Fonte
              - link "Parte 05":
                - /url: /biblia/parte-05
              - text: ","
              - link "Parte 02":
                - /url: /biblia/parte-02
          - row "Orime · Yoruba Ori + me Tipo Cargo Definição Representante eleito por cada Chi-Oa para o Oa-Chi. Porta-voz, não governante. Aplicação no mundo Mediador da decisão coletiva, sem autoridade unilateral. Beku é Orime de Orunjó, o conflito político, não pessoal. Fonte Parte 07":
            - cell "Orime · Yoruba Ori + me":
              - strong: Orime
              - text: · Yoruba
              - emphasis: Ori
              - text: +
              - emphasis: me
            - cell "Tipo Cargo"
            - cell "Definição Representante eleito por cada Chi-Oa para o Oa-Chi. Porta-voz, não governante."
            - cell "Aplicação no mundo Mediador da decisão coletiva, sem autoridade unilateral. Beku é Orime de Orunjó, o conflito político, não pessoal."
            - cell "Fonte Parte 07":
              - text: Fonte
              - link "Parte 07":
                - /url: /biblia/parte-07
          - row "Oru (luz) · Yoruba, luz/calor Tipo Conceito físico (luz) Definição Luz âmbar-dourada do teto do Akwu em estado Oru. Não confundir com Oruku. Aplicação no mundo Mediada pelas Arikus em luz salpicada no chão. Ativa fosforescência mais viva no Bomi Veh. Sensação de tarde de verão em floresta densa. Dominante no Asa Mwanga e parcial no Rimbi. Fonte Parte 01":
            - cell "Oru (luz) · Yoruba, luz/calor":
              - strong: Oru (luz)
              - text: · Yoruba,
              - emphasis: luz/calor
            - cell "Tipo Conceito físico (luz)"
            - cell "Definição Luz âmbar-dourada do teto do Akwu em estado Oru. Não confundir com Oruku.":
              - text: Definição Luz âmbar-dourada do teto do Akwu em estado Oru.
              - emphasis: Não confundir com Oruku.
            - cell "Aplicação no mundo Mediada pelas Arikus em luz salpicada no chão. Ativa fosforescência mais viva no Bomi Veh. Sensação de tarde de verão em floresta densa. Dominante no Asa Mwanga e parcial no Rimbi."
            - cell "Fonte Parte 01":
              - text: Fonte
              - link "Parte 01":
                - /url: /biblia/parte-01
          - 'row "Oruku · Yoruba Oru + ku. A luz que decidiu ficar. Tipo Personagem (Azuri, passagem presa). Não confundir com Oru. Definição Azuri expulso do limiar por ter escolhido um lado. Frequência sem receptor, fora do ciclo. Aplicação no mundo Nunca aparece visualmente. Existe como anomalia no Akwu. Rastro: cor azul-fria no Círculo Azul-Frio (marca física) e frequência nas veias de Temiku (herança física, não sentimental). Arikus sentem sua frequência mas não localizam. Fonte Parte 05"':
            - cell "Oruku · Yoruba Oru + ku. A luz que decidiu ficar.":
              - strong: Oruku
              - text: · Yoruba
              - emphasis: Oru
              - text: +
              - emphasis: ku
              - text: .
              - emphasis: A luz que decidiu ficar.
            - cell "Tipo Personagem (Azuri, passagem presa). Não confundir com Oru.":
              - text: Tipo Personagem (Azuri, passagem presa).
              - emphasis: Não confundir com Oru.
            - cell "Definição Azuri expulso do limiar por ter escolhido um lado. Frequência sem receptor, fora do ciclo."
            - 'cell "Aplicação no mundo Nunca aparece visualmente. Existe como anomalia no Akwu. Rastro: cor azul-fria no Círculo Azul-Frio (marca física) e frequência nas veias de Temiku (herança física, não sentimental). Arikus sentem sua frequência mas não localizam."'
            - cell "Fonte Parte 05":
              - text: Fonte
              - link "Parte 05":
                - /url: /biblia/parte-05
          - row "Orunjó · Yoruba Orun + Jo. O céu que dança. Tipo Lugar (Chi-Oa principal) Definição O maior Chi-Oa documentado, atrás do Rimba Ngozi. Aplicação no mundo Acessado após atravessar a floresta. Núcleo comunitário, Ima-ri urbanas, Jobi-Ariku, câmaras por densidade. Influência por concentrar Ima-Kwe, não por autoridade formal. Fonte Parte 02":
            - cell "Orunjó · Yoruba Orun + Jo. O céu que dança.":
              - strong: Orunjó
              - text: · Yoruba
              - emphasis: Orun
              - text: +
              - emphasis: Jo
              - text: .
              - emphasis: O céu que dança.
            - cell "Tipo Lugar (Chi-Oa principal)"
            - cell "Definição O maior Chi-Oa documentado, atrás do Rimba Ngozi."
            - cell "Aplicação no mundo Acessado após atravessar a floresta. Núcleo comunitário, Ima-ri urbanas, Jobi-Ariku, câmaras por densidade. Influência por concentrar Ima-Kwe, não por autoridade formal."
            - cell "Fonte Parte 02":
              - text: Fonte
              - link "Parte 02":
                - /url: /biblia/parte-02
          - row "Rimba Ngozi · Malaio Rimba + Swahili Ngozi Tipo Lugar / floresta sagrada Definição Floresta sagrada de Korú. Filtro de luz e arquivo vivo. Dossel de Arikus entre teto e chão. Aplicação no mundo Densidade variável, sem mapa físico, conhecimento oral. Contém Jobi-Koro, clareiras de Ima-ri, Círculo Azul-Frio e base de Orike. Travessia obrigatória entre Bomi-Weh e Orunjó. Fonte Parte 02":
            - cell "Rimba Ngozi · Malaio Rimba + Swahili Ngozi":
              - strong: Rimba Ngozi
              - text: · Malaio
              - emphasis: Rimba
              - text: + Swahili
              - emphasis: Ngozi
            - cell "Tipo Lugar / floresta sagrada"
            - cell "Definição Floresta sagrada de Korú. Filtro de luz e arquivo vivo. Dossel de Arikus entre teto e chão."
            - cell "Aplicação no mundo Densidade variável, sem mapa físico, conhecimento oral. Contém Jobi-Koro, clareiras de Ima-ri, Círculo Azul-Frio e base de Orike. Travessia obrigatória entre Bomi-Weh e Orunjó."
            - cell "Fonte Parte 02":
              - text: Fonte
              - link "Parte 02":
                - /url: /biblia/parte-02
          - row "Rimbi (Asa) · Malaio, dentro da floresta Tipo Ciclo (Asa da interioridade) Definição Teto cinza úmido, chuva densa, luz Oru filtrada. Aplicação no mundo Ngurui estável, Bomi Veh em absorção máxima, solo saturado. Azuris recolhidos. Estado de interioridade, histórias e luto cotidiano. Contação nas Ima-ri, cozinha longa. Prepara germinação do Nkosi seguinte. Fonte Parte 03 , Parte 07":
            - cell "Rimbi (Asa) · Malaio, dentro da floresta":
              - strong: Rimbi (Asa)
              - text: · Malaio,
              - emphasis: dentro da floresta
            - cell "Tipo Ciclo (Asa da interioridade)"
            - cell "Definição Teto cinza úmido, chuva densa, luz Oru filtrada."
            - cell "Aplicação no mundo Ngurui estável, Bomi Veh em absorção máxima, solo saturado. Azuris recolhidos. Estado de interioridade, histórias e luto cotidiano. Contação nas Ima-ri, cozinha longa. Prepara germinação do Nkosi seguinte."
            - cell "Fonte Parte 03 , Parte 07":
              - text: Fonte
              - link "Parte 03":
                - /url: /biblia/parte-03
              - text: ","
              - link "Parte 07":
                - /url: /biblia/parte-07
          - row "Temi · Yoruba, aquilo que é meu. Não confundir com Temiku nem Temu. Tipo Personagem (Onkweri nômade) Definição Onkweri nômade, papel de apoio na narrativa. Aplicação no mundo Substância mais dispersa pelo nomadismo. Textura irregular com camadas de lugares sobrepostas sem ordem. Chifres menores e flexíveis. Movimento fluido, aprendeu a não resistir ao Ngurui. Prepara o Kanda do epílogo. Fonte Parte 05":
            - cell "Temi · Yoruba, aquilo que é meu. Não confundir com Temiku nem Temu.":
              - strong: Temi
              - text: · Yoruba,
              - emphasis: aquilo que é meu
              - text: .
              - emphasis: Não confundir com Temiku nem Temu.
            - cell "Tipo Personagem (Onkweri nômade)"
            - cell "Definição Onkweri nômade, papel de apoio na narrativa."
            - cell "Aplicação no mundo Substância mais dispersa pelo nomadismo. Textura irregular com camadas de lugares sobrepostas sem ordem. Chifres menores e flexíveis. Movimento fluido, aprendeu a não resistir ao Ngurui. Prepara o Kanda do epílogo."
            - cell "Fonte Parte 05":
              - text: Fonte
              - link "Parte 05":
                - /url: /biblia/parte-05
          - 'row "Temiku · Swahili Temi + ku. Aquela que finalmente se pertence. Não confundir com Temi nem Temu. Tipo Personagem (híbrida Azuri + Onkweri) Definição Ser híbrido: base Onkweri atravessada por veias de luz Azuri azul-fria, responsivas à emoção. Aplicação no mundo Origem de evento, não de lugar. Emergiu de Bomi Veh saturado por dissolução de Amara + Luz Limiar de Oruku. Luz azul-fria = frequência de Oruku (herança física, não sentimental). Equilíbrio instável: luz baixa endurece, luz alta dissolve e perde memória. Contenção emocional = sobrevivência física. Fonte Parte 05 , Parte 03"':
            - cell "Temiku · Swahili Temi + ku. Aquela que finalmente se pertence. Não confundir com Temi nem Temu.":
              - strong: Temiku
              - text: · Swahili
              - emphasis: Temi
              - text: +
              - emphasis: ku
              - text: .
              - emphasis: Aquela que finalmente se pertence.
              - emphasis: Não confundir com Temi nem Temu.
            - cell "Tipo Personagem (híbrida Azuri + Onkweri)"
            - 'cell "Definição Ser híbrido: base Onkweri atravessada por veias de luz Azuri azul-fria, responsivas à emoção."'
            - 'cell "Aplicação no mundo Origem de evento, não de lugar. Emergiu de Bomi Veh saturado por dissolução de Amara + Luz Limiar de Oruku. Luz azul-fria = frequência de Oruku (herança física, não sentimental). Equilíbrio instável: luz baixa endurece, luz alta dissolve e perde memória. Contenção emocional = sobrevivência física."':
              - text: Aplicação no mundo
              - strong: Origem de evento, não de lugar.
              - text: "Emergiu de Bomi Veh saturado por dissolução de Amara + Luz Limiar de Oruku. Luz azul-fria = frequência de Oruku (herança física, não sentimental). Equilíbrio instável: luz baixa endurece, luz alta dissolve e perde memória. Contenção emocional = sobrevivência física."
            - cell "Fonte Parte 05 , Parte 03":
              - text: Fonte
              - link "Parte 05":
                - /url: /biblia/parte-05
              - text: ","
              - link "Parte 03":
                - /url: /biblia/parte-03
          - 'row "Temu (luz) · Egípcio Antigo, crepúsculo Tipo Conceito físico (luz) Definição Luz lilás fria e profunda do teto em estado Temu. Aplicação no mundo Filtragem reduzida pelas Arikus, luz mais dura, sombras marcadas. Fosforescência azul-fria tênue no Bomi Veh. Clareza estranha: tudo visível, nada aquecido. Dominante no Asa Temu e bordas do Nkosi. Fonte Parte 01"':
            - cell "Temu (luz) · Egípcio Antigo, crepúsculo":
              - strong: Temu (luz)
              - text: · Egípcio Antigo,
              - emphasis: crepúsculo
            - cell "Tipo Conceito físico (luz)"
            - cell "Definição Luz lilás fria e profunda do teto em estado Temu."
            - 'cell "Aplicação no mundo Filtragem reduzida pelas Arikus, luz mais dura, sombras marcadas. Fosforescência azul-fria tênue no Bomi Veh. Clareza estranha: tudo visível, nada aquecido. Dominante no Asa Temu e bordas do Nkosi."'
            - cell "Fonte Parte 01":
              - text: Fonte
              - link "Parte 01":
                - /url: /biblia/parte-01
          - row "Temu (Asa) Tipo Ciclo (Asa do luto) Definição Asa do luto ritual e contato com ancestrais. Teto em lilás frio profundo. Aplicação no mundo Ngurui lento, Bomi Veh azul-frio tênue, Nkosi-has silenciados. Concentração máxima de Azuris, mais memória precisando tradução. Mwanga-ji mata colônias irreversivelmente neste Asa. Silêncio dos três dias, oferendas, separação espacial estrita. Entrar em Jobi-Koro sem mediação = colapso. Fonte Parte 03 , Parte 07":
            - cell "Temu (Asa)":
              - strong: Temu (Asa)
            - cell "Tipo Ciclo (Asa do luto)"
            - cell "Definição Asa do luto ritual e contato com ancestrais. Teto em lilás frio profundo."
            - cell "Aplicação no mundo Ngurui lento, Bomi Veh azul-frio tênue, Nkosi-has silenciados. Concentração máxima de Azuris, mais memória precisando tradução. Mwanga-ji mata colônias irreversivelmente neste Asa. Silêncio dos três dias, oferendas, separação espacial estrita. Entrar em Jobi-Koro sem mediação = colapso.":
              - text: Aplicação no mundo Ngurui lento, Bomi Veh azul-frio tênue, Nkosi-has silenciados.
              - strong: Concentração máxima de Azuris
              - text: ", mais memória precisando tradução. Mwanga-ji mata colônias irreversivelmente neste Asa. Silêncio dos três dias, oferendas, separação espacial estrita. Entrar em Jobi-Koro sem mediação = colapso."
            - cell "Fonte Parte 03 , Parte 07":
              - text: Fonte
              - link "Parte 03":
                - /url: /biblia/parte-03
              - text: ","
              - link "Parte 07":
                - /url: /biblia/parte-07
          - row "Ubomi-chi · raiz Korú vida miúda + Igbo Chi Tipo Criatura / organismo fúngico Definição Rede nervosa da floresta. Organismo fúngico com memória distribuída, invisível à visão direta. Aplicação no mundo Nas raízes das Arikus, processam Bomi Veh → informação que sobe para arquivo. Bioluminescência lilás em cortes e paredes. Frequência variável = saúde; uniforme = estresse; apagamento = morte irreversível. Alimentam-se de memórias emocionais. Nguvu-Chi = extração saudável; Mwanga-ji = mata. Fonte Parte 04":
            - cell "Ubomi-chi · raiz Korú vida miúda + Igbo Chi":
              - strong: Ubomi-chi
              - text: · raiz Korú
              - emphasis: vida miúda
              - text: + Igbo
              - emphasis: Chi
            - cell "Tipo Criatura / organismo fúngico"
            - cell "Definição Rede nervosa da floresta. Organismo fúngico com memória distribuída, invisível à visão direta."
            - cell "Aplicação no mundo Nas raízes das Arikus, processam Bomi Veh → informação que sobe para arquivo. Bioluminescência lilás em cortes e paredes. Frequência variável = saúde; uniforme = estresse; apagamento = morte irreversível. Alimentam-se de memórias emocionais. Nguvu-Chi = extração saudável; Mwanga-ji = mata."
            - cell "Fonte Parte 04":
              - text: Fonte
              - link "Parte 04":
                - /url: /biblia/parte-04
          - 'row "Zoeji · Igbo, o que alimenta o tempo Tipo Conceito físico (tempo) Definição Tempo em Korú. Espiral, não linear: passado dobra sobre presente; ancestrais não estão atrás, estão ao redor em outra frequência. Aplicação no mundo Define arquitetura espiral dos Chi-Oa, topologia das Njia-Kwe, densidade nas Ima-ri. Caso extremo: Jobi-Koro têm Zoeji colapsado (passado e presente coexistem). Mais denso no raio de Orike, onde vazamentos acontecem sem contato. Fonte Parte 01"':
            - cell "Zoeji · Igbo, o que alimenta o tempo":
              - strong: Zoeji
              - text: · Igbo,
              - emphasis: o que alimenta o tempo
            - cell "Tipo Conceito físico (tempo)"
            - 'cell "Definição Tempo em Korú. Espiral, não linear: passado dobra sobre presente; ancestrais não estão atrás, estão ao redor em outra frequência."'
            - 'cell "Aplicação no mundo Define arquitetura espiral dos Chi-Oa, topologia das Njia-Kwe, densidade nas Ima-ri. Caso extremo: Jobi-Koro têm Zoeji colapsado (passado e presente coexistem). Mais denso no raio de Orike, onde vazamentos acontecem sem contato."'
            - cell "Fonte Parte 01":
              - text: Fonte
              - link "Parte 01":
                - /url: /biblia/parte-01
    - paragraph:
      - emphasis: Glossário de Korú v1.0. Sincronizado com Bíblia v2.0.
    - region "Fim desta parte.":
      - paragraph: Fim desta parte.
      - 'link "Próximo: Glossário de Lugares"':
        - /url: /biblia/glossario-de-lugares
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