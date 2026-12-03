# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\orcamento\primeira-dobra.spec.ts >> chat: fora da primeira carga e o primeiro toque abre o painel
- Location: tests\e2e\orcamento\primeira-dobra.spec.ts:93:5

# Error details

```
Error: expect(locator).toHaveAttribute(expected) failed

Locator: locator('[data-slot="abrir-chat"]:visible').first()
Expected: "dialog"
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toHaveAttribute" locator('[data-slot="abrir-chat"]:visible').first() with timeout 10000ms
  - waiting for locator('[data-slot="abrir-chat"]:visible').first()
    - waiting for "http://localhost:3200/livro/01" navigation to finish...
    - navigated to "http://localhost:3200/livro/01"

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
    - paragraph:
      - link "Comece pelo Mundo":
        - /url: /mundo
      - text: Leia as regras antes das obras.
    - paragraph: Temiku Capítulo I
    - heading "O que ela é" [level=1]
    - paragraph: O círculo não tem nome. Nunca precisou.
    - paragraph:
      - text: Está lá desde que
      - button "Temiku"
      - text: tem memória de olhar para baixo, um ponto no solo do
      - button "Rimba Ngozi"
      - text: onde o
      - button "Bomi Veh"
      - text: não é lilás. Nunca foi. Enquanto o chão ao redor pulsa em frequências cor-de-ameixa, suaves, vivas, processando memórias que ninguém mais lembra de ter deixado, aquele círculo emite outra coisa. Azul-fria. Esbranquiçada. Estranha entre os lilases que cobrem tudo o mais na floresta da bênção.
    - paragraph: Todo mundo sabe o que é. Ela sabe. Não foi preciso ensinar.
    - paragraph: É o lugar onde sua mãe se dissolveu. É a única prova física de que seu pai existiu.
    - paragraph:
      - text: Ela olha para o círculo toda vez que passa perto. Não é hábito, é verificação. A frequência ainda está lá, ainda não foi arquivada pelas
      - button "Ariku"
      - text: ao redor, ainda não foi processada pelo solo em algo que o mundo possa nomear. O Bomi Veh permanece azul porque não sabe o que fazer com o que recebeu. O solo de Korú digere memória com precisão de gerações. Naquele ponto, parou. Ficou esperando uma categoria que não existe.
    - paragraph: Temiku entende isso melhor do que gostaria.
    - paragraph:
      - strong:
        - button "Amara"
    - paragraph:
      - button "Onkweri"
      - text: nasciam do solo por acumulação, a memória que saturava um ponto até ter intenção de forma. Amara surgiu assim, de uma clareira do Rimba Ngozi onde as raízes das Ariku mais antigas convergiam. Os
      - button "Ima-Kwe"
      - text: "que testemunharam o processo disseram que ela demorou mais do que o comum: sete ciclos entre a coagulação e o primeiro passo. Quando finalmente emergiu, seu corpo tinha a textura característica de Onkweri nascido próximo a raízes velhas, marrom-terra rico, com manchas de verde-musgo nas bordas, como se a floresta tivesse co-assinado."
    - paragraph: O que a distinguia não era a aparência. Era a escuta.
    - paragraph:
      - text: A maioria dos
      - button "Chi-Oa"
      - text: aprende a sentir as Ariku com tempo e treino. Os Ima-Kwe mais experientes podem encostar a testa num tronco e ficar em silêncio por minutos, depois recitar fragmentos do que a árvore carregava, não como palavras, mas como pressão, como temperatura, como a sensação de peso que acompanha memória muito antiga. É uma habilidade adquirida. Leva anos.
    - paragraph: Amara fazia isso sem treino. Desde antes de saber que era incomum.
    - paragraph: "Ela encostava a testa na casca escura de qualquer Ariku, até as jovens, cujas raízes ainda cresciam e cujos arquivos eram escassos, e permanecia. Não era imobilidade por esforço. Era receptividade completa: o corpo dela parava de resistir a qualquer coisa que a árvore quisesse transmitir. Quando tirava a testa do tronco, seus olhos ficavam úmidos de algo que não era tristeza. Era reconhecimento. Como acordar sabendo o nome de alguém que você nunca conheceu."
    - paragraph: Os Ima-Kwe da floresta chamavam isso de Escuta Limpa. Não tinham palavra melhor. O que Amara fazia não se encaixava em nenhuma das categorias de habilidade que o Chi-Oa registrava, era anterior às categorias, talvez. Mais próxima do instinto das Ariku do que de qualquer habilidade Chi-Oa.
    - paragraph: "(Ela nunca soube que era rara. Tratava a escuta como qualquer criatura trata respiração: como algo que sempre havia acontecido e sempre aconteceria.)"
    - paragraph: As marcas de verde-musgo no corpo dela cresciam com os anos. Resultado de contato frequente com troncos de Ariku, a frequência da casca imprimia nas bordas do corpo dela, lenta, como tintura que não sai. As Ima-Kwe mais velhas observavam e anotavam. Amara não notava. Estava sempre olhando para a próxima árvore.
    - paragraph:
      - strong:
        - text: O problema de
        - button "Oruku"
    - paragraph:
      - text: Os
      - button "Azuri"
      - text: existem para traduzir.
    - paragraph: Ficam no limiar entre os vivos e os ancestrais e passam informação, de um lado para o outro, sem direção preferida, sem escolha própria. São passagem. A passagem não escolhe aonde vai; ela é o trajeto.
    - paragraph: Oruku entendia isso. Durante ciclos, cumpriu a função com a imparcialidade que o acordo fundador de Korú exigia. Chegava onde havia memória sem destinatário. Traduzia. Seguia. O Bomi Veh de qualquer lugar onde estivesse ficava com veias azul-frias por dias depois, rastro de presença Azuri, que o solo reconhece e processa como transição. Normal. Esperado.
    - paragraph: O que não era esperado era o que ele fez na primeira vez que viu Amara encostar a testa numa Ariku.
    - paragraph: (Não foi o que ela estava fazendo. Foi como ela ficou. O corpo dela não tinha a postura de esforço que a maioria dos Chi-Oa assume durante o contato com árvores, a tensão nos flancos, a respiração contida, a concentração visível. O corpo de Amara simplesmente... permitia. Ele nunca havia visto um Onkweri permitir algo de forma tão completa.)
    - paragraph: Ele ficou olhando por mais tempo do que precisava. Depois foi embora.
    - paragraph: Voltou no ciclo seguinte.
    - paragraph:
      - text: Os Azuri não retornam a lugares específicos. A função os leva onde a necessidade de tradução é maior, e os Chi-Oa de
      - button "Orunjó"
      - text: são vivos, com seus processos de memória funcionando dentro do ciclo normal. Não havia razão funcional para Oruku estar ali.
    - paragraph: Foi de qualquer jeito.
    - paragraph: Na quarta vez, Amara levantou a testa do tronco e olhou para ele. Sem surpresa. Como se soubesse há algum tempo que ele estava ali, e tivesse esperado que ele percebesse por conta própria.
    - paragraph: "\"Você não está aqui por função\", ela disse."
    - paragraph: "\"Não\", ele disse."
    - paragraph: Foi o suficiente.
    - paragraph:
      - text: "A física do contato entre Azuri e Onkweri não é lei. É consequência de naturezas incompatíveis: a"
      - button "Luz Limiar"
      - text: que constitui os Azuri dissolve a memória solidificada que constitui os Onkweri. Não com violência, com persistência. Como orvalho que dissolve sal. Devagar, sem intenção de destruir, mas irreversível.
    - paragraph: Amara sabia.
    - paragraph: (A Escuta Limpa não distinguia entre frequências de Ariku e frequências de qualquer outra coisa que se aproximasse com suficiente presença. Ela sentiu o que Oruku era na primeira vez que ele ficou observando, a qualidade específica de luz que dissolve memória, o limiar que ele carregava no corpo como natureza. Soube então. Não mudou nada.)
    - paragraph: Cada dia perto de Oruku era um dia a menos de substância. A memória que a constituía dissolvia em fragmentos, primeiro as mais recentes, as mais leves, as que ainda não tinham sedimentado completamente no corpo. Depois as mais antigas. A textura estratificada do corpo dela afinou com os anos. O verde-musgo nas bordas desapareceu primeiro. Os flancos depois.
    - paragraph: Ela ficou de qualquer jeito.
    - paragraph: "\"Por quanto tempo você vai ficar?\", Oruku perguntou uma vez."
    - paragraph: Amara encostou a testa na Ariku mais próxima e ficou em silêncio por muito tempo. Quando tirou a testa, os olhos estavam úmidos do jeito conhecido.
    - paragraph: "\"A árvore tem seis mil ciclos de memória\", ela disse. \"E ainda está aqui.\""
    - paragraph: Não era resposta. Era a única coisa que ela tinha para dar.
    - paragraph:
      - strong: O que aconteceu no Rimba Ngozi
    - paragraph:
      - text: O Asa
      - button "Temu"
      - text: havia começado três dias antes.
    - paragraph:
      - text: A luz que vinha do teto do
      - button "Akwu"
      - text: tinha mudado para lilás-frio, mais dura, mais direcional. As Ariku do Rimba Ngozi filtravam menos do que no
      - button "Oru"
      - text: ", deixavam as sombras marcadas entre os troncos. O Bomi Veh ao redor da clareira onde Amara passava a maior parte do tempo pulsava com fosforescência mais tênue. O mundo ficava mais quieto no Temu. Não silencioso, mais quieto. Como algo que respira devagar."
    - paragraph:
      - text: Havia dois
      - button "Nkosi-ha"
      - text: no galho mais baixo da Ariku mais velha.
    - paragraph:
      - text: Temiku os viu primeiro. Sete ciclos, altura suficiente para olhar em linha reta para o galho, que estava à mesma distância de sua testa. Os pássaros eram grandes, maiores do que ela esperava, maiores do que qualquer imagem que as Ima-Kwe da
      - button "Ima-ri"
      - text: "tinham mostrado. Os ossos translúcidos deixavam a luz lilás-fria do Temu passar por eles como por vidro fosco: era possível ver, através das asas dobradas, o teto do Akwu acima, distante e indiferente. Ficavam imóveis. Absolutamente imóveis. Nem o ar ao redor deles parecia se mover."
    - paragraph: Ela não sabia ainda o que a presença de Nkosi-ha significava.
    - paragraph: Ficou olhando para os pássaros porque era o que havia para olhar. Porque sua mãe estava no chão da clareira, em silêncio, e Oruku estava parado a uma distância que ela reconhecia como distância de respeito, longe o suficiente para não dissolver mais rápido, perto o suficiente para que o processo não parasse. O que estava acontecendo no solo entre eles era invisível, como a maioria das coisas importantes em Korú. A dissolução de Amara não fazia barulho. Não havia luz dramática. O corpo dela simplesmente diminuía. A textura estratificada que um dia havia sido múltipla e densa havia reduzido a algo quase translúcido, como um objeto visto através de água turva.
    - paragraph: Os Nkosi-ha não se moveram por horas.
    - paragraph: Temiku ficou. Não porque alguém a instruiu a ficar, não havia ninguém para instruir. Os Ima-Kwe do Chi-Oa haviam tentado convencê-la a ir para a Ima-ri três dias antes, quando ficou claro que o processo estava em fase final. Ela havia ficado sem responder até que desistiram.
    - paragraph: (Ela não entendia completamente o que estava vendo. Tinha sete ciclos. Mas o corpo entendia alguma coisa, havia uma pressão no peito que ela não tinha nome para chamar, e as partes do seu corpo que eram Onkweri, os flancos, as patas, a base dos chifres ainda pequenos, tinham começado a formigar. Não era dor. Era o tipo de sensação que vem quando algo está prestes a mudar de estado.)
    - paragraph: "O momento em que Amara completou a dissolução não foi dramático. Foi o contrário: foi o instante em que o corpo dela parou de ser distinguível do Bomi Veh ao redor. Um instante antes havia forma. No instante seguinte havia solo. A transição não teve borda."
    - paragraph: O Bomi Veh no ponto de dissolução ficou azul.
    - paragraph: Não lilás como o resto do chão. Não o azul-frio suave que as veias de Oruku às vezes deixavam no ar. Azul-branco. Frio de uma maneira que não era temperatura, era frequência. Como se o solo tivesse recebido alguma coisa que não sabia onde colocar e estivesse segurando enquanto tentava descobrir.
    - paragraph: "Oruku ficou parado por um tempo muito longo depois. Depois foi embora. Não de maneira dramática. Simplesmente estava lá e depois não estava, como todos os Azuri: presença que cessa sem marca de saída."
    - paragraph: Os Nkosi-ha levantaram voo em silêncio absoluto.
    - paragraph: Temiku olhou para o círculo azul no chão.
    - paragraph: Depois olhou para o galho onde os pássaros tinham estado. O galho estava vazio. Não havia marca de que tinham estado lá, nenhum peso residual, nenhuma frequência. Como se nunca tivessem existido.
    - paragraph: Mas tinham.
    - paragraph: Ela guardou isso. Não com intenção de guardar, o corpo guardou por ela. Nos anos seguintes, toda vez que Nkosi-ha aparecessem no campo periférico de sua visão, no galho de uma Ariku durante uma aula, pousados no teto de pedra de uma estrutura de Orunjó, sobrevoando uma clareira onde ninguém havia morrido ainda, o peito repetiria aquela pressão. A sensação de peso específico de uma perda que ainda está acontecendo.
    - paragraph: Era a primeira coisa que ela aprendera a reconhecer pelo corpo antes de conseguir nomear.
    - paragraph: Não foi a última.
    - paragraph:
      - strong: O que o solo fez com o que recebeu
    - paragraph:
      - text: "O Bomi Veh de Korú tem memória de procedimento: quando um Onkweri se dissolve, a memória desce, as Ariku próximas recebem, os"
      - button "Ubomi-chi"
      - text: nas raízes processam, o arquivo sobe. O ciclo é antigo. O solo sabe como fazer.
    - paragraph: Naquele ponto do Rimba Ngozi, o solo não sabia.
    - paragraph: "Havia recebido memória Onkweri, a de Amara, rica, estratificada em ciclos de escuta e de floresta e de escolha deliberada, e havia recebido algo que não era memória Onkweri. A frequência de Oruku tinha saturado aquele ponto do solo por anos: cada vez que ele voltava à clareira, a Luz Limiar dos Azuri imprimia no Bomi Veh como calor que não dissipa. Quando Amara se dissolveu, as duas frequências chegaram ao solo ao mesmo tempo, no mesmo lugar."
    - paragraph: O sistema de processamento do Bomi Veh encontrou uma combinação sem precedente.
    - paragraph: Em vez de arquivar, coagulou.
    - paragraph: "Ciclos depois, o Bomi Veh azul começou a tomar forma. Não como os Onkweri tomam forma, aquele processo lento e regular de memória acumulando intenção de criatura. Este foi diferente: comprimido, urgente, como se a combinação de frequências dentro do solo estivesse em tensão e precisasse de saída. A forma que emergiu tinha estrutura Onkweri, compacta, densa, próxima ao chão, mas com veias de frequência Azuri já embutidas, visíveis desde o início como filamentos azul-gelo sob a superfície."
    - paragraph: O excesso que não coagulou na forma permaneceu onde estava.
    - paragraph: O círculo azul-frio do solo, o que Temiku verifica toda vez que passa, é o que sobrou. Frequência sem destinatário. Memória sem categoria. O Bomi Veh não conseguiu arquivar; não conseguiu integrar; ficou segurando. Talvez esteja esperando que o sistema invente uma categoria nova. Talvez esteja esperando algo que ela ainda não entende.
    - paragraph: Temiku não tem origem de lugar. Tem origem de evento.
    - paragraph: Os Onkweri sabem geograficamente de onde vieram, o Bomi Veh que os formou é o Bomi Veh ao qual pertencem, a floresta ou o campo ou a encosta que co-assinou sua existência. É um saber constitutivo, não sentimental. Eles pertencem a um lugar da forma que a pedra pertence ao leito onde foi depositada.
    - paragraph: Ela pertence a um dia. A um instante de dissolução simultânea. A uma escolha que Oruku fez de ficar, que Amara fez de permanecer, que o solo fez de coagular em vez de arquivar. Nenhuma dessas escolhas foi sobre ela. Ela emergiu da interseção delas.
    - paragraph: (Isso ela só entenderia muito depois. Aos sete ciclos, a única coisa que sabia era que havia um círculo azul onde a mãe havia sido e que dois pássaros haviam observado e que o galho estava vazio agora.)
    - paragraph:
      - strong: Orunjó
    - paragraph: O Chi-Oa de Orunjó era grande e bem organizado e não sabia completamente o que fazer com ela.
    - paragraph: "Os Chi-Oa de Korú têm estruturas de cuidado bem calibradas para o que conhecem: Onkweri jovens sem origem de lugar específica recebem integração de comunidade, porque o Bomi Veh de qualquer região cuida dos que emergiram dele. Azuri jovens não existem, Azuri não têm jovens. O limiar os produz adultos, funcionais, com propósito imediato."
    - paragraph: Temiku não era nem um nem outro no sentido que Orunjó reconhecia.
    - paragraph: "Havia sempre comida, os Ubomi-chi nas paredes pulsavam com frequência regular, sinal de colônia saudável, e o Chi-Oa garantia que ela tinha acesso ao que precisava para absorver. Havia sempre espaço, um lugar nas Ima-ri, uma estrutura para descanso, lugar nas reuniões do núcleo. O cuidado era formal e real: ninguém havia deliberado excluí-la. O Chi-Oa de Orunjó entendia que ela existia. Entendia que tinha responsabilidade por ela."
    - paragraph: O problema era a pausa.
    - paragraph: Havia sempre, nas reuniões do núcleo, um momento de brevíssima hesitação antes de alguém se lembrar de incluí-la na conversa. Não era crueldade, era o instante em que um grupo de criaturas que entendem o mundo por categorias precisava decidir em qual categoria colocá-la para saber como falar. Azuri não participam de reuniões de Chi-Oa da mesma forma, são passagem, estão de fora. Onkweri participam com a facilidade de quem pertence ao solo que formou a comunidade. Temiku era as duas coisas de um jeito que o Chi-Oa não tinha protocolo para processar.
    - paragraph: A pausa durava um segundo. Às vezes menos. Depois o grupo se ajustava e a incluía com cuidado genuíno.
    - paragraph: Mas ela sentia. Desde cedo, o corpo dela era muito bom em sentir coisas que a maioria dos Chi-Oa aprendia a não notar.
    - paragraph: "Quando a pausa acontecia e ela sentia o formigamento começar nas partes Onkweri do corpo, os flancos, a base dos chifres, as patas traseiras, prendia a respiração de uma certa maneira. Não o tipo de prender que vem de susto. O tipo que vem de contenção deliberada: o ar segurado no ponto exato em que, se liberado com emoção, acenderia algo que o Chi-Oa não precisava ver."
    - paragraph: Tinha aprendido isso antes de ter palavras para explicar o que aprendera.
    - paragraph: A luz nas veias era responsiva. Quando a intensidade emocional subia, qualquer intensidade, não apenas tristeza, também alegria, também raiva, também o reconhecimento específico de ser vista de um jeito que não esperava, as veias azul-gelo acendiam. Não sutilmente. Havia, nas primeiras semanas em Orunjó depois da dissolução de Amara, dois incidentes em que a luz havia acendido sem aviso no meio de uma reunião e o silêncio que se seguiu havia sido diferente do silêncio normal de Korú. Era o silêncio de um grupo que não sabe como responder a algo fora de seus referenciais.
    - paragraph: Ela havia aprendido a segurar.
    - paragraph: "Não com intenção de esconder, o corpo aprendera que segurar era necessário antes que ela pudesse articular por quê. Era física: cada vez que a luz acendia com intensidade, havia uma sensação de perda de alguma coisa pequena nas partes Onkweri do corpo. Como se a substância do seu próprio flanco se tornasse levemente menos densa. O mundo não percebia. Ela percebia."
    - paragraph: A contenção emocional não era frieza. Era sobrevivência. A diferença era invisível de fora.
    - paragraph: Ela cresceu nessa pausa.
    - paragraph:
      - strong: Quatorze ciclos
    - paragraph: A primeira convocação de um Azuri aconteceu durante uma aula de leitura de Bomi Veh na clareira leste do Rimba Ngozi.
    - paragraph: "Não foi dramática. Não foi ritualizada. Não foi o tipo de evento que os textos das Ima-Kwe descreviam quando documentavam as interações entre Azuri e Chi-Oa: solenidade, preparação, o limiar abrindo de forma perceptível para quem estava treinado para sentir."
    - paragraph: O Azuri simplesmente surgiu na beira da clareira.
    - paragraph: "Os professores da Ima-ri notaram primeiro, o ar ao redor dele ficou mais quieto com aquela qualidade específica da Luz Limiar: não mais iluminado, mais nítido. Como se o ruído da frequência ambiental tivesse diminuído. Os estudantes levantaram a cabeça. Temiku já estava olhando."
    - paragraph: O Azuri olhou para ela por um tempo longo. Não havia no olhar nada que ela pudesse chamar de expressão, os Azuri não têm o tipo de face que faz expressão. Havia apenas presença direcionada. A qualidade de alguma coisa que nota.
    - paragraph: Depois foi embora.
    - paragraph: Não estabeleceu contato. Não transmitiu nada. Não havia razão funcional para ter aparecido, a clareira não tinha mortos recentes, não havia memórias sem destinatário, o ciclo de tradução estava funcionando normalmente naquela região do Rimba Ngozi. Não havia nada que um Azuri precisasse fazer ali.
    - paragraph: Os professores da Ima-ri não disseram nada.
    - paragraph: O Bomi Veh na clareira ficou com veias azul-frias por três dias. A fosforescência não era a lilás usual, tinha aquela coloração diferente que ela conhecia do círculo onde Amara havia se dissolvido. A mesma frequência. Ela sabia o que era.
    - paragraph: O Azuri havia olhado para ela e o solo havia registrado o olhar.
    - paragraph: Nenhum dos professores havia ficado com veias azul-frias. O solo não havia respondido à presença do Azuri com frequência própria, havia respondido à interação entre o Azuri e ela, como se o solo também estivesse tentando categorizar o que havia visto e ainda não tinha onde colocar.
    - paragraph: Os professores continuaram a aula como se nada tivesse acontecido.
    - paragraph: Ela fez o mesmo.
    - paragraph: Mas o Bomi Veh da clareira leste foi verificado por ela toda manhã durante os três dias de frequência residual, da mesma forma que verificava o círculo onde Amara havia sido. Com a mesma precisão. Com o mesmo silêncio.
    - paragraph:
      - strong: Dezesseis ciclos
    - paragraph: A descoberta formal veio durante o Asa Temu do décimo sexto ciclo, numa tarde em que o teto do Akwu estava particularmente intenso no estado lilás-frio e as sombras do Rimba Ngozi tinham aquela definição dura, quase mineral, que o Temu produzia.
    - paragraph: Ela estava sozinha.
    - paragraph: "A professora mais velha da Ima-ri, Onkweri de muitos ciclos, estratificação de textura tão densa que parecia geologia sedimentar visível através da pele, havia dado instrução de observação individual: passar uma tarde num ponto da floresta e registrar o que o Bomi Veh transmitia sem mediação, sem treino ativo, apenas estando."
    - paragraph: Temiku havia escolhido uma clareira pequena que ninguém mais usava. Distante das Ariku mais frequentadas. Sem história particular. O tipo de lugar que o Chi-Oa deixa de verificar por ser sem destaque.
    - paragraph: Ela encostou a testa num tronco de Ariku jovem e ficou.
    - paragraph: Não estava esperando nada específico. Não estava tentando nada. O exercício era de presença pura, e ela era boa em presença pura, havia aprendido que a contenção ativa que mantinha a luz nas veias tênue exigia uma forma de atenção que podia ser direcionada para fora em vez de para dentro. Ficar muito quieta era uma das únicas coisas que o formigamento não desencadeava.
    - paragraph: O que chegou veio do tronco.
    - paragraph: Não era o tipo de coisa que os Ima-Kwe descreviam como transmissão de Ariku, pressão, peso, sensação de temperatura. Era mais antigo do que isso. Mais bruto. Como se a árvore estivesse respondendo à frequência dela, não ao treinamento dela. A Ariku jovem não tinha arquivo suficiente para ter muito a transmitir, mas estava respondendo ao que Temiku trazia para o contato.
    - paragraph: A resposta do tronco fez as veias acenderem.
    - paragraph: Não foi intensidade emocional, foi o contato com frequência externa reconhecendo algo nela. A luz azul-gelo nas veias do pescoço e do tórax acendeu em um segundo, sem aviso, clara demais para ser ignorada.
    - paragraph: E veio o formigamento.
    - paragraph: "Ela conhecia o formigamento. Havia aprendido a reconhecê-lo como o sinal que precedia a necessidade de contenção. Mas desta vez era diferente: estava em silêncio, sozinha, sem ninguém para quem conter. Deixou estar."
    - paragraph: O formigamento nas partes Onkweri do corpo durou enquanto a luz ficou acesa. Cessou quando ela fechou o que havia aberto, a atenção que permitia o contato com o tronco, a disponibilidade de receber.
    - paragraph: As veias apagaram.
    - paragraph: O ar ao redor dela ficou mais pesado imediatamente, menos nítido, mais cheio de ruído de frequência. Como se aquela clareza específica que a Luz Limiar produzia tivesse sido retirada do ambiente de uma vez.
    - paragraph: Ela ficou parada no escuro do apagamento por um longo tempo.
    - paragraph: (Não era sono, o que vinha depois de apagar a luz. Era ausência, tipo diferente, mais difícil de nomear. Como um arquivo que existe mas está inacessível. Ela ainda estava lá. Mas havia qualquer coisa dela que só estava presente quando a luz estava presente, e sem ela, aquela qualquer coisa ficava muito quieta.)
    - paragraph: Entendeu então.
    - paragraph: A luz não era constante. Era responsiva. A dos outros Azuri, ela havia observado Azuri por anos, de distância, com a atenção que dedicava a qualquer coisa que precisava mapear para sobreviver, emanava. Constante, inabalável, parte da natureza deles como os cascos são parte dos Onkweri. Os Azuri não decidem estar com luz; eles são luz.
    - paragraph: A dela esperava alguma coisa para ser.
    - paragraph: O que ela faria com essa informação levaria anos para descobrir. Naquela tarde no Rimba Ngozi, com o Asa Temu pesando no teto do Akwu e a Ariku jovem registrando silenciosamente o contato, a única coisa que ela fez foi verificar o estado do Bomi Veh ao redor. A frequência no solo tinha mudado enquanto a luz estava acesa. Voltou ao normal quando apagou.
    - paragraph: O solo havia notado.
    - paragraph: Ela foi embora sem dizer nada a ninguém.
    - paragraph:
      - strong: Vinte e dois ciclos
    - paragraph: Em Orunjó, aos vinte e dois ciclos, havia uma qualidade específica para como a conheciam.
    - paragraph: Não era fama. Não era prestígio do tipo que os Ima-Kwe mais antigos acumulavam, a densificação de memória que os tornava referência, pontos de arquivo vivo que o Chi-Oa consultava. Era diferente. Era o tipo de conhecimento que o Chi-Oa tem sobre algo que não entende completamente mas que aprendeu a usar.
    - paragraph: "Ela lia o Bomi Veh melhor do que qualquer Ima-Kwe praticante, sem treino formal equivalente, ou com treino formal abaixo do que os outros haviam recebido. A professora mais velha havia parado de tentar ensinar e começado a observar em algum ponto do décimo oitavo ciclo. Havia um ponto além do qual ensinar alguém que percebe mais do que o quadro de referência do ensino é uma questão de admissão: admitir que ela já estava além do que a Ima-ri sabia transmitir."
    - paragraph: Ela estabelecia acordos com criaturas sem cerimônia, sem o ritual de preparação, sem os gestos de abertura que o protocolo Chi-Oa considerava necessários para qualquer interação formal com frequência externa. Simplesmente ficava em silêncio do jeito certo e as criaturas reconheciam aquela quietude como linguagem. Havia descoberto que era mais fácil de ler do que a maioria, havia menos ruído no espaço ao redor dela quando continha a luz, e essa ausência de ruído era, para certas criaturas, mais convidativa do que qualquer gesto de abertura.
    - paragraph: Não pertencia a nenhum lugar de forma que alguém pudesse apontar e chamar de lar.
    - paragraph: Este era o fato que o Chi-Oa de Orunjó retornava sempre, em reuniões onde seu nome surgiu, em conversas entre Ima-Kwe, em qualquer momento em que a pergunta de sua natureza voltava à superfície. Ela estava em Orunjó. Mas Orunjó não havia formado ela, o Rimba Ngozi havia. Mas não o Rimba Ngozi inteiro, um único ponto do Rimba Ngozi, por um único dia, por um evento que não se repetiu.
    - paragraph:
      - text: O
      - button "Oa-Chi"
      - text: sabia o que tinha.
    - paragraph: "Não era ingenuidade da parte deles, era gestão. O Oa-Chi de Orunjó era composto por Onkweri de muitos ciclos que haviam aprendido que a maioria das coisas incomuns que Korú produzia eram ou problema ou recurso, e o trabalho do Oa-Chi era determinar qual. Temiku era claramente recurso, os marcadores eram óbvios para quem sabia ler: a habilidade de leitura do Bomi Veh, a capacidade de estabelecer acordos, a natureza híbrida que lhe dava acesso a frequências que nenhum Onkweri puro e nenhum Azuri funcional poderia acessar simultaneamente."
    - paragraph: Estavam esperando o momento certo para usar o que tinham.
    - paragraph: Ela sabia que estavam esperando.
    - paragraph: Havia aprendido, nos dezesseis ciclos que passara em Orunjó, a ler as pausas do Chi-Oa com a mesma precisão com que lia o Bomi Veh. O grupo tinha frequência própria, ritmo de acordo, de hesitação, de decisão sendo formada antes de chegar à superfície da conversa. Ela sentia aquele ritmo como qualidade de pressão no ar.
    - paragraph: A pressão estava mudando.
    - paragraph: Havia alguma coisa acontecendo no Rimba Ngozi, o tipo de coisa que o Bomi Veh registrava primeiro, antes que os Chi-Oa tivessem palavras para nomear. O solo numa região específica da floresta havia ficado com frequência diferente nos últimos ciclos. As Ariku naquela direção transmitiam algo que os Ima-Kwe mais velhos estavam levando para o Oa-Chi em reuniões fechadas. Os Ubomi-chi nas paredes de Orunjó continuavam pulsando com frequência variável, sinal de que o ciclo estava intacto nas regiões habitadas. Mas havia um ponto além das bordas do Chi-Oa onde a frequência havia parado de ser irregular de forma saudável.
    - paragraph: O Bomi Veh naquele ponto estava ficando uniforme.
    - paragraph: "Ela havia ido verificar uma vez, sozinha, sem permissão formal. O solo naquela região estava com a pulsação de quem está sob estresse, a frequência mecânica que precede o silêncio. Havia encostado a testa no Bomi Veh e sentido o que havia para sentir: muita memória em circulação muito rápida, sem direcionamento. Como um sistema que está digerindo mais do que consegue processar."
    - paragraph: Havia voltado a Orunjó sem dizer nada.
    - paragraph: Esperou.
    - paragraph: A convocação do Oa-Chi chegaria. Ela sabia o peso daquela espera, havia crescido dentro de uma pausa muito longa e reconhecia pausas pela textura. Esta era do tipo que termina com uma pergunta para a qual o Chi-Oa já tem a resposta, só precisa da resposta ser confirmada por ela.
    - paragraph: Seria convocada. Aceitaria.
    - paragraph: Não por obrigação, por algo mais difícil de nomear. Havia algo no tipo de coisa que estava acontecendo no Bomi Veh daquela região que ela reconhecia de uma maneira que não era conhecimento aprendido. Era reconhecimento de frequência. Era aquela sensação de acordar sabendo o nome de alguém que você nunca conheceu.
    - paragraph: Era o que Amara havia descrito, uma vez, como o que acontecia quando encostava a testa num tronco de Ariku.
    - paragraph: Ela não havia entendido então. Tinha sete ciclos e estava olhando para dois Nkosi-ha imóveis num galho e esperando que alguma coisa parasse de ser o que estava sendo.
    - paragraph: Agora entendia.
    - paragraph: "Não mudava muito. Mas a diferença entre não entender e entender era que agora ela podia nomear o que o corpo já sabia: havia chegado ao momento em que o tipo de coisa que ela era serviria para alguma coisa específica."
    - paragraph: Nkosi-ha ou não.
    - paragraph: O galho estava vazio. Sempre estava, até o momento em que não estava.
    - paragraph: Ela foi dormir com o círculo azul-frio pulsando em algum lugar da floresta atrás dela, sozinho, aguardando, ainda segurando a frequência que não tinha onde ir.
    - paragraph: Como sempre fizera.
    - paragraph: Como ela mesma havia aprendido a fazer.
    - complementary "Sumário e áudio":
      - button "Ouvir O que ela é": Ouvir
      - button "Ouvir daqui"
      - group "Tamanho do texto":
        - button "A− diminuir o texto"
        - button "A+ aumentar o texto"
      - button "Mais opções da leitura"
      - navigation "Sumário":
        - paragraph: Sumário
        - list:
          - listitem:
            - link "I · O que ela é":
              - /url: "#conteudo"
          - listitem:
            - link "II · Manhãs":
              - /url: /livro/02
          - listitem:
            - link "III · A cidade":
              - /url: /livro/03
          - listitem:
            - link "IV · A mentira silenciosa":
              - /url: /livro/04
          - listitem:
            - link "V · Entre o lilás e o cinza":
              - /url: /livro/05
          - listitem:
            - link "VI · O que a floresta guarda":
              - /url: /livro/06
          - listitem:
            - link "VII · O projeto do fim do luto":
              - /url: /livro/07
          - listitem:
            - link "VIII · A chuva":
              - /url: /livro/08
          - listitem:
            - link "IX · O limiar como morada":
              - /url: /livro/09
          - listitem:
            - link "X · A noite antes":
              - /url: /livro/10
          - listitem:
            - link "XI · O que ela paga":
              - /url: /livro/11
          - listitem:
            - link "XII · O retorno":
              - /url: /livro/12
          - listitem:
            - link "Epílogo":
              - /url: /livro/epilogo
      - region "Neste capítulo":
        - heading "Neste capítulo" [level=2]
        - list:
          - listitem:
            - link "Temiku":
              - /url: /personagens/temiku?de=%2Flivro%2F01
          - listitem:
            - link "Amara":
              - /url: /personagens/amara?de=%2Flivro%2F01
          - listitem:
            - link "Oruku":
              - /url: /personagens/oruku?de=%2Flivro%2F01
    - region "Fim do texto":
      - paragraph: Fim do capítulo.
      - 'link "Próximo: Manhãs"':
        - /url: /livro/02
      - link "Voltar ao início":
        - /url: /
- contentinfo:
  - link "Korú":
    - /url: /
  - paragraph: Um mundo cuja física é baseada em memória.
```

