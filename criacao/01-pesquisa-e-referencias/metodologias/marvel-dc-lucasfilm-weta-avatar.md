# Métodos de franquia: Marvel, DC, Lucasfilm, Weta e Avatar

Este documento descreve como cinco casas de universo compartilhado produzem, registram e protegem um mundo ao longo de décadas: quem decide, que documentos existem e como a continuidade é mantida. O foco é o processo que Korú pode copiar: enciclopédias de universo, guardiões de cânone, bíblias de locação feitas a partir de pesquisa de povos reais, coerência material por cultura e ecologia com consultoria científica. Itens marcados [NV] não puderam ser verificados nesta sessão; o restante foi conferido nas fontes da tabela final.

> Nota de método: a cota de buscas da sessão acabou no meio da pesquisa. As seções de Marvel (Black Panther e estúdio), Lucasfilm e Avatar foram conferidas por busca e leitura de página. As de quadrinhos (Marvel Method, OHOTMU, Crisis, Who's Who, Quarto Mundo, Sandman), DC Studios, Weta e McQuarrie foram conferidas por leitura direta da Wikipédia em inglês, que é fonte secundária. Detalhes de memória sem fonte aberta estão marcados [NV].

---

## 1. Marvel nos quadrinhos: Marvel Method, OHOTMU e continuidade

### 1.1 Pipeline do Marvel Method (anos 1960)

| Fase | O que acontece | Artefato | Quem participa | Duração |
|---|---|---|---|---|
| 1. Ideia | O roteirista-editor passa uma premissa, às vezes de uma linha | Sinopse ou conversa | Stan Lee e o artista | Horas [NV] |
| 2. Decupagem | O artista decide ritmo, página a página e quadro a quadro, e desenha | Lápis completo, muitas vezes com notas de margem [NV] | Jack Kirby, Steve Ditko | Dias a semanas [NV] |
| 3. Diálogo | O roteirista escreve recordatórios e balões em cima da arte pronta | Roteiro de diálogo sobre a página | Stan Lee | — |
| 4. Finalização | Arte-final, letreiramento e cor | Página impressa | Arte-finalista, letrista, colorista | — |

**Por que existia.** Mark Evanier atribui o método à sobrecarga de Lee e ao talento de Kirby para estruturar histórias. As sinopses variavam de dois parágrafos a documentos longos (Dennis O'Neil, via Wikipédia).

> "All I had to do was give Steve a one-line description of the plot" — Stan Lee, introdução de *The Art of Ditko* (2010)

**Custo do método.** O artista funciona como coautor, mas recebia pela arte. A disputa de crédito entre Lee, Kirby e Ditko vem daí. Lição para Korú: registre quem inventou o quê no momento em que acontece (campo `Histórico` da ficha).

### 1.2 OHOTMU: a enciclopédia como ferramenta de produção

*The Official Handbook of the Marvel Universe* foi concebido por Jim Shooter, então editor-chefe, no modelo das figurinhas de beisebol com estatísticas. Mark Gruenwald foi o editor do projeto.

| Edição | Anos | Formato | O que mudou |
|---|---|---|---|
| Original | 1983–1984 (15 edições) | Revista | Uma página por personagem; origem e funcionamento dos poderes |
| Deluxe | 1985–1988 | Revista | De 1 a 5 páginas por personagem; equipamento dentro do verbete; *Book of the Dead* com histórias completas dos mortos |
| Update '89 | 1989 | 8 edições | Personagens novos, inclusive não-poderosos |
| Master Edition | 1990–1993 | Folhas soltas, fichário de três argolas | Cada personagem numa folha frente e verso, substituível |

**Estrutura interna de um verbete** (pela descrição da Wikipédia):
- vista frontal de corpo inteiro;
- texto de origem, poderes, habilidades e traços únicos;
- dados: local de nascimento, codinomes anteriores, características físicas;
- imagens de exemplo tiradas das revistas;
- desenhos técnicos de equipamentos, com funções legendadas.

**Ritual de consistência.** O manual virou referência dos próprios roteiristas. A crítica foi que o detalhe engessava a invenção; Gruenwald teria respondido que os dados eram só "a informação mais recente" e podiam mudar (citação marcada como sem fonte na Wikipédia [NV]). Peter Sanderson, redator do manual, relata que Gruenwald queria poderes com base em ciência real e depois pediu simplificação quando as explicações ficaram complexas demais.

**O que copiar.** Duas ideias valem para Korú:
1. **A folha solta (Master Edition).** Cada verbete é substituível sem reimprimir o resto. É exatamente a lógica da ficha com status: um arquivo por conceito, versionado.
2. **"Dados mais recentes, sujeitos a mudança".** O verbete descreve o estado atual do cânone, não o encerra. Em Korú isso é o par `status` + `atualizado`.

---

## 2. Marvel Studios (MCU): fases, desenvolvimento visual e comitês

### 2.1 Pipeline de estúdio

| Fase | O que acontece | Artefatos | Quem decide | Duração |
|---|---|---|---|---|
| Plano de saga | Feige imagina filmes solo que convergem num crossover (ideia de 2006, ao perceber que a Marvel tinha os direitos dos Vingadores) | Mapa de fases | Kevin Feige | Anos |
| Retiro criativo | Planejamento da década seguinte (abril de 2022) | Lista de títulos e datas | Feige e executivos | Dias |
| Desenvolvimento visual | Design de personagem e keyframes, muitas vezes antes do roteiro | Pinturas de personagem, keyframes, props-herói | Ryan Meinerding, Andy Park e equipe | Meses |
| Roteiro | Roteiristas do programa interno ou contratados | Tratamentos e roteiros | Produtor executivo do filme | Meses |
| Produção e pós | Filmagem, efeitos | — | Diretor e estúdio | 1–2 anos |

### 2.2 Visual Development Department

- Departamento interno, defendido por Feige para traduzir o visual dos quadrinhos ao cinema (Wikipédia, Marvel Studios).
- Ryan Meinerding é chefe de desenvolvimento visual; o cargo de Andy Park aparece como supervisor (2017) e depois diretor de desenvolvimento visual.
- Park afirma que a equipe está entre as primeiras a começar, às vezes antes do roteiro, e que já desenhou enquanto os roteiristas escreviam em paralelo (resumo de entrevistas; Gizmodo bloqueou a leitura direta [NV parcial]).
- Produtos: design de personagem com até cerca de 300 variações antes da aprovação [NV parcial], design de props-herói antes da fabricação e **keyframes**: pinturas dos momentos-chave do filme, usadas como exploração e como pitch.
- Em abril de 2026, segundo a Wikipédia, a Disney demitiu quase todo o departamento e manteve um núcleo para contratar artistas como prestadores [NV: não conferido em fonte primária].

**Lição para Korú.** O keyframe vem antes do roteiro e serve para *descobrir* a história, não para ilustrá-la. Em Korú, a pasta 13 (bíblia visual) pode produzir keyframes das cenas-âncora do livro antes que os capítulos estejam fechados.

### 2.3 Rituais de decisão: Creative Committee, Parliament e Writers Program

| Instância | Período | Membros | Função |
|---|---|---|---|
| Marvel Creative Committee | 2007–2015 | Kevin Feige, Louis D'Esposito, Dan Buckley, Joe Quesada, Brian Michael Bendis e Alan Fine (presidente) | Aconselhar sobre a mitologia dos quadrinhos para "preservar a integridade artística" |
| Reestruturação | Agosto de 2015 | — | Marvel Studios passa a responder à Walt Disney Studios (Alan Horn), fora da Marvel Entertainment de Isaac Perlmutter; o comitê fica com input "nominal" e segue apenas na Marvel Television |
| Trio decisório pós-2015 | 2015– | Feige, D'Esposito, Victoria Alonso | Decisões criativas dentro do estúdio (relatos de imprensa de 2015) |
| Marvel Studios Parliament | Pós-2015 | Executivos de longa data (nomes não listados na fonte) | "Brain trust" em que os executivos elevam os projetos uns dos outros |
| Marvel Writers Program | 2009–2014; retomado em 2016 | Roteiristas contratados por um ano (Nicole Perlman, Christopher Yost, Joe Robert Cole, Eric Pearson e outros) | Polimento de emergência e desenvolvimento de personagens menos conhecidos |

**Correção ao pedido.** O pedido descrevia o Parliament como grupo de roteiristas. As fontes consultadas o descrevem como grupo de **executivos** criativos; o grupo de roteiristas é o Writers Program. Não encontrei fonte que descreva o Parliament como sala de roteiro [NV].

**A lição da dissolução.** O comitê lia roteiros a partir da fidelidade aos quadrinhos, sem estar no dia a dia do filme. A troca foi de um conselho externo de guardiões por um brain trust interno de quem faz. Em Korú: a revisão de coerência é feita por quem conhece a obra em produção, com a bíblia como referência, e não por um "conselho" que só confere regras.

---

## 3. Marvel: *Black Panther* e a pesquisa de Wakanda

Esta é a seção mais relevante para a camada ancestral de Korú: um mundo fictício construído a partir de povos africanos reais, com regras sobre como misturar e como não misturar.

### 3.1 Pipeline de Hannah Beachler (design de produção)

| Fase | O que acontece | Artefatos | Quem participa | Duração |
|---|---|---|---|---|
| Contratação | Beachler é a segunda pessoa contratada, depois de Ryan Coogler | — | Coogler, Beachler | — |
| Pesquisa e campo | Viagens à Cidade do Cabo e região, Uganda, Argentina e Coreia do Sul | Fotos, notas | Equipe de arte | ~8 meses de P&D |
| Consultoria | Conversas com arquitetos, antropólogo, geólogos, físicos e historiadores | Notas de consultoria | Beachler e especialistas | Dentro dos 8 meses |
| Bíblia | Compilação de referências, linhas do tempo, tradições, tribos e origem do vibranium | **Wakanda bible**, cerca de 500 páginas (NPR fala em 515) | Departamento de arte | Contínua |
| Execução | Orçamento de arte de cerca de US$ 30 milhões, equipe de centenas | Sets, maquetes, desenhos técnicos | Departamento de arte | Produção |
| Continuação | *Wakanda Forever* amplia a bíblia e cria uma segunda para Talokan | Duas bíblias de locação | Beachler | Relato de +400 páginas [NV] |

### 3.2 Estrutura interna da Wakanda bible (pelo que as fontes descrevem)

- **Referências visuais**: "like 500 pages of reference pictures and timelines" (Beachler, motionpictures.org).
- **Linhas do tempo**: a história de Wakanda como país nunca colonizado.
- **Histórias dos edifícios, das cachoeiras e da tecnologia** (NPR).
- **Tradições e tribos**: a estrutura de sete tribos vem dos quadrinhos (Kirby, Brian Stelfreeze, Ta-Nehisi Coates).
- **Origem do vibranium**, com consultoria de geólogos e físicos.
- **Tecnologia por biomimética**, de armas a nanotecnologia.

### 3.3 Regras de mundo que a bíblia fixou

| Regra | Consequência visual | Fonte |
|---|---|---|
| A cultura desenvolveu a estética sem colonização | Nada de arquitetura colonial europeia; formas tradicionais em escala futura | motionpictures.org |
| Reverência ao passado, não substituição | Arranha-céu com topo de rondavel; pirâmide inspirada em Timbuktu ao lado de torre de vidro | motionpictures.org |
| Cada tribo tem uma base real | Jabari a partir dos Dogon (marcenaria, comunidade menor e antiga); tribo da cidade dourada a partir dos Maasai | motionpictures.org |
| Areia como meio | Usos que ecoam leitura de folhas e desenho geométrico de algumas tradições | motionpictures.org |

> "This idea of the culture actually developing their aesthetic without colonization." — Hannah Beachler (motionpictures.org, 2018)

> "Instead of moving onto the next thing and knocking down history, they sort of have reverence for that." — Hannah Beachler (motionpictures.org, 2018)

> "You can't represent everything, but I can certainly interpret the fact that there are so many different things within." — Hannah Beachler (via Wikipédia)

### 3.4 Ruth E. Carter (figurino)

| Grupo de Wakanda | Fonte real | Elemento |
|---|---|---|
| Dora Milaje | Couraria sul-africana; padrões Maasai em dourado e vermelho; saias de couro Himba com bordas que soam ao andar | Arnês, saia, armadura de ombro de "vibranium" feita por um joalheiro de Nova Orleans |
| Tribo de fronteira | Cobertores Basotho do Lesoto | Manto-escudo; segundo Carter, das peças mais difíceis, embora pareçam as mais simples |
| Guarda do rei | Maasai | Uniforme |
| Rainha-mãe | Chapéu-coroa zulu (isicholo) | Coroa |
| Povo remoto | Saias de palha dos Dogon da cerimônia de solstício | Saia |
| Referências avulsas | Colares tuaregue, kente de Gana, Afropunk | — |

**Regras de método de Carter:**
1. **Pesquisa por projeto.** Ela se descreve como "historiadora de segunda-feira à noite": aprofunda só o que o roteiro pede (The Fader).
2. **A bíblia do diretor manda.** Coogler escreveu um documento que definia onde cada grupo ficava em Wakanda (The Fader).
3. **Não misturar culturas dentro de um personagem.** Cada personagem veste um grupo, não uma colagem (Bustle, via resumo de busca [NV parcial]).
4. **Geometria como assinatura.** O triângulo como "geometria sagrada da África" (NYT, via resumo [NV]).
5. **Afrofuturismo nomeado depois.** A exposição *Ruth E. Carter: Afrofuturism in Costume Design* (SCAD FASH, 2021) consolidou o termo [NV parcial].

> "So much has been missed by calling Africa the 'dark continent' when it is full of light." — Ruth E. Carter (The Fader, 2018)

Carter ganhou o Oscar de figurino e Beachler o de design de produção por *Black Panther* (2019); Beachler foi a primeira pessoa afro-americana a ganhar na categoria (Wikipédia). O Oscar de Carter não foi conferido nesta sessão [NV].

### 3.5 Como aplicar em Korú (camada ancestral)

1. **Uma bíblia por região, não um livro único.** Cada lugar do Akwu ganha uma "location bible" em `04-geografia-e-cartografia` e `14-arquitetura-e-ambientes`, com referências, linha do tempo e histórias dos lugares (template B).
2. **Uma fonte real por povo, registrada.** Na ficha `POV-` e `CUL-`, o campo de fontes nomeia o povo real que inspira cada traço. Regra de Carter: um povo de Korú não vira colagem de dez culturas.
3. **A premissa histórica gera a forma.** Wakanda: "sem colonização" gera "sem arquitetura europeia". Korú: "a física é memória" deve gerar regras de forma (por exemplo, construções que conservam marcas de uso porque apagar é perigoso). Escreva a premissa e derive três consequências visuais.
4. **Consultores reais.** Beachler falou com geólogos e antropólogos. Para Korú: listar em `01-pesquisa-e-referencias` quem poderia ler a camada ancestral (antropólogo, linguista de línguas bantas ou tupi, pessoa da cultura de origem), mesmo que só no futuro.
5. **Revisão ética** já prevista no sistema (item 4 da revisão de coerência): cada termo de origem africana ou indígena aponta a fonte e se é sagrado.
6. **Adaptação morfológica.** Wakanda veste corpos humanos. Os povos de Korú são quadrúpedes com chifres e sem mãos. Toda referência de adorno precisa ser traduzida para chifre, testa, focinho, dorso e bordas dos olhos (onde fica a marca de Isilo-Ori). Arnês e manto funcionam; anel de dedo e objeto segurado na mão não existem.

---

## 4. DC: Crisis, Who's Who, Quarto Mundo, Sandman e DCU

### 4.1 *Crisis on Infinite Earths* como gestão de cânone

| Fase | O que acontece | Artefato | Quem | Duração |
|---|---|---|---|---|
| Diagnóstico | O multiverso é visto como hostil ao leitor e parte da razão de vender menos que a Marvel | Pitch *The History of the DC Universe* | Marv Wolfman | — |
| Inventário | DC contrata o pesquisador Peter Sanderson para ler tudo o que a editora já publicou | Inventário de continuidade | Peter Sanderson | ~2 anos (desde 1982) |
| Plantio | Memorando de 3/1/1983 pede aos editores que usem o Monitor duas vezes no ano sem mostrá-lo | Memorando editorial | Len Wein, Dick Giordano, Wolfman | 1983–1984 |
| Evento | Série de 12 edições; cinco Terras sobreviventes fundidas em uma | Série limitada | Wolfman (roteiro e edição), George Pérez (lápis) | Capas de abr/1985 a mar/1986 |
| Relançamentos | Superman (Byrne), Mulher-Maravilha (Pérez), Batman: Ano Um (Miller), Wally West como Flash | Novas origens | Equipes por título | 1986–1987 |
| Corte de era | Pré-Crise e pós-Crise viram categorias editoriais | — | DC | Permanente |

**Ritual de consistência.** O ponto forte não é o evento, é o **inventário antes do corte**: dois anos de leitura sistemática antes de decidir o que sobrevive. Vendas subiram cerca de 22% no primeiro ano, segundo a Wikipédia.

> "I knew up front, and they did too, how big this was going to be." — Marv Wolfman (via Wikipédia)

### 4.2 *Who's Who: The Definitive Directory of the DC Universe*

- 26 edições, de março de 1985 a abril de 1987; criado por Len Wein, Marv Wolfman e Robert Greenberger.
- Saiu um mês antes de *Crisis*: as primeiras edições trazem versões pré-Crise e as últimas, pós-Crise. É um registro do cânone *durante* a mudança.
- Verbete: logotipo próprio por personagem, ilustração em pose de ação, história e poderes mais vagos que os do OHOTMU; cobre todas as linhas da DC.
- Atualizações *Update '87* e *Update '88*; em 1990, versão em folhas soltas (16 edições, até 1992), formato idealizado pelo editor Michael Eury.

**Lição para Korú.** A v0 de Korú (`fonte-existente`) e o cânone novo vão conviver por um tempo. Como no Who's Who, a ficha precisa dizer de qual "era" é o dado: a v0 ou a revisão.

### 4.3 O Quarto Mundo de Kirby

- Começa em *Superman's Pal Jimmy Olsen* #133 (outubro de 1970); títulos centrais *New Gods*, *Forever People* e *Mister Miracle* (1971); a saga roda até 1973.
- **Formato pensado como obra finita**: série serializada para depois ser reunida num volume, antecipando o mercado de livrarias.
- **Estrutura mítica binária**: Nova Gênese (bem) contra Apokolips (mal); Darkseid busca a Equação Antivida para controlar o pensamento de todos os seres; Órion, filho de Darkseid criado em Nova Gênese, é o eixo.
- **Fim mítico**: "The Old Gods Died!" abre a saga; os velhos deuses morrem para os novos nascerem.
- **Final censurado**: Kirby queria um último número com a morte de Darkseid e Órion. A DC recusou esse e uma alternativa; *The Hunger Dogs* fecha a saga reaproveitando páginas.

**Lição para Korú.** Kirby tinha um final e o perdeu por não controlar a obra. Korú já tem estrutura finita (seis capítulos e epílogo). O final do livro deve ser registrado como decisão `DEC-` cedo, para que contos e HQs não o contradigam. A cosmologia de Kirby nasce de uma morte de era; a de Korú nasce de uma física (memória). A física é mais produtiva que o binário bem/mal: evite que Bomi Veh "bom" e "preto" virem Nova Gênese e Apokolips.

### 4.4 *Sandman* (Neil Gaiman): mitologia sincrética

- 75 edições, de janeiro de 1989 a março de 1996; a partir do nº 47, sob o selo Vertigo.
- **Planejamento**: pitch e esboço de oito edições; obra finita por decisão do autor ("I'd rather leave while I'm in love", 1996).
- **Os Perpétuos (Endless)**: Sonho, Destino, Morte, Desejo, Desespero, Delírio (antes Deleite) e Destruição. São personificações de funções, não deuses de um panteão.
- **Sincretismo**: as Fúrias da *Oresteia*, Orfeu, o Inferno cristão, Asgard nórdica, Feéria, Shakespeare. Gaiman admitiu ter inventado a "lenda japonesa" de *The Dream Hunters*. Bast e outros deuses egípcios aparecem [NV].
- **Ritmo de escrita**: no início, cerca de duas semanas por roteiro; depois, de quatro a seis semanas.
- **Coerência visual com artistas variados**: Sam Kieth, Mike Dringenberg, Chris Bachalo, Michael Zulli, Charles Vess, Marc Hempel. A constante é Dave McKean, que fez todas as capas e convenceu a DC de que o protagonista não precisava aparecer nelas.

**Regra de sincretismo para Korú.** Gaiman mistura mitologias sem colá-las: cada panteão continua sendo ele mesmo, e o que os une é uma camada de função superior (os Perpétuos). Em Korú, a camada que une é a física da memória. Uma referência africana e uma indígena podem coexistir em povos diferentes, mas cada uma mantém sua lógica. E quando o autor inventa uma "lenda", isso precisa ser declarado (ficha `HIS-` com `fontes: invenção da autora`).

**Lição da capa constante.** Com artistas diferentes, McKean manteve a identidade. Em Korú, se HQs ou ilustrações tiverem várias mãos, defina um elemento constante (a paleta da luz do teto, por exemplo) em `13-biblia-visual`.

### 4.5 DCU de James Gunn e Peter Safran

| Fase | O que acontece | Artefato | Quem decide | Data |
|---|---|---|---|---|
| Nomeação | Gunn (criação) e Safran (produção) como co-CEOs da DC Studios | — | David Zaslav | Out/nov 2022 |
| Sala de roteiro de universo | Drew Goddard, Jeremy Slater, Christina Hodson, Christal Henry e Tom King planejam a história geral; referências citadas: *Star Wars* e *Game of Thrones* | "Bíblia" de projetos futuros (citada por Zaslav) | Gunn e sala | Fim de 2022–2023 |
| Anúncio do capítulo | *Chapter One: Gods and Monsters*: *Superman*, *The Authority*, *The Brave and the Bold*, *Supergirl*, *Swamp Thing*; séries *Creature Commandos*, *Waller*, *Lanterns*, *Paradise Lost*, *Booster Gold* | Slate | Gunn e Safran | 31/01/2023 |
| Regra de roteiro | Nada entra em produção sem roteiro que Gunn aprove; crítica a estúdios "beholden to dates" | Roteiro aprovado | Gunn | — |
| Primeiro lançamento | *Creature Commandos* (animação, 2024); *Superman* (11/07/2025) | — | — | 2024–2025 |
| Meta anual | Cerca de três filmes e quatro séries por ano | — | — | Fev 2025 |

**Regras de cânone do DCU** (Wikipédia, DC Universe):
- um mesmo ator por personagem em filme, série, animação e jogo;
- elementos do DCEU antigo só são cânone se um projeto do DCU os referenciar;
- projetos fora do universo levam o rótulo **DC Elseworlds** (*The Batman* de Matt Reeves);
- cada projeto tratado como uma graphic novel autoral;
- mortes permanentes, salvo justificativa narrativa.

**Situação atual.** Segundo a Wikipédia, após a compra da Warner Bros. Discovery pela Skydance, Jeremy Latcham sucede Gunn e Safran a partir de 1º/12/2026, e boa parte dos planos de longo prazo seria desfeita [NV: não conferido em fonte primária].

**Como aplicar em Korú.**
1. **Regra do roteiro antes da data.** Nenhuma obra da pasta 19 ganha prazo de publicação antes do texto aprovado.
2. **Cânone por citação.** Como no DCEU, uma informação da v0 só volta ao cânone quando uma ficha nova a cita e aprova.
3. **Rótulo Elseworlds.** Criar `status: arquivada` ou uma tag `fora-do-canone` para explorações que a autora quer guardar como obra paralela (por exemplo, um conto que contradiz a bíblia de propósito).

---

## 5. Lucasfilm: Story Group, Holocron e Ralph McQuarrie

### 5.1 Pipeline de continuidade

| Fase | O que acontece | Artefato | Quem | Data |
|---|---|---|---|---|
| Base de dados | Chee mantém o Holocron, base de continuidade com o nome de um artefato dos filmes | Holocron | Leland Chee | Desde cerca de 2000 [NV] |
| Criação do grupo | Após a compra pela Disney (2012), Kathleen Kennedy cria o Story Group | — | Kennedy; chefia de Kiri Hart; Pablo Hidalgo e Leland Chee | 2012 |
| Corte de cânone | O Universo Expandido vira *Star Wars Legends*; cânone = seis filmes, *The Clone Wars* e as obras novas | Anúncio oficial | Lucasfilm | Abril de 2014 |
| Consulta | Roteiristas e licenciados checam ideias com Chee; o que falta é resolvido junto | Consultas, notas | Story Group e autores | Contínuo |

**Ferramentas citadas.** "Documents, spreadsheets and whiteboard maps", diz Hidalgo, além de memória pessoal (/Film, via resumo de busca [NV parcial]). Um levantamento de fãs fala em mais de 45 mil verbetes no Holocron em 2011 [NV].

**Níveis de cânone do Holocron antigo.** Antes de 2014, o Holocron classificava cada dado por nível: G (George Lucas: filmes e falas dele), T (televisão: *The Clone Wars*), C (continuidade: livros, quadrinhos e jogos), S (secundário, usado se não contradisser) e N (não-cânone) [NV: memória; a Wookieepedia não pôde ser lida]. O valor do sistema é declarar **de onde vem a autoridade** de cada dado, não só se ele é verdadeiro.

**Papéis.** Chee se descreve como "Loremaster", "Continuity Cop" e "Keeper of the Holocron" (StarWars.com, 2012). Em 2022, o cargo de Hidalgo aparece como creative executive e "Star Wars Lore Advisor" (Wikipédia).

### 5.2 Ralph McQuarrie como bíblia visual

- Contratado por George Lucas em 1975 para ilustrar cenas do roteiro; as pinturas ajudaram a convencer a 20th Century Fox.
- Desenhou o visual de Darth Vader (máscara de respiração com capacete samurai, sugestão de Lucas), C-3PO, R2-D2 e Chewbacca.
- **Pinturas de produção** definiram clima e layout de Tatooine e da cantina de Mos Eisley; vários planos do filme recriam as pinturas.
- **Reservatório de design**: projetos não usados foram aproveitados em *The Clone Wars* e *Rebels*; em *The Mandalorian* [NV].

> Quando as palavras falhavam, Lucas dizia que "could always point to one of Ralph's fabulous illustrations". — George Lucas, após a morte de McQuarrie (2012, via Wikipédia)

### 5.3 Como aplicar em Korú

1. **O Holocron de Korú já existe em potencial**: é o conjunto das fichas. Falta o campo de **nível de autoridade**. Proposta de mapeamento no template C.
2. **Story Group de uma pessoa.** A autora é Lucas e Story Group ao mesmo tempo. O agente `bible-keeper` faz o papel de Chee: consulta, aponta conflito, nunca aprova.
3. **Corte "Legends"**: quando a revisão de coerência descartar partes da v0, elas viram `arquivada` com justificativa, nunca apagadas. É o que a Lucasfilm fez em 2014, com a vantagem de manter o material legível.
4. **Pinturas-mestre.** Escolher de três a cinco imagens-âncora de Korú (a luz Oru no teto, o Bomi Veh em estado vivo, um Azuri de perfil) que funcionem como as de McQuarrie: a imagem para a qual se aponta quando as palavras falham. Ficam em `13-biblia-visual` como fichas `VIS-` de alta autoridade.
5. **Banco de designs não usados.** Explorações descartadas em `13` e `16` ficam guardadas com status `arquivada`: são o reservatório para HQs e contos futuros.

---

## 6. Weta Workshop e Peter Jackson: *O Senhor dos Anéis*

### 6.1 Pipeline de design

| Fase | O que acontece | Artefatos | Quem | Notas |
|---|---|---|---|---|
| Recrutamento | Jackson traz os ilustradores de Tolkien que já usava como referência | — | Alan Lee e John Howe (nov/1997) | Lee foi localizado via Michael Palin |
| Conceito | Lee: arquitetura (Abismo de Helm, reinos élficos, Moria, Edoras, Minas Tirith). Howe: armaduras e forças do mal (Minas Morgul, Cirith Ungol, Barad-dûr) | Desenhos a lápis e aquarelas | Lee, Howe | Lee acrescenta pinturas murais em Valfenda |
| Tradução para set | Desenhos viram arquitetura e maquetes | Plantas, maquetes | Grant Major (design de produção), Dan Hennah (direção de arte) | Locações e construção |
| Fabricação | Cinco frentes: armaduras, armas, próteses e maquiagem, criaturas e miniaturas | Peças físicas | Richard Taylor e Weta Workshop | Ver números abaixo |

**Escala** (Wikipédia): cerca de 48 mil peças de armadura, 10 mil flechas, 500 arcos, 10 mil cabeças de orc, 1.800 trajes de orc, 1.800 pares de pés de hobbit, mais de 19 mil figurinos e 72 "bigatures" (miniaturas grandes).

> Jackson queria "the historical authority of *Braveheart*, rather than the meaningless fantasy mumbo-jumbo of *Willow*". (via Wikipédia)

### 6.2 Coerência material por povo

| Povo | Referência real ou estilo | Motivo recorrente | Material e forma |
|---|---|---|---|
| Elfos | Art Nouveau | Folha e flor | Curvas, metal fino |
| Anões | Geometria | Padrões que remetem a escavação | Formas angulares, pesadas |
| Hobbits | Inglaterra do século XVIII | — | Madeira, tecido rústico |
| Rohirrim | *Beowulf*, barco funerário de Sutton Hoo | Cavalo e sol | Couro, ouro, madeira entalhada |
| Gondor | Armaduras alemãs e italianas do século XVI | Árvore Branca | Aço polido |
| Haradrim | Astecas e Kiribati | — | Mudança feita após crítica de Philippa Boyens a uma primeira versão de base africana |
| Orcs | — | Runas de culto a Sauron | Lâminas, sucata afiada |

**Artefato que conta história.** As armaduras de Elfos e de Gondor mudam de estilo entre o prólogo e o presente, mostrando a passagem de eras; nas outras culturas, a história vem de detalhes de fundo (Wikipédia). Inscrições em línguas de Tolkien em armas e a regra de que peças fossem bem feitas mesmo fora de quadro são relatos recorrentes do making-of [NV].

**Ponto ético a reter.** O caso Haradrim mostra que a base cultural de um povo "inimigo" foi trocada após crítica interna. Ao inspirar povos em culturas reais, observe que papel narrativo cada inspiração recebe: povo africano ou indígena real não deve virar só antagonista ou só exótico.

### 6.3 Como aplicar em Korú

1. **Uma tabela de material por povo** em `09-antropologia-e-cultura`, com as colunas acima. Como não há mãos, materiais vêm de processos que um quadrúpede consegue fazer: moldar com chifre, depositar, morder, trançar com a boca, deixar o Bomi Veh solidificar sobre uma forma [a validar pela autora].
2. **Motivo recorrente por povo**: Azuri e Onkweri ganham um motivo cada (por exemplo, curva de chifre e camada sedimentar), aplicado em arquitetura, adorno e artefato.
3. **Estilo que muda por era**: um artefato antigo e um recente do mesmo povo precisam diferir de modo legível. Liga as pastas 11 (história) e 16 (artefatos).
4. **Dois papéis de conceito**: alguém "Lee" (arquitetura, luz, ambiente) e alguém "Howe" (corpos, adornos, ameaças). Mesmo que seja a mesma pessoa, separar as fichas `ARQ-` e `ART-` mantém o foco.

---

## 7. James Cameron: *Avatar* e Pandora

### 7.1 Pipeline

| Fase | O que acontece | Artefatos | Quem | Data |
|---|---|---|---|---|
| Semente | Sonho aos 19 anos com floresta bioluminescente, árvores de fibra ótica e musgo roxo brilhante | — | Cameron | Anos 1970 |
| Tratamento | 80 páginas, com Burroughs e Haggard como referências | Tratamento | Cameron | 1994 |
| Língua | Cameron tinha cerca de 30 palavras e pede um linguista à USC | Fonologia, gramática, léxico | Paul Frommer | Desde 2005 |
| Departamentos de arte | Dois departamentos separados: flora e fauna de Pandora; máquinas humanas | Pinturas, esculturas físicas | Rick Carter e Robert Stromberg (design de produção); Wayne Barlowe e Jordu Schell (Na'vi); Dylan Cole | 2005–2009 |
| Ciência | Consultoria de botânica | Notas, capítulo de guia de campo | Jodie Holt (UC Riverside) | Antes do lançamento |
| Música | Cultura musical Na'vi | Coro em Na'vi (março de 2008) | Wanda Bryant (etnomusicóloga) e James Horner | 2008 |
| Enciclopédia | Guia de campo ficcional publicado antes do filme | *Avatar: A Confidential Report on the Biological and Social History of Pandora* | HarperEntertainment; autoria atribuída a Maria Wilhelm e Dirk Mathison [NV] | 2009 |

**Referências declaradas por Cameron**: karsts de Guilin, Huangshan e Zhangjiajie para as Montanhas Aleluia (Dylan Cole); *Princesa Mononoke* para o ecossistema; *Solaris* de Lem para a "mente do mundo"; divindades hindus para a pele azul (Wikipédia).

**Escolha de meio.** Cameron achou que os modelos 3D não captavam sua visão, e os designers voltaram para pinturas e esculturas físicas (Wikipédia).

### 7.2 Pandorapedia

- Nasce do guia de campo de 2009, que inclui um capítulo de Jodie Holt sobre a flora de Pandora e ensaios sobre ambiente e espécies invasoras (Scienceline).
- Holt ajudou a nomear e descrever plantas para os jogos e livros (Scienceline). A Pandorapedia também existe como site oficial [NV: não lido].
- **Estrutura de verbete** (inferida do método de Holt, ver 7.4): nome, base científica terrestre, exagero, "gancho" inesperado, função ecológica.

### 7.3 A língua Na'vi (Paul Frommer)

| Item | Detalhe |
|---|---|
| Brief de Cameron | Soar alienígena e agradável, ser aprendível pelos humanos da história, pronunciável pelos atores, sem se parecer com nenhuma língua humana específica |
| Fonologia | Sem oclusivas sonoras (b, d, g); ejetivas px, tx, kx (escolhidas por Cameron entre três protótipos sonoros); consoantes silábicas ll e rr; sete vogais |
| Morfologia | Verbos conjugados por **infixos**: *taron* (caçar) vira *t‹ol›aron* (caçou) |
| Léxico | Cerca de mil palavras no lançamento (dez/2009); mais de 2.600 depois |
| Uso no set | Atores leem Na'vi já na audição; Frommer treina pronúncia, acento e entonação; erros dos atores incorporados como traços da língua |
| Continuidade | Blog Na'viteri com vocabulário novo; Lexical Expansion Project com a comunidade |

**Lição para Korú.** O brief de Cameron tem quatro restrições e serve de modelo para a pasta 10. Korú tem uma restrição extra e decisiva: os falantes são quadrúpedes com focinho. A fonologia deve sair da anatomia (que sons um focinho produz bem?) antes do gosto. E o caso dos erros dos atores incorporados mostra que uso real gera regra: registrar em `LING-` as formas que surgirem nos contos e decidir se viram cânone.

### 7.4 Ecologia e biologia: o método de Jodie Holt

1. **Base científica crível** tirada de um comportamento real da Terra.
2. **Exagero** desse comportamento.
3. **Um gancho inesperado** por planta, para prender o leitor.

| Planta de Pandora | Base terrestre | Gancho |
|---|---|---|
| Helicoradian | Tigmotropismo (gavinha que enrola ao toque) | Recolhe-se inteira ao toque |
| Plantas com "magnetonastia" | Pesquisas sobre plantas que respondem a ímãs | Resposta ao campo magnético (termo inventado por Holt) |
| Banshee (planta) | Orientação a estímulo | Vira-se para o calor do corpo e dispara pontas de folha venenosas, mas é comestível |

**Bioluminescência como sistema.** A ideia é de Cameron, inspirada na vida marinha. Holt deu a justificativa: plantas que brilham para atrair polinizadores num ambiente de pouca luz; ela observa que nenhuma planta terrestre conhecida faz isso, mas que não é absurdo (Scienceline). No filme, o chão e o musgo acendem sob o passo e a floresta inteira muda de regime à noite [observação do filme, sem fonte escrita].

**Sementes de woodsprite.** A comunicação não física entre sementes e seres é de Cameron; Holt não desenvolveu essa parte. Ou seja: o consultor sustenta a ecologia, e o autor mantém o elemento mítico sem forçar ciência nele.

### 7.5 Como aplicar em Korú (luz e ecologia)

| Pandora | Korú | Diferença que Korú deve manter |
|---|---|---|
| Luz vem dos seres (bioluminescência) | Luz vem do **teto interno do Akwu** (Oru, Temu, Limiar); Ariku redistribuem lateralmente | Em Korú os seres filtram e respondem à luz, não a produzem; a exceção é a fosforescência do Bomi Veh, que é eco horizontal |
| Brilho para atrair polinizador | Fosforescência do Bomi Veh como sinal de processamento de memória | Justificar cada brilho por uma função, como Holt fez |
| Floresta responde ao passo | Bomi Veh vivo processa memória do contato | O contato em Korú é pela testa ou focinho, não pelo pé nem pela mão |
| Conexão neural Na'vi com animais e árvores (tsaheylu) [NV] | Contato de testa como troca de memória | Cuidado para não copiar: em Korú a troca tem custo físico (dissolução, endurecimento) |
| Montanhas flutuantes de karst real | Geografia do Akwu | Escolher uma referência geológica real por região (template B) |

Passos concretos:
1. Para cada espécie em `07-herbario-e-bestiario`, preencher o tripé de Holt (base terrestre, exagero, gancho) e a relação com a luz do teto (template D).
2. Criar uma ficha `COS-` "Regime de luz por ciclo" que diga o que acontece com a flora quando a luz Oru vira Temu, equivalente à "noite" de Pandora.
3. Procurar um consultor real (biologia de cavernas ou ecologia de ambientes de pouca luz) para ler as fichas `ECO-` e `BIO-` [sugestão].

---

## 8. Síntese comparativa

| Casa | Documento-mestre | Guardião | Unidade de registro | Rito de corte de cânone |
|---|---|---|---|---|
| Marvel Comics | OHOTMU | Mark Gruenwald (editor) | Verbete por personagem, depois folha solta | Atualizações periódicas |
| Marvel Studios | Mapa de fases; keyframes | Feige; Creative Committee até 2015; Parliament depois | Filme | Retiros de planejamento |
| Black Panther | Wakanda bible (~500 p.) | Beachler e Coogler | Região e tribo | Bíblia por filme |
| DC Comics | Who's Who | Wolfman, Wein, Greenberger | Verbete | *Crisis* (pré e pós) |
| DC Studios | "Bíblia" do DCU, sala de roteiro | Gunn e Safran | Projeto como graphic novel | Cânone por citação; Elseworlds |
| Lucasfilm | Holocron | Leland Chee; Story Group | Dado com nível de autoridade | *Legends* (2014) |
| Weta e LOTR | Conceitos de Lee e Howe | Jackson, Taylor | Povo e material | — |
| Avatar | Guia de campo e Pandorapedia | Cameron, consultores | Espécie, palavra | — |

---

## 9. Modelos para copiar

### Template A: Bíblia de povo, com dossiê material (Beachler + Carter + Weta)

Salvar em `criacao/08-povos-e-criaturas/fichas/POV-NNN-slug.md`.

```markdown
---
id: POV-NNN
titulo: [Nome do povo]
pasta: 08-povos-e-criaturas
status: exploracao
publicar: false
depende-de: [COS-..., GEO-...]
afeta: [CUL-..., ART-..., ARQ-..., LING-...]
fontes: []
atualizado: AAAA-MM-DD
---

## Definição
Uma frase: quem são e qual é a relação deles com a memória.

## Premissa histórica
(Como "sem colonização" em Wakanda.) Um fato do passado que gera forma.
- Premissa:
- Consequência visual 1:
- Consequência visual 2:
- Consequência visual 3:

## Fonte real (uma por traço, sem colagem)
| Traço | Povo ou cultura real | O que foi tomado | O que foi adaptado | Sagrado? | Fonte |
|---|---|---|---|---|---|
| Adorno de chifre | | | | sim/não | |
| Padrão gráfico | | | | | |
| Arquitetura | | | | | |

## Corpo e adorno (quadrúpede, sem mãos)
| Zona do corpo | Uso | Material | Significado |
|---|---|---|---|
| Chifres | | | |
| Testa (contato, marca de Isilo-Ori quando houver) | | | |
| Bordas dos olhos | | | |
| Focinho | | | |
| Dorso e flancos | | | |
Proibido: anel de dedo, objeto segurado na mão, gesto de palma.

## Material e motivo (estilo Weta)
- Motivo recorrente:
- Materiais (e como um quadrúpede os trabalha):
- Cor dominante sob luz Oru / sob luz Temu:
- Como o estilo mudou entre eras: [era antiga] → [era atual]

## Papel narrativo
- Em quais histórias aparece:
- Risco de estereótipo (só exótico, só antagonista?):

## Consequências (física, ecologia, sociedade, visual, narrativa)
## Versões e hipóteses
## Referências do acervo
## Histórico
- AAAA-MM-DD: criada por [autora/agente], motivo.
```

### Template B: Bíblia de região ou locação (Beachler)

Salvar em `criacao/04-geografia-e-cartografia/fichas/GEO-NNN-slug.md`, com a parte construída ligada a uma `ARQ-`.

```markdown
---
id: GEO-NNN
titulo: [Nome da região]
pasta: 04-geografia-e-cartografia
status: exploracao
publicar: false
depende-de: [COS-...]
afeta: [ARQ-..., ECO-..., POV-..., HIST-...]
fontes: []
atualizado: AAAA-MM-DD
---

## Definição

## Posição no Akwu
- Distância do teto e tipo de luz dominante (Oru / Temu / Limiar):
- Como os Ariku redistribuem a luz aqui:
- Estado dominante do Bomi Veh (vivo / solidificado / preto / cinza / azul-frio):

## Referência geológica real
(Como os karsts chineses de Avatar.) Uma referência, com foto no acervo.

## Linha do tempo do lugar
| Era | O que aconteceu | Marca física que ficou |
|---|---|---|

## História de cada elemento marcante
(Como os edifícios e as cachoeiras de Wakanda.)
| Elemento | Origem | Quem usa | Memória que guarda |
|---|---|---|---|

## Pesquisa e consultoria
| Pergunta | Tipo de especialista | Resposta ou pendência |
|---|---|---|

## Painel de referências
Lista de arquivos em `acervo/` com uma linha de motivo cada.

## Consequências (física, ecologia, sociedade, visual, narrativa)
## Versões e hipóteses
## Histórico
```

### Template C: Nível de autoridade (Holocron de Korú)

Campo extra no frontmatter das fichas e regra de leitura, para registrar em `20-canone-e-decisoes`.

```markdown
---
autoridade: A   # A, L, C, V ou X
era: revisao    # v0 | revisao
---
```

| Nível | Inspiração | Significado em Korú | Quem atribui |
|---|---|---|---|
| A | G (Lucas) | Decisão da autora registrada em `registro-de-canone.md` | Só a autora |
| L | T (série) | Está no texto do livro (capítulos 1 a 6 e epílogo) | Automático ao citar o capítulo |
| C | C (continuidade) | Ficha aprovada que ainda não aparece no livro | Autora |
| V | S (secundário) | Vale enquanto não contradiz A, L ou C (v0, contos em rascunho) | Inventário ou agente |
| X | N (não-cânone) | Exploração arquivada ou obra paralela ("Elseworlds" de Korú) | Autora |

Regra de conflito: o nível mais alto vence. Em empate, vale o `atualizado` mais recente. Todo conflito vira um item D-xx em `divergencias-para-decidir.md`.

### Template D: Verbete de espécie (Pandorapedia + método Holt)

Salvar em `criacao/07-herbario-e-bestiario/fichas/BIO-NNN-slug.md`.

```markdown
---
id: BIO-NNN
titulo: [Nome]
pasta: 07-herbario-e-bestiario
status: exploracao
publicar: false
depende-de: [ECO-..., COS-...]
afeta: []
fontes: []
atualizado: AAAA-MM-DD
---

## Definição
Uma frase de guia de campo.

## Tripé de Holt
- Base terrestre (comportamento real, com fonte):
- Exagero:
- Gancho inesperado:

## Relação com a luz do teto
| Regime | Comportamento |
|---|---|
| Luz Oru (dourada) | |
| Luz Temu (lilás-fria) | |
| Luz Limiar | |
| Pouca luz | |
Emite luz? Só se for eco do Bomi Veh e por uma função declarada.

## Relação com a memória
- O que guarda, apaga ou transmite:
- O que acontece no contato de testa ou focinho:

## Lugar na cadeia
- Come / é comido por / depende de:
- Regiões (GEO-):

## Uso pelos povos
- Material, alimento, rito (sem mãos):

## Elemento mítico (fora da ciência, como as woodsprites)
- O que fica sem explicação de propósito:

## Consequências, Versões e hipóteses, Referências do acervo, Histórico
```

### Template E: Brief de língua (Cameron e Frommer)

Salvar em `criacao/10-linguistica-e-nomenclaturas/fichas/LING-001-brief-da-lingua.md`.

```markdown
## Restrições
1. Soar: [ex.: grave, com ressonância nasal]
2. Ser aprendível por: [quem, dentro da história]
3. Pronunciável por: [leitores pt-BR; atores de audiolivro]
4. Não se parecer com: [nenhuma língua real específica; não usar palavras sagradas sem decisão]
5. Anatomia: falantes quadrúpedes com focinho. Sons fáceis: ... Sons impossíveis: ...

## Inventário
| Traço | Escolha | Motivo |
|---|---|---|
| Consoantes | | |
| Vogais | | |
| Sílaba típica | | |
| Morfologia (ex.: infixo, sufixo) | | |

## Léxico semente
| Palavra | Classe | Sentido | Origem (inventada / inspirada em [língua], com revisão ética) | Status |
|---|---|---|---|---|
(Começar pelas palavras que já existem na v0: Akwu, Bomi Veh, Azuri, Onkweri, Isilo-Ori, Ariku, Oru, Temu...)

## Formas surgidas no uso
| Forma | Onde apareceu | Vira regra? |
|---|---|---|
```

### Template F: Plano de fases das obras (Feige e Gunn)

Salvar em `criacao/19-livros-hqs-e-outras-obras/plano-de-fases.md`.

```markdown
## Fase 1: [nome]
| Obra | Formato | Depende de (fichas aprovadas) | Texto aprovado? | Data só depois do texto |
|---|---|---|---|---|
| Livro: Temiku | Romance | COS-..., POV-..., PER-... | não | — |
| Conto: Amara | Conto | | | |

## Regras
- Nenhuma data sem texto aprovado (regra Gunn).
- Ponto de convergência da fase: [evento que todas as obras preparam].
- Final da obra principal registrado como DEC-... antes dos contos (lição Kirby).
- Obras fora do cânone levam `autoridade: X`.
```

---

## 10. Lacunas

- **Marvel Parliament**: só a descrição de "brain trust" de executivos; membros e ritual não encontrados.
- **Holocron**: níveis G/T/C/S/N e data de criação vêm de memória; a Wookieepedia recusou a leitura.
- **Wakanda bible**: estrutura interna descrita por entrevistas, não pelo documento; a ampliação de 400 páginas para *Wakanda Forever* veio de fonte secundária (Looper).
- **Pandorapedia**: o site oficial e a autoria do guia de campo não foram lidos diretamente.
- **Bioluminescência em Avatar**: faltam fontes escritas sobre como a equipe de efeitos projetou o regime noturno (palestras SIGGRAPH ou artbook *The Art of Avatar*).
- **Weta**: faltam falas diretas de Richard Taylor, Alan Lee e John Howe; os apêndices dos DVDs estendidos são a fonte ideal.
- **DC Studios**: a sucessão de Gunn e Safran em dezembro de 2026 consta só da Wikipédia.
- **Gizmodo** (desenvolvimento visual da Marvel) bloqueou a leitura; os dados vêm do resumo de busca.

---

## Fontes

| Fonte | Tipo | URL | Verificado |
|---|---|---|---|
| NPR, "She designed Wakanda — and might win an Oscar for it" (2019) | Reportagem | https://www.npr.org/2019/02/22/696687965/she-designed-wakanda-and-might-win-an-oscar-for-it | Parcial (resumo de busca; página expirou) |
| MPA, "How the Black Panther Production Designer Rooted…" (2018) | Entrevista | https://www.motionpictures.org/2018/02/black-panther-production-designer-rooted-worlds-advanced-nation-african-culture/ | Sim |
| Wikipédia, Hannah Beachler | Enciclopédia | https://en.wikipedia.org/wiki/Hannah_Beachler | Sim |
| Looper, 400 páginas a mais na bíblia | Reportagem secundária | https://www.looper.com/1098490/another-400-pages-were-added-to-the-wakanda-bible-for-black-panther-wakanda-forevers-lore | Não [NV] |
| The Fader, entrevista com Ruth E. Carter (2018) | Entrevista | https://www.thefader.com/2018/02/14/ruth-e-carter-marvel-black-panther-costumes-interview | Sim |
| Bustle, Carter sobre apropriação | Entrevista | https://www.bustle.com/p/black-panther-costume-designer-ruth-e-carter-on-how-fans-can-appreciate-the-characters-without-culturally-appropriating-them-7982553 | Parcial (resumo de busca) |
| Black Enterprise, Carter e povos africanos | Reportagem | https://blackenterprise.com/black-panther-costumer-designer/ | Parcial (resumo de busca) |
| Wikipédia, Marvel Studios | Enciclopédia | https://en.wikipedia.org/wiki/Marvel_Studios | Sim |
| CBR, "Marvel Studios' Creative Committee Has Disbanded" (2015) | Reportagem | https://www.cbr.com/marvel-studios-creative-committee-has-disbanded/ | Parcial (resumo de busca) |
| Gizmodo, equipe de design da Marvel Studios | Reportagem | https://gizmodo.com/for-marvel-studios-design-team-creating-the-mcu-is-a-j-1823468902 | Não (403) |
| Wikipédia, Marvel method | Enciclopédia | https://en.wikipedia.org/wiki/Marvel_method | Sim |
| Wikipédia, Official Handbook of the Marvel Universe | Enciclopédia | https://en.wikipedia.org/wiki/Official_Handbook_of_the_Marvel_Universe | Sim |
| Wikipédia, Crisis on Infinite Earths | Enciclopédia | https://en.wikipedia.org/wiki/Crisis_on_Infinite_Earths | Sim |
| Wikipédia, Who's Who in the DC Universe | Enciclopédia | https://en.wikipedia.org/wiki/Who%27s_Who_in_the_DC_Universe | Sim |
| Wikipédia, Fourth World (comics) | Enciclopédia | https://en.wikipedia.org/wiki/Fourth_World_(comics) | Sim |
| Wikipédia, The Sandman (comic book) | Enciclopédia | https://en.wikipedia.org/wiki/The_Sandman_(comic_book) | Sim |
| Wikipédia, DC Studios | Enciclopédia | https://en.wikipedia.org/wiki/DC_Studios | Sim |
| Wikipédia, DC Universe (franchise) | Enciclopédia | https://en.wikipedia.org/wiki/DC_Universe_(franchise) | Sim |
| Wikipédia, Lucasfilm (seção Story Group) | Enciclopédia | https://en.wikipedia.org/wiki/Lucasfilm_Story_Group | Sim |
| StarWars.com, "Introducing… Leland Chee" (2012) | Blog oficial | https://www.starwars.com/news/introducing-leland-chee | Sim |
| /Film, "How The Lucasfilm Story Group Figures Out The Star Wars Canon" | Reportagem | https://www.slashfilm.com/537322/lucasfilm-story-group-star-wars-canon/ | Parcial (resumo de busca) |
| Wookieepedia, Holocron continuity database | Wiki de fãs | https://starwars.fandom.com/wiki/Holocron_continuity_database | Não (402) |
| Wikipédia, Ralph McQuarrie | Enciclopédia | https://en.wikipedia.org/wiki/Ralph_McQuarrie | Sim |
| Wikipédia, Production design of The Lord of the Rings film series | Enciclopédia | https://en.wikipedia.org/wiki/Production_design_of_The_Lord_of_the_Rings_film_series | Sim |
| Wikipédia, Avatar (2009 film) | Enciclopédia | https://en.wikipedia.org/wiki/Avatar_(2009_film) | Sim |
| Wikipédia, Na'vi language | Enciclopédia | https://en.wikipedia.org/wiki/Na%27vi_language | Sim |
| Scienceline, entrevista com Jodie Holt | Entrevista | https://scienceline.org/?p=6079 | Sim |
| WSSA, "Plant Life on Pandora" (2010) | Artigo de sociedade científica | https://wssa.net/2010/02/plant-life-on-pandora/ | Parcial (resumo de busca) |
