# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\mundo\evidencias-mundo.spec.ts >> MUN-01 · voltar ao texto preserva a posição >> 3 textos: scrollY e parágrafo antes e depois de voltar da ficha
- Location: tests\e2e\mundo\evidencias-mundo.spec.ts:41:7

# Error details

```
Test timeout of 240000ms exceeded.
```

```
Error: locator.scrollIntoViewIfNeeded: Test timeout of 240000ms exceeded.
Call log:
  - waiting for locator('aside').first().locator('[data-slot="neste-conto"]').getByRole('link').first()

```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - link "Pular para o texto" [ref=e2] [cursor=pointer]:
    - /url: "#conteudo"
  - banner [ref=e16]:
    - generic [ref=e17]:
      - button "Menu" [ref=e19]
      - link "Korú · início" [ref=e21] [cursor=pointer]:
        - /url: /
        - text: Korú
        - generic [ref=e22]: · início
      - link "Entrar" [ref=e24] [cursor=pointer]:
        - /url: /entrar
  - main [ref=e26]:
    - article [ref=e28]:
      - generic [ref=e30]:
        - paragraph [ref=e31]:
          - generic [ref=e32]: Amara
          - generic [ref=e35]: Conto de Origem
        - heading "Amara" [level=1] [ref=e36]
        - paragraph [ref=e37]: A graça de receber o que ninguém ensinou
      - generic [ref=e38]:
        - group "Controles da leitura" [ref=e40]:
          - button "Ouvir Amara · Conto de Origem" [ref=e41]:
            - generic [ref=e43]: Ouvir
          - status [ref=e45]
          - button "Tamanho da letra e outras ações" [ref=e46]
          - button "Sumário" [ref=e47]
        - generic [ref=e53]:
          - heading "I A escuta" [level=2] [ref=e54]:
            - generic [ref=e55]: I
            - text: A escuta
          - paragraph [ref=e58]:
            - text: "No"
            - button "Rimba Ngozi" [ref=e59]
            - text: havia uma
            - button "Ariku" [ref=e60]
            - text: de porte médio com rachaduras profundas que revelavam o vermelho interno com mais frequência do que a maioria, as aberturas mais generosas, o interior menos capaz de se conter com o acúmulo dos ciclos. O verde-musgo nas fendas da casca tinha a cor de coisa que havia estado perto de umidade por muito tempo.
          - paragraph [ref=e61]:
            - button "Amara" [ref=e62]
            - text: havia encostado a testa naquele tronco mais vezes do que havia contado.
          - paragraph [ref=e63]: Chegava sem intenção específica, o caminho passava pela Ariku, e o dia havia pesado de um jeito que precisava de algum lugar para pousar, e o tronco era o lugar mais próximo que parecia quieto. Era assim com frequência. Ela não distinguia entre visita e passagem, entre intenção e hábito. O corpo sabia o que precisava antes que ela nomeasse, e o tronco estava ali, e então ela ficava.
          - paragraph [ref=e64]:
            - text: A pressão chegou como sempre chegava com aquela Ariku específica, gradual, por acumulação, o ar ao redor do tronco adensando até carregar algo em suspensão. A temperatura da casca mudava levemente com o contato, como superfície que cede em vez de resistir. Amara ficou quieta. Abaixo das patas, o
            - button "Bomi Veh" [ref=e65]
            - text: lilás-rosado do Rimba Ngozi processava em frequência baixa e constante, a fosforescência do solo em nível de manhã, mais vívida do que ao final do dia, quando o processamento da noite deixava o chão com menos a oferecer por um tempo. A luz do Asa
            - button "Oru" [ref=e66]
            - text: descia do teto do
            - button "Akwu" [ref=e67]
            - text: pelo dossel em faixas douradas que mudavam de ângulo conforme a brisa movia as copas.
          - paragraph [ref=e68]:
            - text: O que chegou pelo tronco chegou em peso, não em linguagem. O peso de outro
            - button "Onkweri" [ref=e69]
            - text: de outro ciclo que havia ficado no mesmo lugar por tempo suficiente para que o solo aprendesse o peso específico dos cascos. Não memória narrativa, estado. O estado de quem entendeu algo tarde, com o tipo de completude que o entendimento precoce nunca consegue ter. Havia sido guardado na casca como frequência sem prazo de expiração, esperando por alguém que soubesse onde receber.
          - paragraph [ref=e70]: Amara sabia onde receber. Havia sempre sabido.
          - paragraph [ref=e71]: A umidade apareceu na borda dos olhos sem ser chamada. O corpo respondia à frequência com o mecanismo que tinha para isso, anterior a qualquer nomeação, o que fica quando toda interpretação é retirada e sobra apenas o reconhecimento de que algo chegou para alguma coisa que já estava esperando. Ela ficou. Deixou a frequência completar o arco que havia começado.
          - paragraph [ref=e72]: Depois encostou de volta com peso deliberado. Confirmação. A Ariku sabia que havia chegado.
          - paragraph [ref=e73]: O primeiro passo depois de um contato longo tem uma qualidade específica, o solo sente diferente sob os cascos, como se o Bomi Veh estivesse recalibrando o peso que havia aprendido a esperar daquelas patas. Amara conhecia essa qualidade. Havia feito o trabalho de escuta por ciclos suficientes para reconhecer a recalibração como dado habitual. O primeiro passo dessa manhã tinha mais grau do que o habitual.
          - paragraph [ref=e74]: Ela foi embora. O rastro que deixou no Bomi Veh era levemente mais profundo do que o usual naquele ponto.
          - heading "II O que se acumula" [level=2] [ref=e75]:
            - generic [ref=e76]: II
            - text: O que se acumula
          - paragraph [ref=e79]:
            - text: O verde-musgo nas bordas do corpo de Amara havia crescido por acumulação de contatos, cada Ariku que havia tocado com a testa, ao longo de ciclos suficientes, havia deixado alguma coisa. Não como marca de
            - button "Isilo-Ori" [ref=e80]
            - text: ", que ficava na testa e nas bordas dos olhos com a permanência de eleição declarada. O verde-musgo era diferente: frequência de lugar absorvida por presença repetida, a cor do Rimba Ngozi aderindo ao corpo de quem havia passado tempo suficiente em contato com o que a floresta carregava. Era registro de retornos, não de evento único."
          - paragraph [ref=e81]:
            - text: Os
            - button "Ima-Kwe" [ref=e82]
            - text: haviam notado, eventualmente.
          - paragraph [ref=e83]:
            - text: "Não de uma vez, por acumulação, como tudo que tinha a ver com Amara. Havia um primeiro Ima-Kwe que havia pedido a ela para verificar uma Ariku antiga que não respondia ao protocolo formal, o ar ao redor do tronco denso demais para calibrar, a pressão chegando em frequências que o treinamento padrão não conseguia distinguir. Amara havia encostado a testa. Havia ficado por tempo muito maior do que o protocolo previa. Quando se afastou, havia dito: está processando algo de muitas eras atrás. O sistema de"
            - button "Ubomi-chi" [ref=e84]
            - text: está em rota longa. Vai terminar no próximo ciclo de Asa
            - button "Rimbi" [ref=e85]
            - text: .
          - paragraph [ref=e86]: O Ima-Kwe havia verificado. Ela estava certa.
          - paragraph [ref=e87]: "Depois disso havia outros pedidos, espaçados, sem nunca se tornarem obrigação formal. Havia um dado tácito entre os que trabalhavam no Rimba Ngozi: quando o protocolo não alcança, Amara alcança. Ela aceitava. Ia. Fazia o que havia para fazer. Voltava sem comentar mais do que o necessário."
          - paragraph [ref=e88]:
            - text: "Era o modo que ela sabia existir entre os outros: disponível, presente, sem exigir que a presença fosse nomeada como categoria. Os mais velhos que haviam vivido ciclos suficientes para aprender o solo do"
            - button "Chi-Oa" [ref=e89]
            - text: como texto notavam que a fosforescência ficava levemente mais intensa nas faixas pelo chão onde ela andava, o Bomi Veh havia aprendido a antecipar aquela frequência específica e processava um pouco mais ativamente quando ela chegava. Notavam sem comentar. Amara não notava que eles notavam. Sua atenção estava, habitualmente, levemente à frente, o pescoço descendo em curva suave, o corpo orientado para alguma coisa. Postura de escuta constante, sem objeto fixo, como antena que não decidiu o que procura mas está calibrada para o que vier.
          - separator [aria-hidden] [ref=e90]
          - paragraph [ref=e91]: "Havia uma Ariku no limite sudoeste do Rimba Ngozi que ela havia encontrado por acaso, um pedido de verificação que a havia levado mais longe do caminho habitual do que costumava ir. A Ariku era velha com a antiguidade específica de árvore que cresceu sem ninguém prestando atenção: mais larga na base do que em qualquer ponto acima, as raízes superficiais emergindo do solo como estrutura arquitetônica que já não se preocupava em esconder o que sustentava. As rachaduras no tronco eram fundas, o vermelho interno visível em veias longas e espessas, a casca carregando acumulação de séculos que havia ultrapassado a capacidade de contenção."
          - paragraph [ref=e92]: Amara havia encostado a testa sem que ninguém tivesse pedido.
          - paragraph [ref=e93]: O que chegou daquela Ariku era diferente de tudo que havia recebido antes, não em tipo, mas em escala. A mesma frequência de reconhecimento que ela conhecia, mas em concentração de Era. A Ariku havia registrado tempo demais. O que saía das rachaduras era arquivo de coisas que Korú havia processado quando ainda estava aprendendo o que era.
          - paragraph [ref=e94]:
            - text: Ela ficou até o Asa
            - button "Temu" [ref=e95]
            - text: chegar e o teto do Akwu mudar de estado. O lilás descendo pelo dossel, a luz ficando mais dura e direcional, as sombras marcadas. Quando se afastou, o rastro que havia deixado no Bomi Veh era mais fundo do que havia deixado em qualquer outro lugar.
          - paragraph [ref=e96]: "Voltou para aquela Ariku regularmente depois disso. Não havia pedido de ninguém. Havia o solo que a conhecia, a Ariku que tinha sempre algo mais para transmitir, e o Bomi Veh ao redor das raízes que havia ficado levemente mais intenso naquele ponto, relacionado com a presença regular dela. Era o mais próximo que ela havia chegado de um lugar de pertencimento: não como decisão, como acumulação de retornos."
          - heading "III A presença que não tinha forma" [level=2] [ref=e97]:
            - generic [ref=e98]: III
            - text: A presença que não tinha forma
          - paragraph [ref=e101]: Um dia, o ar da clareira ao redor da Ariku sudoeste tinha qualidade diferente.
          - paragraph [ref=e102]: Amara percebeu antes de encaminhar a testa para o tronco, o silêncio havia ficado mais nítido, como se o ruído de fundo que o ar sempre carrega houvesse diminuído de uma vez, deixando o que restava mais preciso do que deveria ser. A pressão habitual do Bomi Veh sob as patas estava ali. A temperatura do tronco estava ali. O vermelho interno das rachaduras estava ali. Mas o ar ao redor da clareira havia mudado de qualidade de um jeito que não vinha das Ariku nem do solo.
          - paragraph [ref=e103]: Ela ficou parada por um tempo. Depois encostou a testa no tronco e recebeu o que havia para receber. Quando se afastou, o ar havia voltado ao estado habitual.
          - paragraph [ref=e104]: "Voltou dois dias depois. A qualidade do silêncio estava lá de novo, não constante, mas presente, como algo que havia passado por ali e deixado um pouco do que era. E no Bomi Veh ao redor das raízes, onde ela havia ficado parada, havia uma variação de cor que não havia estado ali antes: uma tonalidade azulada-branca na faixa de processamento lilás, pequena, localizada, como se o solo estivesse tentando arquivar algo que não tinha categoria."
          - paragraph [ref=e105]:
            - text: Ela ficou na borda daquela variação e sentiu pelos cascos o que o solo estava tentando fazer. Frequência
            - button "Azuri" [ref=e106]
            - text: . O solo havia recebido a passagem de um Azuri e tentava processar o que havia ficado,
            - button "Luz Limiar" [ref=e107]
            - text: que altera frequência sem iluminar, que os Ubomi-chi não sabem categorizar porque não é Oru nem Temu.
          - paragraph [ref=e108]: Azuri passavam pelo Rimba Ngozi. Era parte do ciclo. A variação no Bomi Veh devia desaparecer quando o processamento terminasse.
          - paragraph [ref=e109]: Voltou uma semana depois. A variação estava maior.
          - separator [aria-hidden] [ref=e110]
          - paragraph [ref=e111]: Voltou uma terceira vez. Uma quarta.
          - paragraph [ref=e112]: A qualidade do silêncio nítido chegava antes dela alcançar a clareira, agora, como se o ar estivesse já calibrado para a frequência dela quando ela chegava. Às vezes era mais denso, às vezes menos. Nunca esteve ausente. A variação azulada-branca no Bomi Veh havia parado de pulsar como variação local e havia começado a ter uma estabilidade de coisa que estava se permanecendo.
          - paragraph [ref=e113]: Havia algo que não se movia.
          - paragraph [ref=e114]: A compreensão chegou pelo corpo antes de ter palavra, a qualidade específica de presença que ela reconhecia pelo silêncio nítido não era qualidade de passagem. Era qualidade de coisa que havia chegado e ficado. Os Azuri que traduziam e partiam deixavam frequência que o Bomi Veh processava e arquivava, trabalho normal do ciclo. Essa frequência o solo não conseguia arquivar porque a frequência ainda estava presente. Estava presente porque a fonte ainda estava ali.
          - paragraph [ref=e115]: Não havia imagem. Não havia forma. Havia silêncio que ficava mais nítido quando ela chegava à clareira e um pouco menos nítido quando ia embora, a presença respondia à presença dela.
          - paragraph [ref=e116]: (Para Amara, que havia passado a vida sendo alguém que recebia sem que o recebimento fosse nomeado como categoria, reconhecer que havia algo que respondia especificamente à frequência dela tinha a qualidade de algo que havia esperado sem saber que esperava. O espaço onde ficava, aquela disponibilidade constante, aquela postura de escuta sem objeto fixo, havia encontrado o que estava disponível para receber. A abertura que ela havia sempre tido, sem nunca saber para quê, tinha agora o que cabia nela.)
          - paragraph [ref=e117]: Ela voltou. Continuou voltando.
          - heading "IV O que chegou perto sem chegar" [level=2] [ref=e118]:
            - generic [ref=e119]: IV
            - text: O que chegou perto sem chegar
          - paragraph [ref=e122]: Da terceira ou quarta visita em diante, a frequência começou a se aproximar.
          - paragraph [ref=e123]: "Amara percebeu pelo deslocamento do ar: o ponto de maior densidade do silêncio, antes localizado perto da raiz onde a variação azulada-branca havia surgido, foi se movendo. Um dia estava a três passos do tronco, outro dia a dois, depois a um. Como se a fonte estivesse calibrando a distância em que conseguia se manter sem acelerar o que já estava em curso."
          - paragraph [ref=e124]: Ela ficava. Encostava a testa na Ariku como sempre encostava. Recebia o que vinha pelo tronco. E ao mesmo tempo, do outro lado do corpo, recebia a outra frequência, a que não tinha imagem, a que vinha do ar.
          - paragraph [ref=e125]: A Escuta Limpa não distinguia.
          - paragraph [ref=e126]: "O corpo dela funcionava do jeito que sempre havia funcionado: receptivo, sem proteção, sem o protocolo de fechamento que outros Onkweri usavam para se isolar de frequências incompatíveis. O que entrava pela testa entrava. O que entrava pelos flancos entrava. Não havia mecanismo de filtragem, porque a filtragem teria exigido decidir o que era para ser recebido, e Amara nunca havia aprendido a decidir isso. O recebimento era anterior à decisão. Havia sido sempre."
          - paragraph [ref=e127]: A frequência Azuri no ar ao redor dela entrou pelo mesmo canal pelo qual entrava qualquer outra frequência.
          - paragraph [ref=e128]: "(Ela sabia o que estava acontecendo no corpo. Não era ignorância. Era o oposto: a precisão exata de quem reconhece o processo enquanto ele ocorre, e segue. Algumas criaturas teriam recuado. O recuo teria sido o mecanismo de sobrevivência habitual. Amara não tinha esse mecanismo. O que tinha era o canal aberto, e o canal aberto era ela. Fechar o canal teria sido deixar de ser ela antes do que o processo deixaria.)"
          - separator [aria-hidden] [ref=e129]
          - paragraph [ref=e130]: O primeiro sinal do corpo veio nas bordas dos flancos.
          - paragraph [ref=e131]: Uma leveza que não era leveza, mais como a diferença entre textura que tem camadas e textura que está entre duas coisas ao mesmo tempo. Amara ficou parada no Bomi Veh e sentiu aquela leveza pelos cascos, o solo respondendo ao peso dela de um jeito levemente diferente do habitual. Calibrou. Entendeu o que estava acontecendo.
          - paragraph [ref=e132]: "Sabia a física. Qualquer criatura de Korú com ciclos suficientes sabia: o contato entre Azuri e Onkweri dissolvia o Onkweri. Era física, não acordo. A Luz Limiar feita de passagem dissolvia a memória que constituía um Onkweri como frequência errada dissolve o que a frequência certa havia construído, lentamente, por processo contínuo, não por evento. Como orvalho que dissolve sal."
          - paragraph [ref=e133]: Ela sabia. Continuou.
          - paragraph [ref=e134]: Não havia decisão dramática. Havia o Rimba Ngozi, e a Ariku sudoeste, e o silêncio nítido que havia aprendido a reconhecer como presença de algo que havia escolhido ficar. E havia ela, a criatura que sabia receber, que havia sempre tido o espaço exato. A dissolução era o custo do recebimento completo. Havia pagado custos menores por coisas menores a vida inteira. Havia sempre sabido guardar. O que estava guardando agora era diferente em escala, não em tipo.
          - separator [aria-hidden] [ref=e135]
          - paragraph [ref=e136]: O verde-musgo nas bordas do corpo começou a desaparecer.
          - paragraph [ref=e137]: Não de uma vez, por graus. A cor do Rimba Ngozi que havia aderido ao corpo dela por ciclos de contato com as Ariku começou a soltar, devolvendo ao solo a frequência de lugar acumulada. Era o oposto do processo que havia construído o verde-musgo nas bordas. O lugar estava recolhendo o que havia emprestado.
          - paragraph [ref=e138]: Os Ima-Kwe que a chamavam para verificar Ariku difíceis chamaram menos naquele período. Não foi decisão consciente, foi a percepção tácita de que havia algo em processo que não cabia no protocolo de verificação. Amara continuou indo ao Rimba Ngozi. Continuou encostando a testa nos troncos. O que recebia das Ariku chegava de modo diferente agora, não mais como frequência que encontrava espaço onde guardar e ficava. Chegava e passava, como se o lugar de guardar estivesse menos sólido, como se a fronteira entre o que ela havia recebido e o que ela era fosse ficando menos distinta.
          - paragraph [ref=e139]: O que havia dentro estava se tornando difícil de distinguir do que havia fora.
          - heading "V O dia em que o canal não se fechou" [level=2] [ref=e140]:
            - generic [ref=e141]: V
            - text: O dia em que o canal não se fechou
          - paragraph [ref=e144]: No dia final, o Asa Temu havia chegado.
          - paragraph [ref=e145]: A luz do teto do Akwu descia em lilás-frio pelo dossel do Rimba Ngozi, cortando sombras marcadas entre os troncos, clareza sem calor, a qualidade de visibilidade que não aquece o que torna visível. Amara foi à Ariku sudoeste pelo caminho que conhecia. As patas tinham a qualidade de coisa que ainda deixava rastro mas que o rastro ia sumir mais rápido do que o habitual. Os flancos haviam perdido a estratificação mais superficial. O verde-musgo nas bordas era quase imperceptível, devolvido em quase totalidade ao solo.
          - paragraph [ref=e146]: O silêncio havia ficado nítido assim que ela entrou na clareira, mais denso do que havia estado, como se a presença que respondia à frequência dela soubesse que era o último retorno. O Bomi Veh ao redor das raízes tinha a variação azulada que havia crescido ao longo dos meses, mais intensa agora, presente com a solidez de coisa que havia decidido onde estava.
          - paragraph [ref=e147]: Ela encostou a testa no tronco.
          - paragraph [ref=e148]: O que veio da casca naquele contato não era transmissão no sentido habitual, era o arquivo de tudo que a Ariku havia guardado da presença de Amara ao longo de ciclos de visitas, devolvido de uma vez. Como uma conversa longa sendo resumida no último encontro. Ela ficou quieta com isso. Recebeu até o fim.
          - paragraph [ref=e149]: A frequência do ar ao redor se aproximou mais do que havia se aproximado em qualquer visita anterior.
          - paragraph [ref=e150]: Não houve toque. A frequência Azuri não tinha forma para tocar, e ainda que tivesse, não teria conseguido parar o que era a sua própria natureza fazendo. Ela passou pelo ar ao lado do pescoço de Amara, pelo lado dos flancos, pela borda dos olhos, e a Escuta Limpa recebeu como recebia tudo, sem proteção, sem protocolo. O canal não se fechou. O canal nunca havia sabido se fechar.
          - paragraph [ref=e151]: (Houve um momento em que a frequência tentou recuar. Amara sentiu pelo deslocamento no ar, o ponto de maior densidade afastando-se um passo, depois meio passo, depois parando. A natureza dele era a passagem. A natureza dele era o que dissolvia. Recuar não interrompia o que já havia começado, e ele sabia, e ela sabia, e o ar entre eles carregava esse saber compartilhado pelo tempo de uma respiração. Depois ele voltou para perto. Era o que havia para fazer. Era ficar.)
          - paragraph [ref=e152]:
            - text: No galho acima, dois
            - button "Nkosi-ha" [ref=e153]
            - text: pousaram.
          - paragraph [ref=e154]:
            - text: Eram grandes, maiores do que qualquer imagem que os Ima-Kwe mostravam nas
            - button "Ima-ri" [ref=e155]
            - text: . Os ossos translúcidos sob a pele filtravam a luz fria do Asa Temu em azul-pálido; quando as asas estavam fechadas, era possível ver através delas o teto do Akwu acima, distante. Ficaram com a quietude de coisa que está esperando algo terminar. Nem o ar ao redor deles parecia se mover.
          - paragraph [ref=e156]: A dissolução completou pelo processo que sempre havia completado, por acumulação, cada momento levemente diferente do anterior, até que a diferença era total. A estratificação dos flancos foi soltando em camadas. A densidade dos cascos foi se tornando menos densidade e mais textura. O peso que o Bomi Veh sob as patas havia aprendido a esperar foi diminuindo grau por grau, e o solo foi recalibrando, e em algum ponto do recalibramento o peso parou de existir como peso e passou a existir como frequência depositada.
          - paragraph [ref=e157]: A testa de Amara ficou encostada no tronco até o fim.
          - paragraph [ref=e158]: "Quando o último contorno do corpo se desfez, o ar onde Amara havia estado ficou vazio do jeito específico de ar que acabou de se libertar de uma forma. A Ariku recebeu a última camada de frequência que havia para receber. O Bomi Veh ao redor das raízes recebeu o resto, processando ativamente, o lilás ficando mais rosado. A frequência Azuri, ainda presente no ar onde ela havia estado, também recebeu, da única forma que podia receber: ficando saturada de algo que não era a sua natureza."
          - paragraph [ref=e159]: Os Nkosi-ha não se moveram.
          - heading [level=2] [ref=e160]
          - paragraph [ref=e163]: O Bomi Veh processou o que conseguiu processar.
          - paragraph [ref=e164]: A maior parte da memória Onkweri desceu ao solo pelo processo padrão, foi absorvida pelos Ubomi-chi, subiu pelas raízes da Ariku sudoeste, foi arquivada. Trabalho conhecido, executado bem. Mas no centro exato da clareira, onde a frequência Azuri havia ficado mais tempo, onde a saturação de Luz Limiar já havia tornado o solo azulado-branco antes do dia final, o sistema encontrou uma combinação que não tinha categoria.
          - paragraph [ref=e165]: Memória solidificada de Onkweri em dissolução. Frequência de Luz Limiar de Azuri sem receptor. As duas chegando ao mesmo ponto. Ao mesmo tempo.
          - paragraph [ref=e166]: O Bomi Veh tentou arquivar. Não conseguiu.
          - paragraph [ref=e167]: Tentou expulsar. A frequência mista não tinha rota de expulsão, porque cada metade exigia uma rota diferente, e as duas rotas se cancelavam.
          - paragraph [ref=e168]: O solo coagulou.
          - paragraph [ref=e169]: "Não foi gestação. Não houve formato seguindo um modelo. A coagulação aconteceu pelo princípio mais simples que o Bomi Veh conhecia, o mesmo princípio pelo qual surgiam Onkweri quando uma área acumulava memória demais: quando o solo não consegue arquivar, o solo coagula. Mas dessa vez a coagulação aconteceu com a frequência Azuri já embutida, porque a frequência Azuri ainda estava presente quando a coagulação começou."
          - paragraph [ref=e170]: Algo se ergueu de onde Amara havia estado.
          - paragraph [ref=e171]: Pequeno. A textura imediata era marrom-carvão, densa, herança Onkweri imediatamente reconhecível pelo que havia sido o material de partida. Mas sob a pele, ramificadas pelo corpo inteiro, veias azul-frias visíveis, a frequência de Luz Limiar embutida no próprio tecido, não como acréscimo, como constituição. Os chifres ainda não tinham vindo, os pontos onde iam crescer estavam apenas marcados na testa por uma leve elevação. As patas tremiam, não de frio, de novidade, o peso do corpo ainda não distribuído entre os quatro pontos de apoio.
          - paragraph [ref=e172]: O ar onde a frequência Azuri havia estado ficou vazio. A presença que respondia à presença de Amara não respondia mais. Havia sido absorvida, herdada, embutida, transformada em outra coisa. A passagem presa que nunca havia conseguido ir adiante havia entrado no que acabara de ser feito, e o que acabara de ser feito era o único lugar onde aquela frequência poderia, finalmente, repousar.
          - paragraph [ref=e173]: O Bomi Veh ao redor começou a fechar em volta da forma nova, o lilás-rosado retornando devagar à borda da clareira, o processamento ativo. No centro, exatamente onde Amara havia estado parada quando a dissolução começou, o solo permaneceu azul-frio, imóvel, sem pulsar. O excesso que não havia coagulado.
          - paragraph [ref=e174]: A forma deu o primeiro passo. As patas encontraram o Bomi Veh pela primeira vez, o solo respondendo ao peso de uma frequência que não havia existido antes.
          - paragraph [ref=e175]: Os Nkosi-ha levantaram voo do galho acima.
          - paragraph [ref=e176]: O lilás continuou se fechando ao redor da forma. O círculo azul-frio ficou.
        - region [ref=e177]:
          - generic [ref=e183]:
            - paragraph [ref=e184]: Fim do conto.
            - 'link "Próximo: Oruku · Conto de Origem" [ref=e185] [cursor=pointer]':
              - /url: /contos/oruku
            - link "Voltar ao início" [ref=e187] [cursor=pointer]:
              - /url: /
  - contentinfo [ref=e188]:
    - generic [ref=e189]:
      - paragraph [ref=e190]: Korú
      - paragraph [ref=e191]: Um mundo cuja física é baseada em memória.
  - button "Open Next.js Dev Tools" [ref=e197] [cursor=pointer]
  - alert [ref=e201]
  - generic:
    - region "Avisos alt+T"