# Test source

```ts
  3   | /*
  4   |  * PERF-02 / PERF-03 (frente desempenho, ciclo 1). Contra `next start`
  5   |  * (E2E_BASE_URL=http://localhost:3300), projeto chromium-390.
  6   |  *
  7   |  * 1. Capa e título no HTML inicial: o <h1> e a imagem fetchpriority=high
  8   |  *    vêm antes de qualquer <div hidden id="S:…"> (conteúdo terceirizado
  9   |  *    pelo React e revelado depois por script). O corpo pode vir depois.
  10  |  * 2. Nenhum <img> de next/image (o componente cliente sai do JS inicial):
  11  |  *    imagens vêm de components/ui/imagem.tsx, sem data-nimg.
  12  |  * 3. Uma fonte só (Inter, 2026-11-03), com preload.
  13  |  * 4. web_vital chega a /api/e (campo de PERF-02).
  14  |  *
  15  |  * Ciclo 2:
  16  |  * 5. A Inter tem <link rel=preload> no HTML (no Windows o manifesto do
  17  |  *    next/font saía vazio; ver ManifestoDeFontes em next.config.mjs).
  18  |  * 6. A lista do glossário não vai no JS da primeira carga (o termo é
  19  |  *    resolvido no servidor, components/lore/glossario-termo.tsx).
  20  |  * 7. A raiz do áudio monta depois da hidratação (components/audio/
  21  |  *    audio-tardio.tsx): o <audio> não vem no HTML e aparece em seguida.
  22  |  */
  23  | 
  24  | const LEITURA = ["/livro/01", "/contos/amara"]
  25  | 
  26  | for (const rota of LEITURA) {
  27  |   test(`${rota}: capa e título antes do conteúdo terceirizado`, async ({ request }) => {
  28  |     const html = await (await request.get(rota)).text()
  29  |     const h1 = html.indexOf("<h1")
  30  |     const capa = html.indexOf('fetchPriority="high"')
  31  |     const oculto = html.indexOf('<div hidden id="S:')
  32  |     expect(h1).toBeGreaterThan(0)
  33  |     expect(capa).toBeGreaterThan(0)
  34  |     if (oculto >= 0) {
  35  |       expect(h1).toBeLessThan(oculto)
  36  |       expect(capa).toBeLessThan(oculto)
  37  |     }
  38  |     expect(html).not.toContain("data-nimg")
  39  |   })
  40  | }
  41  | 
  42  | test("web_vital chega a /api/e", async ({ page }) => {
  43  |   // O lote sai por sendBeacon (Blob), cujo corpo o Playwright não expõe:
  44  |   // o embrulho guarda o texto de cada envio para /api/e.
  45  |   await page.addInitScript(() => {
  46  |     const w = window as unknown as { __beacons: Promise<string>[] }
  47  |     w.__beacons = []
  48  |     const original = navigator.sendBeacon.bind(navigator)
  49  |     navigator.sendBeacon = (url: string | URL, dados?: BodyInit | null) => {
  50  |       if (String(url).includes("/api/e") && dados instanceof Blob) w.__beacons.push(dados.text())
  51  |       return original(url, dados)
  52  |     }
  53  |   })
  54  |   await page.goto("/livro/01", { waitUntil: "networkidle" })
  55  |   // A medição monta no idle (lib/analytics/root-tardio.tsx) e enfileira; a
  56  |   // fila sai quando a aba fica oculta (LCP e CLS também).
  57  |   await page.waitForTimeout(3000)
  58  |   await page.evaluate(() => {
  59  |     Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true })
  60  |     document.dispatchEvent(new Event("visibilitychange", { bubbles: true }))
  61  |   })
  62  |   const ler = () => page.evaluate(async () => (await Promise.all((window as unknown as { __beacons: Promise<string>[] }).__beacons)).join(" "))
  63  |   await expect.poll(ler, { timeout: 10_000 }).toContain("web_vital")
  64  |   expect(await ler()).toMatch(/"(FCP|TTFB|LCP)"/)
  65  | })
  66  | 
  67  | test("Inter com preload", async ({ request }) => {
  68  |   const html = await (await request.get("/livro/01")).text()
  69  |   const preloads = [...html.matchAll(/<link rel="preload"[^>]*as="font"[^>]*>/g)].map((m) => m[0])
  70  |   expect(preloads.length).toBe(1)
  71  |   expect(preloads[0]).toMatch(/\.p\.woff2/)
  72  | })
  73  | 
  74  | test("glossário fora do JS da primeira carga", async ({ request }) => {
  75  |   for (const rota of ["/livro/01", "/biblia/parte-01"]) {
  76  |     const html = await (await request.get(rota)).text()
  77  |     expect(html, "a página tem termos marcados").toContain("data-glossario-termo")
  78  |     const srcs = [...new Set([...html.matchAll(/<script[^>]*src="([^"]+)"/g)].map((m) => m[1]))]
  79  |     for (const s of srcs) {
  80  |       const js = await (await request.get(s)).text()
  81  |       expect(js, s).not.toContain("Frequência emitida pelos Azuri")
  82  |     }
  83  |   }
  84  | })
  85  | 
  86  | test("raiz do áudio monta depois da hidratação", async ({ page, request }) => {
  87  |   const html = await (await request.get("/livro/01")).text()
  88  |   expect(html).not.toContain("<audio")
  89  |   await page.goto("/livro/01")
  90  |   await expect(page.locator("audio")).toHaveCount(1, { timeout: 10_000 })
  91  | })
  92  | 
  93  | test("chat: fora da primeira carga e o primeiro toque abre o painel", async ({ page }) => {
  94  |   await page.setViewportSize({ width: 1280, height: 900 })
  95  |   const scripts: string[] = []
  96  |   page.on("response", (r) => {
  97  |     if (r.request().resourceType() === "script") scripts.push(r.url())
  98  |   })
  99  |   await page.goto("/livro/01", { waitUntil: "networkidle" })
  100 |   const corpos = await Promise.all(scripts.map((u) => page.request.get(u).then((r) => r.text())))
  101 |   expect(corpos.some((t) => t.includes("/api/koru-chat")), "chat no JS da carga").toBe(false)
  102 |   const gatilho = page.locator('[data-slot="abrir-chat"]:visible').first()
> 103 |   await expect(gatilho).toHaveAttribute("aria-haspopup", "dialog")
      |                         ^ Error: expect(locator).toHaveAttribute(expected) failed
  104 |   await gatilho.click()
  105 |   await expect(page.getByRole("dialog", { name: "Conversar" })).toBeVisible()
  106 | })
  107 | 
```