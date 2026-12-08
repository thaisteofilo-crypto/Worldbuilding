# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\mundo\mundo.spec.ts >> MUN-03 · bíblia no esqueleto de leitura >> tabelas rotuladas e página sem rolagem lateral: parte-05
- Location: tests\e2e\mundo\mundo.spec.ts:86:9

# Error details

```
Error: expect(locator).toHaveAttribute(expected) failed

Locator: locator('section[aria-label="Fim do texto"] a').first()
Expected: "/biblia/parte-06"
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
    - heading "Personagens · Quem Habita" [level=1]
    - group "Controles da leitura":
      - button "Ouvir Personagens · Quem Habita"
      - status
      - button "Tamanho da letra e outras ações"
      - button "Sumário"
    - paragraph:
      - emphasis:
        - text: Fichas das instâncias nomeadas do elenco. Morfologia geral por espécie (
        - button "Azuri"
        - text: ","
        - button "Onkweri"
        - text: ","
        - button "Ariku"
        - text: ","
        - button "Ubomi-chi"
        - text: ) está em
        - link "Parte 04, Criaturas":
          - /url: /biblia/parte-04
        - text: . Aqui, apenas traços específicos de cada personagem.
    - heading "Temiku" [level=2]
    - paragraph:
      - strong: "Etimologia:"
      - text: Swahili/Korú,
      - button "Temi"
      - text: = meu, que me pertence + ku = estado permanente.
      - emphasis: Aquela que finalmente se pertence.
    - paragraph:
      - strong: "Espécie:"
      - text: Híbrida (Azuri + Onkweri). Única de seu tipo.
    - paragraph:
      - strong: "Estrutura base:"
      - text: Onkweri (baixa, densa, escura) com veias de luz Azuri (azul-fria, responsiva à emoção).
    - paragraph:
      - strong: "ORIGEM:"
    - paragraph:
      - button "Temiku"
      - text: não nasceu biologicamente. Não tem pais no sentido que qualquer criatura de Korú entenderia.
    - paragraph:
      - button "Amara"
      - text: se dissolveu no
      - button "Rimba Ngozi"
      - text: . Enquanto a memória Onkweri descia ao
      - button "Bomi Veh"
      - text: pelo processo padrão,
      - button "Oruku"
      - text: permanecia presente, sua
      - button "Luz Limiar"
      - text: "saturara aquele ponto do solo por ciclos. O solo recebeu as duas frequências ao mesmo tempo: memória solidificada de Onkweri em dissolução + frequência de Luz Limiar de Azuri. Combinação sem precedente no sistema."
    - paragraph: Em vez de arquivar, o Bomi Veh coagulou com a frequência Azuri já embutida. Temiku emergiu após a dissolução completa de Amara, no exato momento em que o limiar expulsou Oruku.
    - paragraph:
      - strong: "Implicações físicas:"
    - list:
      - listitem: Ela não tem origem de lugar da forma que Onkweri têm. Tem origem de evento.
      - listitem: O círculo azul-frio no Bomi Veh onde Amara se dissolveu é o excesso de material que não coagulou em Temiku. É a única marca física de Oruku no mundo.
      - listitem: A luz azul-fria nas suas veias é a frequência de Oruku, não herança emocional. Frequência física, herdada de como ela emergiu.
      - listitem: Se Oruku nunca tivesse permanecido, Amara teria se dissolvido normalmente. Temiku não existiria.
    - paragraph:
      - emphasis:
        - text: "Mecânica ecológica do Bomi Veh e da saturação de frequência mista: → Ver"
        - link "Parte 03, Ecossistema":
          - /url: /biblia/parte-03
        - text: .
    - paragraph:
      - strong: "MORFOLOGIA DETALHADA:"
    - 'region "Tabela: Atributo, Descrição"':
      - table:
        - rowgroup:
          - row "Atributo Descrição":
            - columnheader "Atributo"
            - columnheader "Descrição"
        - rowgroup:
          - row "Tamanho Descrição Alta para padrões Onkweri, menor que Azuri adulto":
            - cell "Tamanho"
            - cell "Descrição Alta para padrões Onkweri, menor que Azuri adulto"
          - 'row "Corpo Descrição Estrutura Onkweri: compacto, denso, perto do chão"':
            - cell "Corpo"
            - 'cell "Descrição Estrutura Onkweri: compacto, denso, perto do chão"'
          - row "Textura base Descrição Marrom-carvão com textura de terra estratificada (herança Onkweri)":
            - cell "Textura base"
            - cell "Descrição Marrom-carvão com textura de terra estratificada (herança Onkweri)"
          - row "Veias Descrição Azul-gelo, ramificadas, visíveis sob a pele, acendem com intensidade emocional":
            - cell "Veias"
            - cell "Descrição Azul-gelo, ramificadas, visíveis sob a pele, acendem com intensidade emocional"
          - row "Chifres Descrição Pequenos, ainda crescendo, menores que Azuri adulto, mais finos que Onkweri médio":
            - cell "Chifres"
            - cell "Descrição Pequenos, ainda crescendo, menores que Azuri adulto, mais finos que Onkweri médio"
          - row "Marcas de Isilo-Ori Descrição Não tem, não foi eleita. Mas tem a luz nas veias por herança":
            - cell "Marcas de Isilo-Ori"
            - cell "Descrição Não tem, não foi eleita. Mas tem a luz nas veias por herança"
    - paragraph:
      - strong: "Paleta:"
    - list:
      - listitem: "Base: marrom-carvão"
      - listitem: "Veias em repouso: invisíveis ou tênues"
      - listitem: "Veias ativadas: azul-gelo intenso"
      - listitem: "Estado emocional máximo: branco-frio (luz Azuri acesa ao máximo)"
    - paragraph:
      - strong: "Por que a luz é azul-fria, não dourada:"
      - text: ela carrega a frequência de Oruku, um Azuri em estado de "passagem presa". A cor não é herança sentimental. É herança física de frequência.
    - paragraph:
      - strong: "FÍSICA ESPECÍFICA, O EQUILÍBRIO INSTÁVEL:"
    - paragraph: Temiku é metade Onkweri. A Luz Limiar que a constitui como Azuri dissolve lentamente a parte Onkweri, o mesmo processo que matou Amara, mas em escala autocontida.
    - 'region "Tabela: Estado da luz, Efeito na parte Onkweri, Efeito na parte Azuri"':
      - table:
        - rowgroup:
          - row "Estado da luz Efeito na parte Onkweri Efeito na parte Azuri":
            - columnheader "Estado da luz"
            - columnheader "Efeito na parte Onkweri"
            - columnheader "Efeito na parte Azuri"
        - rowgroup:
          - row "Apagada/baixa Efeito na parte Onkweri Dissolução quase nula Efeito na parte Azuri Parte Onkweri endurece, perde flexibilidade, fica mais densa":
            - cell "Apagada/baixa"
            - cell "Efeito na parte Onkweri Dissolução quase nula"
            - cell "Efeito na parte Azuri Parte Onkweri endurece, perde flexibilidade, fica mais densa"
          - row "Baixa por tempo longo Efeito na parte Onkweri Endurecimento progressivo Efeito na parte Azuri Capacidade de tradução reduzida":
            - cell "Baixa por tempo longo"
            - cell "Efeito na parte Onkweri Endurecimento progressivo"
            - cell "Efeito na parte Azuri Capacidade de tradução reduzida"
          - row "Acesa com intensidade Efeito na parte Onkweri Dissolução acelera Efeito na parte Azuri Perde fragmentos de memória (mais recentes primeiro)":
            - cell "Acesa com intensidade"
            - cell "Efeito na parte Onkweri Dissolução acelera"
            - cell "Efeito na parte Azuri Perde fragmentos de memória (mais recentes primeiro)"
          - row "Máxima intensidade Efeito na parte Onkweri Dissolução rápida, fragmentos físicos perdidos Efeito na parte Azuri Capacidade máxima de tradução":
            - cell "Máxima intensidade"
            - cell "Efeito na parte Onkweri Dissolução rápida, fragmentos físicos perdidos"
            - cell "Efeito na parte Azuri Capacidade máxima de tradução"
    - paragraph:
      - strong: "Implicação de comportamento:"
      - text: o que o mundo lê como frieza é sobrevivência. Ela aprendeu a manter a intensidade da luz no mínimo viável. Desde pequena sente formigamento nas partes Onkweri do corpo quando a luz acende involuntariamente.
    - paragraph:
      - strong: "Evento do Capítulo VI:"
      - text: "ao oferecer memórias emocionais intensas para os Ubomi-chi, Temiku deliberadamente acendeu a luz ao máximo, acelerando a auto-dissolução para liberar memória-energia. A perda não é apenas emocional: ela perdeu fragmento físico da parte Onkweri de si mesma."
    - heading "Amara" [level=2]
    - paragraph:
      - strong: "Etimologia:"
      - text: Igbo, graça imortal.
    - paragraph:
      - strong: "Espécie:"
      - text: Onkweri. Dissolvida.
    - paragraph:
      - strong: "Aparece em:"
      - text: flashbacks, referências. Nunca presente no tempo narrativo.
    - paragraph:
      - strong: "MORFOLOGIA DETALHADA:"
    - 'region "Tabela: Atributo, Descrição (2)"':
      - table:
        - rowgroup:
          - row "Atributo Descrição":
            - columnheader "Atributo"
            - columnheader "Descrição"
        - rowgroup:
          - row "Postura Descrição Sempre levemente inclinada para a frente, como se estivesse escutando":
            - cell "Postura"
            - cell "Descrição Sempre levemente inclinada para a frente, como se estivesse escutando"
          - row "Corpo Descrição Onkweri padrão, marrom-terra rica, textura densa":
            - cell "Corpo"
            - cell "Descrição Onkweri padrão, marrom-terra rica, textura densa"
          - row "Chifres Descrição Médios, densos, sem curvatura extrema":
            - cell "Chifres"
            - cell "Descrição Médios, densos, sem curvatura extrema"
          - row "Textura Descrição Verde-musgo visível nas bordas, Onkweri que passou muito tempo próxima de Ariku":
            - cell "Textura"
            - cell "Descrição Verde-musgo visível nas bordas, Onkweri que passou muito tempo próxima de Ariku"
          - row "Luz própria Descrição Ausente, o que a tornava visualmente receptiva, como superfície que absorve":
            - cell "Luz própria"
            - cell "Descrição Ausente, o que a tornava visualmente receptiva, como superfície que absorve"
    - paragraph:
      - strong: "Paleta:"
      - text: marrom-terra rico, verde-musgo, ausência de luz própria.
    - paragraph:
      - strong: "Estado no Bomi Veh:"
      - text: o círculo azul-frio onde se dissolveu é a única marca física da existência de Oruku. O Bomi Veh ali não sabe onde arquivar a frequência mista (Onkweri + Azuri). Ficou azul, esperando.
    - heading "Oruku" [level=2]
    - paragraph:
      - strong: "Etimologia:"
      - text: Yoruba,
      - button "Oru"
      - text: = luz/calor + ku = permanência.
      - emphasis: A luz que decidiu ficar.
    - paragraph:
      - strong: "Espécie:"
      - text: "Azuri. Estado atual: exílio, \"passagem presa\"."
    - paragraph:
      - strong: "Aparece em:"
      - text: nunca visualmente. Está em tudo como ausência.
    - paragraph:
      - strong: "Estado físico atual:"
    - paragraph:
      - text: Oruku não é um Azuri funcional. É uma frequência sem receptor, expulso do limiar por ter escolhido um lado, sem conseguir traduzir (função Azuri) ou ter memória solidificada (natureza Onkweri). Existe como anomalia no
      - button "Akwu"
      - text: . As Ariku mais velhas (
      - button "Orike"
      - text: ) sentem sua frequência mas não conseguem localizá-la.
    - paragraph:
      - strong: "Para ilustrações:"
      - text: Oruku nunca aparece. O que aparece é o rastro, a cor azul-fria que persiste onde ele esteve. O Bomi Veh do círculo onde Amara se dissolveu. A frequência nas veias de Temiku.
    - paragraph:
      - emphasis: "Nota de design:"
      - text: "se Oruku for representado visualmente em material de referência (não na narrativa), a proposta é um Azuri cujos contornos são indefinidos, como se o halo que define os Azuri estivesse se fragmentando, perdendo coesão. Paleta: azul-frio ao invés do branco-amarelado dos Azuri funcionais."
    - heading "Obaru" [level=2]
    - paragraph:
      - strong: "Etimologia:"
      - text: Igbo, Oba = soberano + ru = que pondera.
    - paragraph:
      - strong: "Espécie:"
      - text: Onkweri.
      - button "Ima-Kwe"
      - text: . Aliado relutante.
    - paragraph:
      - strong: "MORFOLOGIA DETALHADA:"
    - 'region "Tabela: Atributo, Descrição (3)"':
      - table:
        - rowgroup:
          - row "Atributo Descrição":
            - columnheader "Atributo"
            - columnheader "Descrição"
        - rowgroup:
          - row "Tamanho Descrição Grande para Onkweri, meia vida, muito acumulado":
            - cell "Tamanho"
            - cell "Descrição Grande para Onkweri, meia vida, muito acumulado"
          - row "Corpo Descrição Denso, pesado, estratificação de memória visível como geologia, camadas múltiplas":
            - cell "Corpo"
            - cell "Descrição Denso, pesado, estratificação de memória visível como geologia, camadas múltiplas"
          - row "Chifres Descrição Largos e pesados, curvados com peso, não crescem mais, chegaram ao ponto máximo":
            - cell "Chifres"
            - cell "Descrição Largos e pesados, curvados com peso, não crescem mais, chegaram ao ponto máximo"
          - row "Postura Descrição Fechada, ombros levemente contraídos, cabeça baixa mas não submissa. Postura de quem analisa antes de se abrir":
            - cell "Postura"
            - cell "Descrição Fechada, ombros levemente contraídos, cabeça baixa mas não submissa. Postura de quem analisa antes de se abrir"
          - row "Textura Descrição Carvão-escuro denso, sem variação de cor, nenhuma herança de lugar específico visível":
            - cell "Textura"
            - cell "Descrição Carvão-escuro denso, sem variação de cor, nenhuma herança de lugar específico visível"
    - paragraph:
      - strong: "Paleta:"
      - text: carvão-escuro, marrom-antigo, sem luz. A densidade visual é a caracterização.
    - heading "Kemdi" [level=2]
    - paragraph:
      - strong: "Etimologia:"
      - text: Igbo, o meu que existe.
    - paragraph:
      - strong: "Espécie:"
      - text: Onkweri.
      - button "Isilo-Ori"
      - text: jovem. Aliada.
    - paragraph:
      - strong: "MORFOLOGIA DETALHADA:"
    - 'region "Tabela: Atributo, Descrição (4)"':
      - table:
        - rowgroup:
          - row "Atributo Descrição":
            - columnheader "Atributo"
            - columnheader "Descrição"
        - rowgroup:
          - row "Tamanho Descrição Jovem, 16 ciclos":
            - cell "Tamanho"
            - cell "Descrição Jovem, 16 ciclos"
          - row "Corpo Descrição Onkweri jovem, pouca estratificação ainda, poucas camadas acumuladas":
            - cell "Corpo"
            - cell "Descrição Onkweri jovem, pouca estratificação ainda, poucas camadas acumuladas"
          - row "Chifres Descrição Finos, em crescimento ativo, mais eretos que curvados":
            - cell "Chifres"
            - cell "Descrição Finos, em crescimento ativo, mais eretos que curvados"
          - row "Marcas de eleição Descrição Luz fria na testa e nas bordas dos olhos, resultado do toque de eleição fronte a fronte":
            - cell "Marcas de eleição"
            - cell "Descrição Luz fria na testa e nas bordas dos olhos, resultado do toque de eleição fronte a fronte":
              - text: Descrição Luz fria na
              - strong: testa
              - text: e nas
              - strong: bordas dos olhos
              - text: ", resultado do toque de eleição fronte a fronte"
          - row "Textura Descrição Marrom-jovem, menos densa que Onkweri adultos":
            - cell "Textura"
            - cell "Descrição Marrom-jovem, menos densa que Onkweri adultos"
    - paragraph:
      - strong: "Paleta:"
      - text: marrom-jovem + lilás-frio nas marcas de eleição (testa e bordas dos olhos).
    - paragraph:
      - strong:
        - text: Nota sobre o toque de eleição de
        - button "Kemdi"
        - text: ":"
      - text: o evento ocorreu fronte a fronte, com as duas declarações. As marcas lilás-frias na testa e nas bordas dos olhos são o registro constitutivo.
      - emphasis:
        - text: Mecânica completa em
        - link "Parte 06, Regra 10":
          - /url: /biblia/parte-06
        - text: .
    - heading "Beku" [level=2]
    - paragraph:
      - strong: "Etimologia:"
      - text: Edo (Nigéria), aquele que separa.
    - paragraph:
      - strong: "Espécie:"
      - text: Onkweri.
      - button "Orime"
      - text: de
      - button "Orunjó"
      - text: . Antagonista.
    - paragraph:
      - strong: "Projeto que lidera:"
      - text: tentativa de forçar o teto do Akwu ao estado Oru permanente (
      - strong:
        - button "Mwanga-ji"
      - text: ). A mecânica, consequências ecológicas e contraste com a extração sustentável estão em
      - link "Parte 03, Ecossistema":
        - /url: /biblia/parte-03
      - text: .
      - button "Beku"
      - text: não é vilão por natureza; é a encarnação política de querer conter o custo do ciclo.
    - paragraph:
      - strong: "MORFOLOGIA DETALHADA:"
    - 'region "Tabela: Atributo, Descrição (5)"':
      - table:
        - rowgroup:
          - row "Atributo Descrição":
            - columnheader "Atributo"
            - columnheader "Descrição"
        - rowgroup:
          - row "Tamanho Descrição Grande, o mais velho do elenco ativo":
            - cell "Tamanho"
            - cell "Descrição Grande, o mais velho do elenco ativo"
          - row "Corpo Descrição Máxima densidade, décadas de liderança acumuladas":
            - cell "Corpo"
            - cell "Descrição Máxima densidade, décadas de liderança acumuladas"
          - row "Chifres Descrição Monumentais, largos, com peso visível, os maiores do elenco":
            - cell "Chifres"
            - cell "Descrição Monumentais, largos, com peso visível, os maiores do elenco"
          - row "Postura Descrição Fechada e arquitetônica, como estrutura projetada para não ceder":
            - cell "Postura"
            - cell "Descrição Fechada e arquitetônica, como estrutura projetada para não ceder"
          - row "Textura Descrição Carvão-denso, sem variação de cor":
            - cell "Textura"
            - cell "Descrição Carvão-denso, sem variação de cor"
    - paragraph:
      - strong: "Paleta:"
      - text: carvão-denso, sem luz, formas que parecem paredes, porque são, metaforicamente.
    - paragraph:
      - strong: "A ferida de design:"
      - text: Kemi (sua filha) entrou nas
      - button "Jobi-Koro"
      - text: durante o Asa
      - button "Temu"
      - text: sem mediação. A ressonância das ruínas sobrescreveu parte da memória constitutiva. Kemi voltou viva mas sem reconhecer o pai. Memória sobrescrita em Onkweri não volta. Beku cuidou dela por quinze ciclos. Ela nunca voltou.
    - paragraph:
      - strong: "Nota:"
      - text: Beku sabe que o ambiente respondeu com a lógica do que foi violado. Nunca chamou de punição. Chamou de crueldade de design.
    - heading "Temi" [level=2]
    - paragraph:
      - strong: "Etimologia:"
      - text: Yoruba, aquilo que é meu, dito como afirmação de existência.
    - paragraph:
      - strong: "Espécie:"
      - text: Onkweri. Nômade. Apoio.
    - paragraph:
      - strong: "MORFOLOGIA DETALHADA:"
    - 'region "Tabela: Atributo, Descrição (6)"':
      - table:
        - rowgroup:
          - row "Atributo Descrição":
            - columnheader "Atributo"
            - columnheader "Descrição"
        - rowgroup:
          - row "Corpo Descrição Onkweri com substância levemente mais dispersa, nomadismo distribui memória por muitos lugares":
            - cell "Corpo"
            - cell "Descrição Onkweri com substância levemente mais dispersa, nomadismo distribui memória por muitos lugares"
          - row "Textura Descrição Menos estratificação que Onkweri de cidade, memória mais distribuída, menos concentrada":
            - cell "Textura"
            - cell "Descrição Menos estratificação que Onkweri de cidade, memória mais distribuída, menos concentrada"
          - row "Chifres Descrição Menores e mais flexíveis que a média Onkweri, menos formais":
            - cell "Chifres"
            - cell "Descrição Menores e mais flexíveis que a média Onkweri, menos formais"
          - row "Postura Descrição Fluida para um Onkweri, movimento mais leve que o padrão":
            - cell "Postura"
            - cell "Descrição Fluida para um Onkweri, movimento mais leve que o padrão"
    - paragraph:
      - strong: "Paleta:"
      - text: marrom-terra mais claro, tons de campo aberto, menos estratificação concentrada, mais mistura de lugares.
    - heading "Orike" [level=2]
    - paragraph:
      - strong: "Etimologia:"
      - text: Yoruba Ori = destino + Igbo Kwe = que abre.
      - emphasis: O destino que abre caminho.
    - paragraph:
      - strong: "Espécie:"
      - text: Ariku. A mais antiga do Rimba Ngozi.
    - paragraph:
      - strong: Não é ilustrada como personagem, é ilustrada como lugar habitado.
    - paragraph:
      - strong: "MORFOLOGIA DETALHADA:"
    - 'region "Tabela: Atributo, Descrição (7)"':
      - table:
        - rowgroup:
          - row "Atributo Descrição":
            - columnheader "Atributo"
            - columnheader "Descrição"
        - rowgroup:
          - row "Tamanho Descrição A maior coluna do Rimba Ngozi, proporções que não correspondem a nenhuma medida disponível":
            - cell "Tamanho"
            - cell "Descrição A maior coluna do Rimba Ngozi, proporções que não correspondem a nenhuma medida disponível"
          - row "Tronco Descrição Carvão-denso, quase negro. Casca com camadas de séculos acumuladas, rachaduras profundas":
            - cell "Tronco"
            - cell "Descrição Carvão-denso, quase negro. Casca com camadas de séculos acumuladas, rachaduras profundas"
          - row "Interior Descrição Vermelho-sangue visível nos galhos mais velhos que racham com o peso dos ciclos":
            - cell "Interior"
            - cell "Descrição Vermelho-sangue visível nos galhos mais velhos que racham com o peso dos ciclos"
          - row "Raízes Descrição Emergem como estrutura arquitetônica, raízes superficiais com extensão de metros":
            - cell "Raízes"
            - cell "Descrição Emergem como estrutura arquitetônica, raízes superficiais com extensão de metros"
          - row "Galhos superiores Descrição Retorcidos, geométricos, densos, a cobertura de Orike cria seu próprio microclima":
            - cell "Galhos superiores"
            - cell "Descrição Retorcidos, geométricos, densos, a cobertura de Orike cria seu próprio microclima"
    - paragraph:
      - strong: "Paleta:"
      - text: carvão-negro, vermelho-escuro intenso nas rachaduras, verde-musgo denso nas raízes.
    - paragraph:
      - strong: "Para ilustrações:"
      - text: Orike é o fundo de cena, não o sujeito. A câmera olha para Orike a partir das criaturas que se aproximam. Ela nunca cabe inteira no frame, há sempre mais dela fora do quadro.
    - paragraph:
      - emphasis: "Características de design:"
    - list:
      - listitem:
        - strong: As rachaduras são mais profundas que em outras Ariku
        - text: ", o vermelho interno é mais visível e mais intenso."
      - listitem:
        - strong: As raízes superficiais
        - text: criam um labirinto no nível do chão, Temiku encosta a testa numa dessas raízes, não no tronco principal.
      - listitem:
        - strong: O Bomi Veh ao redor
        - text: é o mais rico da floresta, Ubomi-chi de Orike têm memória da Era I.
      - listitem:
        - strong:
          - text: O
          - button "Zoeji"
          - text: é mais denso aqui
        - text: ", vazamentos acontecem sem contato físico no raio de Orike."
    - heading "Kairo" [level=2]
    - paragraph:
      - strong: "Etimologia:"
      - text: nome registrado como ocorrência, não como composição de raízes Korú.
      - button "Kairo"
      - text: não foi nomeada pelo mundo. Não há radical Yoruba, Igbo, Swahili ou Bambara associado.
    - paragraph:
      - strong: "Espécie:"
      - text: humana. Biológica (carbono, água, respiração). Bípede.
    - paragraph:
      - strong: "Era de ocorrência:"
      - text: Era VI. Primeira instância documentada de ser humano em Korú.
    - paragraph:
      - strong: "Status:"
      - text: viva, localizável. Vagueia pelo Rimba Ngozi. Sem destinatário para a memória que deposita.
    - paragraph:
      - strong: "ORIGEM:"
    - paragraph: Kairo não emergiu do Bomi Veh nem foi gerada por acordo fundador. Atravessou o teto do Akwu pela fratura que marcou o fim da Era V e o início da Era VI (costura solta sobre o Rimba Ngozi, gerada pela reverberação cosmológica da restauração do Bomi Veh por Temiku). Matéria externa entrou sem declaração; o sistema não registrou frequência de entrada.
    - paragraph:
      - strong: "Implicações do modo de entrada:"
    - list:
      - listitem:
        - text: É a primeira criatura viva em Korú cuja origem está
        - strong: fora do Akwu
        - text: .
      - listitem: Tem origem de passagem, não de lugar (como Onkweri) nem de evento (como Temiku).
      - listitem: O acordo fundador não prevê entrada externa. Kairo existe como instância para a qual o mundo não tem protocolo.
    - paragraph:
      - emphasis:
        - text: Ver
        - link "Parte 08, Era VI":
          - /url: /biblia/parte-08
        - text: para o evento cosmológico da ruptura.
    - paragraph:
      - strong: "MORFOLOGIA DETALHADA:"
    - 'region "Tabela: Atributo, Descrição (8)"':
      - table:
        - rowgroup:
          - row "Atributo Descrição":
            - columnheader "Atributo"
            - columnheader "Descrição"
        - rowgroup:
          - row "Postura Descrição Bípede, ereta":
            - cell "Postura"
            - cell "Descrição Bípede, ereta"
          - row "Membros superiores Descrição Braços com mãos de cinco dedos. Palmas com linhas. Única criatura do elenco com palmas.":
            - cell "Membros superiores"
            - cell "Descrição Braços com mãos de cinco dedos. Palmas com linhas. Única criatura do elenco com palmas.":
              - text: Descrição Braços com mãos de cinco dedos. Palmas com linhas.
              - strong: Única criatura do elenco com palmas.
          - row "Pele Descrição Lisa, sem chifres, sem cascos, sem estratificação. Suscetível à luz Oru pleno sem mediação das Ariku (queimadura direta)":
            - cell "Pele"
            - cell "Descrição Lisa, sem chifres, sem cascos, sem estratificação. Suscetível à luz Oru pleno sem mediação das Ariku (queimadura direta)"
          - row "Fronte Descrição Sem chifres, sem marca de Isilo-Ori possível. Fronte lisa, não funcional para contato de transmissão":
            - cell "Fronte"
            - cell "Descrição Sem chifres, sem marca de Isilo-Ori possível. Fronte lisa, não funcional para contato de transmissão"
          - row "Locomoção Descrição Dois pés com pressão concentrada em superfície pequena, contato com o solo distinto do casco distribuído":
            - cell "Locomoção"
            - cell "Descrição Dois pés com pressão concentrada em superfície pequena, contato com o solo distinto do casco distribuído"
          - row "Luz própria Descrição Ausente. Sem Luz Limiar, sem fosforescência, sem herança de frequência":
            - cell "Luz própria"
            - cell "Descrição Ausente. Sem Luz Limiar, sem fosforescência, sem herança de frequência"
    - paragraph:
      - strong: "Paleta:"
      - text: "pele em tons que não correspondem a nenhuma paleta do Akwu. Referência de contraste: próxima ao bege-areia seca, sem a densidade de carvão dos Onkweri nem o branco-lilás translúcido dos Azuri."
    - paragraph:
      - strong: "PROPRIEDADE COSMOLÓGICA ÚNICA:"
    - paragraph:
      - text: Kairo é
      - strong: não-leitura pelo sistema.
      - text: O Akwu não tem protocolo para processar sua presença.
    - 'region "Tabela: Interação, Resposta do sistema"':
      - table:
        - rowgroup:
          - row "Interação Resposta do sistema":
            - columnheader "Interação"
            - columnheader "Resposta do sistema"
        - rowgroup:
          - row "Rastro no Bomi Veh ao pisar Resposta do sistema Lilás volta ao padrão habitual em minutos. Não deixa pegadas duradouras.":
            - cell "Rastro no Bomi Veh ao pisar"
            - cell "Resposta do sistema Lilás volta ao padrão habitual em minutos. Não deixa pegadas duradouras.":
              - text: Resposta do sistema Lilás volta ao padrão habitual em minutos.
              - strong: Não deixa pegadas duradouras.
          - 'row "Contato de palma com o solo Resposta do sistema Bomi Veh fica cinza neutro no formato exato da palma. Não é preto (Ubomi-chi não morreu) nem saturado sem rota (ciclo não travou). É não-categoria: solo que tentou ler e não conseguiu."':
            - cell "Contato de palma com o solo"
            - 'cell "Resposta do sistema Bomi Veh fica cinza neutro no formato exato da palma. Não é preto (Ubomi-chi não morreu) nem saturado sem rota (ciclo não travou). É não-categoria: solo que tentou ler e não conseguiu."':
              - text: Resposta do sistema Bomi Veh fica
              - strong: cinza neutro
              - text: no formato exato da palma. Não é preto (Ubomi-chi não morreu) nem saturado sem rota (ciclo não travou). É
              - strong: "não-categoria:"
              - text: solo que tentou ler e não conseguiu.
          - row "Emissão de Zoeji Resposta do sistema Nenhuma. O tempo espiral não a registra.":
            - cell "Emissão de Zoeji"
            - cell "Resposta do sistema Nenhuma. O tempo espiral não a registra."
          - row "Contato com Ariku pela testa Resposta do sistema Impossível. Fronte sem frequência compatível. Ariku não recebe.":
            - cell "Contato com Ariku pela testa"
            - cell "Resposta do sistema Impossível. Fronte sem frequência compatível. Ariku não recebe."
          - row "Contato com Azuri Resposta do sistema Não dissolve (Regra 08 inoperante). Sem substrato reconhecível, o mecanismo de dissolução não inicia.":
            - cell "Contato com Azuri"
            - cell "Resposta do sistema Não dissolve (Regra 08 inoperante). Sem substrato reconhecível, o mecanismo de dissolução não inicia."
          - row "Toque de eleição Resposta do sistema Impossível (Regra 10 inoperante). Sem frequência emissiva a ajustar.":
            - cell "Toque de eleição"
            - cell "Resposta do sistema Impossível (Regra 10 inoperante). Sem frequência emissiva a ajustar."
          - row "Comunicação possível Resposta do sistema Apenas via Fala-Fora com Azuri (voz atravessando o ar, sem transmissão pela testa).":
            - cell "Comunicação possível"
            - cell "Resposta do sistema Apenas via Fala-Fora com Azuri (voz atravessando o ar, sem transmissão pela testa).":
              - text: Resposta do sistema Apenas via
              - strong: Fala-Fora
              - text: com Azuri (voz atravessando o ar, sem transmissão pela testa).
          - row "Memória Resposta do sistema Esquece. Memória humana apaga com o tempo. Única criatura de Korú que perde registro por atrito temporal, não por dissolução nem sobrescrição.":
            - cell "Memória"
            - cell "Resposta do sistema Esquece. Memória humana apaga com o tempo. Única criatura de Korú que perde registro por atrito temporal, não por dissolução nem sobrescrição.":
              - text: Resposta do sistema
              - strong: Esquece.
              - text: Memória humana apaga com o tempo. Única criatura de Korú que perde registro por atrito temporal, não por dissolução nem sobrescrição.
          - row "Morte (quando ocorrer) Resposta do sistema Nada será processado nem registrado. Sem Bomi Veh que digira, sem Ariku que arquive, sem Azuri que traduza. Dissolução de sentido, não de matéria.":
            - cell "Morte (quando ocorrer)"
            - cell "Resposta do sistema Nada será processado nem registrado. Sem Bomi Veh que digira, sem Ariku que arquive, sem Azuri que traduza. Dissolução de sentido, não de matéria."
    - paragraph:
      - strong: "SUSTENTO:"
    - paragraph:
      - text: Kairo sobrevive de
      - button "Kanda"
      - text: cru (frutos e raízes que podem ser ingeridos sem preparo) encontrados no Rimba Ngozi. Não absorve frequência do Bomi Veh como os Onkweri; depende de matéria biológica convencional.
    - paragraph:
      - strong: "RELAÇÕES:"
    - list:
      - listitem:
        - strong: "Com Temiku:"
        - text: contraponto simétrico. Temiku = excesso de memória (dissolve por acúmulo de Luz Limiar sobre base Onkweri). Kairo = ausência de memória (passa sem marcar). As duas existem como evidência de que o acordo tem bordas.
      - listitem:
        - strong: "Com o Akwu:"
        - text: o sistema não a rejeita (não tem protocolo para rejeitar o que não lê) nem a sustenta no tempo longo. Permanência temporária por física, não por decisão.
      - listitem:
        - strong: "Com os Azuri:"
        - text: único canal de comunicação possível é Fala-Fora. Sem troca por testa, sem eleição.
    - paragraph:
      - strong: "FUNÇÃO NARRATIVA:"
    - paragraph: Kairo é o primeiro sinal da Era VI. Símbolo da chegada do que o mundo ainda não aprendeu a integrar. Onde Temiku prova que o acordo tem buracos processáveis, Kairo prova que há entradas que o acordo sequer tenta processar.
    - paragraph:
      - emphasis:
        - text: Para o caso do 6º estado do Bomi Veh (Saturado sem rota, categoria geral reconhecida após a restauração da Era V), ver
        - link "Parte 03":
          - /url: /biblia/parte-03
        - text: ". O cinza neutro sob a palma de Kairo é estado distinto: não-categoria, não instância de 4º/5º estado."
    - region "Fim desta parte.":
      - paragraph: Fim desta parte.
      - 'link "Próximo: Regras · Os 13 Acordos"':
        - /url: /biblia/parte-06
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