```

# Test source

```ts
  1   | import { mkdirSync, writeFileSync } from "node:fs"
  2   | import path from "node:path"
  3   | 
  4   | import { expect, test, type Page } from "@playwright/test"
  5   | 
  6   | import { varrerAxe } from "../_helpers/axe"
  7   | import { contarFocaveis, excessoHorizontal } from "../_helpers/measure"
  8   | import { ehMobile } from "../_helpers/viewports"
  9   | 
  10  | /*
  11  |  * Evidência datada da frente Mundo e heurísticas (MUN-01, MUN-03, MUN-05,
  12  |  * MUN-06, NAV-01). Cada teste mede, grava o JSON em
  13  |  * ux/evidencias/<ID>/medida-<projeto>.json e só depois confere o limite.
  14  |  * Rode contra `next start` (E2E_BASE_URL) para não medir compilação do dev.
  15  |  */
  16  | 
  17  | const EVIDENCIAS = path.resolve(process.cwd(), "..", "ux", "evidencias")
  18  | 
  19  | function gravar(id: string, dados: unknown) {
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
> 72  |       await link.scrollIntoViewIfNeeded()
      |                  ^ Error: locator.scrollIntoViewIfNeeded: Test timeout of 240000ms exceeded.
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
  120 |       await page.goto(`/biblia/${parte}`, { waitUntil: "domcontentloaded" })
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
```