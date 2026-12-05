# Passo a passo de Korú

Roteiro único para criar e melhorar Korú, juntando a pesquisa de `01-pesquisa-e-referencias/` (relatório sensorial, notas, cinco estudos de metodologia e acervo), os inventários da v0 e as decisões pendentes. Organiza o trabalho em dez fases por ordem de dependência, cada uma com passos, método de estúdio, template, entregável e perguntas que só a autora decide. Versão inicial de 05/12/2026, sujeita à aprovação da autora.

---

## Como usar este roteiro

- Este roteiro é um mapa, não um calendário. Vale a intenção do `GUIA-MESTRE.md`: sem prazo, sem meta, sem checklist obrigatório. As fases indicam o que depende de quê, e não a ordem em que a autora precisa trabalhar.
- Ele não substitui o `SISTEMA-DE-DESENVOLVIMENTO.md`. Todo passo que cria algo cria uma ficha em `criacao/NN-pasta/fichas/ID-slug.md`, com o frontmatter do sistema e o ciclo `fonte-existente → exploracao → em-desenvolvimento → canone-aprovado` (ou `arquivada`).
- Os prefixos de ID são os do sistema: DIA, REF, MAN, COS, GEO, CLI, ECO, BIO, POV, CUL, LING, HIS, SOC, VIS, ARQ, PER, ART, HIST, SEQ, OBR e DEC. Os IDs reservados nos `inventario-v0.md` continuam valendo.
- Os templates citados ficam nos estudos de `01-pesquisa-e-referencias/metodologias/`. Ao copiar um template, a regra é manter o frontmatter do sistema e acrescentar as seções do template, nunca o contrário.
- Agentes (bible-keeper, conto-writer, book-writer) só propõem fichas em `exploracao`. Mudar status para aprovado ou arquivado é sempre ato da autora.
- A v0 (`v0/`) é somente leitura. Correções de texto da v0 viram decisão `DEC-` e entram numa versão nova, nunca por edição direta.

---

## Ordem das fases

| Fase | Nome | Pastas | Depende de |
|---|---|---|---|
| 0 | Preparação e decisões abertas | 00, 17, 20 | Nada |
| 1 | Pilares e manifesto | 02 | Fase 0 |
| 2 | Regras do mundo: física da memória e luz | 03, com saída em 13 | Fase 1 |
| 3 | Geografia, clima, ecossistemas e regiões | 04, 05, 06 | Fase 2 |
| 4 | Seres e povos | 07, 08 | Fases 2 e 3 |
| 5 | Cultura, língua, história e sociedade | 09, 10, 11, 12 | Fases 3 e 4, e a decisão ética da fase 0 |
| 6 | Bíblia visual, ambientes e color script | 13, 14 | Fases 2 a 5 |
| 7 | Personagens e artefatos | 15, 16 | Fases 4 a 6 |
| 8 | Histórias, sequências e obras | 17, 18, 19 | Fases 1 a 7 |
| 9 | Cânone e publicação | 20 e site | Todas, e roda ao fim de cada ficha |

### Ajustes em relação à ordem sugerida, e por quê

1. **A decisão ética e linguística sobe para a fase 0.** O relatório sensorial a chama de "a decisão que organiza tudo": ela afeta nomes, símbolos e adornos de todas as fases, então precisa estar aberta antes da fase 1.
2. **A imagem não espera a fase 6.** Ghibli faz image boards antes das fichas, e Spider-Verse deriva o estilo da física. Há passos visuais já nas fases 1 e 2; a fase 6 consolida.
3. **A região liga as fases 3 a 5.** No modelo Riot, ela nasce na fase 3 e recebe campos de povo, cultura e sociedade depois.
4. **O cânone não é só o fim.** Os rituais contínuos rodam desde a fase 0.

---

## Fase 0: preparação e decisões abertas

**Objetivo:** garantir que nenhuma ficha nova nasça sobre uma contradição não registrada, e deixar a base administrativa pronta.

**Passos**

0.1. Abrir uma entrada de diário a partir de `00-diario-de-criacao/modelo-diario.md`, com a pergunta que move a fase (ficha `DIA-`).

0.2. Ler o painel de `17-historias-e-roteiros/pontas-soltas.md` e `20-canone-e-decisoes/divergencias-para-decidir.md`. Para cada item pendente (D-04, D-09, D-16, D-18, D-19, a Era de Kairo e N-01 a N-09), abrir uma ficha `DEC-` em `exploracao` que copie as opções de correção já listadas em pontas-soltas. Nada é decidido nesse ato.

0.3. Reconciliar a numeração de IDs. O índice inicial de `20-canone-e-decisoes/registro-de-canone.md` (vindo do ebook) usa COS-001 a COS-004, BIO-001, CUL-001 e GEO-001 a GEO-003 para conceitos diferentes dos que os inventários reservaram com os mesmos números (por exemplo, COS-002 é "luz do chão" no registro e "etimologia de Akwu" no inventário da pasta 03). Os templates também trazem IDs de exemplo que colidem (CUL-001, SEQ-001, LING-001). Escrever uma regra de numeração numa ficha `DEC-`.

0.4. Ajustar os templates ao vocabulário do sistema. Os modelos do estudo DreamWorks/Riot usam "rascunho, em revisão, canônico". Registrar a equivalência com `exploracao`, `em-desenvolvimento` e `canone-aprovado`, para que nenhuma ficha copie um status fora do sistema.

0.5. Abrir a decisão-mãe ética (`DEC-`), com as duas vias do relatório sensorial: sistema simbólico inventado (abstrair a lógica, inventar nomes e gestos e documentar a origem) ou citação de povos reais (só com consulta, crédito e repartição de benefícios). Anexar a lista de termos a revisar: Ori, Isilo-Ori, Chi, Nyame e Orunjó (termos com origem verificada no relatório) e Akwu, Azuri, Onkweri, Bomi Veh, Asa e Nkosi (coincidências não verificadas), além dos itens da seção "Linguística" de `divergencias-para-decidir.md`.

0.6. Decidir se o campo `autoridade` entra no frontmatter das fichas (níveis A, L, C, V e X). É uma decisão da autora; o modelo está no Template C do estudo Marvel/DC/Lucasfilm.

0.7. Registrar a limpeza pendente da v0 como itens `DEC-`, sem executar: linhas de teste no topo de sete contos, o epílogo completo que o `CLAUDE.md` ainda chama de placeholder e os 5 estados do Bomi Veh no `CLAUDE.md` contra 6 na bíblia (D-09).

**Método:** Lucasfilm (Holocron e corte *Legends*: nada se apaga, tudo recebe nível) e Riot (reboot controlado: declarar o que muda, por quê e o que fica como versão anterior), em `metodologias/marvel-dc-lucasfilm-weta-avatar.md` e `metodologias/dreamworks-riot-arcane-sony.md`.

**Templates:** Template C, nível de autoridade (Holocron de Korú), em `marvel-dc-lucasfilm-weta-avatar.md`; 6.6, sessão de notas (padrão Braintrust), em `pixar-disney-imagineering.md`, para registrar a primeira rodada de decisões.

**Entregável:** fichas `DEC-` para cada pendência, regra de numeração de IDs, tabela de equivalência de status e decisão ética aberta.

**Critério de pronto:** todo item D-xx e N-xx pendente tem uma ficha `DEC-` e nenhum ID é usado para dois conceitos.

**Perguntas para a autora**
- Qual regra resolve a colisão de IDs entre o registro e os inventários?
- O campo `autoridade` entra agora ou depois?
- A camada ancestral deve ser reconhecível como inspirada em algum povo, ou inteiramente de Korú?

---

## Fase 1: pilares e manifesto

**Objetivo:** ter um filtro curto que decida o que pertence a Korú antes de abrir dezenas de fichas.

**Passos**

1.1. Escrever a premissa em uma frase única (MAN-001 está reservado). O inventário da pasta 02 aponta duas versões da intenção central, "esquecemos" e "carregamos e lembramos", e nenhuma frase única na v0.

1.2. Preencher o documento de pilares: de 3 a 5 pilares, "O que Korú não é" e "Elementos deliberadamente fora do tema". Ficha `MAN-` em `02-manifesto-e-fundamentos/fichas/`.

1.3. Listar temas filosóficos e influências (lacunas do inventário 02: identidade, pertencimento, consentimento; influências literárias, visuais e filosóficas).

1.4. Acrescentar a linha "Serve aos pilares: P1, P3" ao corpo de toda ficha nova, como sugere o estudo de jogos.

1.5. Testar a premissa por extrapolação (Okungbowa, *Worldbuilding Through Extrapolation*, no acervo `cinema-literatura-teoria.md`): partir de "a memória tem peso físico" e listar dez consequências, uma por pasta.

1.6. Exploração visual paralela: montar de 6 a 12 image boards sem exigir coerência com a história, em `13-biblia-visual/image-boards/`, cada um com uma linha datada no diário. Boards que contradizem a bíblia ficam em `exploracao`, não são apagados.

**Método:** documento de pilares (Max Pears, prática de indústria) e world bible reconstituída, em `jogos-mundo-sensorial.md`; image board de Ghibli, em `ghibli-laika-autoral.md`.

**Templates:** Template 1, documento de pilares de Korú, em `jogos-mundo-sensorial.md`; Template A, image board de Korú, em `ghibli-laika-autoral.md`.

**Entregável:** ficha `MAN-` de premissa e ficha `MAN-` de pilares, ambas em `em-desenvolvimento`; primeira leva de image boards.

**Critério de pronto:** a premissa cabe em uma frase; cada pilar consegue cortar pelo menos uma ideia da v0 ou do ebook; a autora aprovou os pilares (fase 9).

**Perguntas para a autora**
- Qual versão da intenção central vale: "esquecemos" ou "carregamos e lembramos"?
- Quais são os 3 a 5 pilares, e o que fica deliberadamente fora?
- Quais temas além de memória, luto e velocidade entram no manifesto?

---

## Fase 2: regras do mundo, física da memória e luz

**Objetivo:** reescrever a física de Korú como regras com origem e consequência em cascata, já que toda decisão física se desdobra em ecologia, sociedade, visual e narrativa.

**Passos**

2.1. Reescrever cada regra física como ficha `COS-` no formato regra → origem → consequência (física, ecologia, sociedade, visual, narrativa) → quebra do acordo → uso dramático. Ordem sugerida: Akwu, luz (Oru, Temu e Limiar), estados do Bomi Veh, Ngurui e Zoeji.

2.2. Separar, nas 13 regras, o que é acordo com o mundo e o que é declaração de física. O inventário 11 aponta que a própria v0 descreve a R11 como "declaração de física, não de lei". Cada regra nova pede fundamento e consequência de quebra, como exige o `CLAUDE.md`.

2.3. Criar a ficha `COS-` "Regime de luz por ciclo": o que acontece com a flora quando a luz Oru vira Temu (passo do estudo Avatar, seção 7.5).

2.4. Preencher as lacunas estruturais do inventário 03: forma e topologia da câmara, período e amplitude do Ngurui, unidade de medida do Zoeji ("ciclo" sem conversão).

2.5. Derivar a regra de imagem de cada luz a partir da física (princípio Spider-Verse: o estilo vem do mundo). Oru e Temu iluminam; a Luz Limiar altera frequência e não ilumina, então não pode ser desenhada como brilho. Fichas `VIS-` em `13-biblia-visual/fichas/`, com `depende-de` apontando para as fichas `COS-`.

2.6. Criar a ficha `VIS-` "Luz motivada" (lição DreamWorks): toda imagem declara a fonte, seja o teto do Akwu, a redistribuição lateral dos Ariku ou a fosforescência horizontal do Bomi Veh.

2.7. Aplicar o teste Monsters, Inc. a cada propriedade física: que economia, ofício ou rotina nasce disso? As respostas entram como perguntas abertas nas fichas e alimentam a fase 5.

2.8. Abrir em `20-canone-e-decisoes` uma lista de segredos de autor: causas que nunca entram no texto (por exemplo, o estado de Oruku, coerente com a regra de que ele só aparece como rastro).

**Método:** regras do mundo da Pixar (padrão Coco e Inside Out), em `pixar-disney-imagineering.md`; regras de estilo por mundo (Spider-Verse) e luz motivada (DreamWorks), em `dreamworks-riot-arcane-sony.md`; método Holt e Pandora, em `marvel-dc-lucasfilm-weta-avatar.md`; mistério preservado (Flow), em `ghibli-laika-autoral.md`.

**Templates:** 6.2, ficha de regra do mundo, em `pixar-disney-imagineering.md`; 6.3, bíblia de estilo por luz, em `dreamworks-riot-arcane-sony.md`.

**Entregável:** fichas `COS-` das regras centrais, três fichas `VIS-` de regra de imagem (Oru, Temu e Limiar), a ficha "Luz motivada" e a lista de segredos de autor.

**Critério de pronto:** cada regra tem consequência registrada nos cinco níveis da cascata; nenhuma regra contradiz as invioláveis (luz do teto, Oruku só como rastro); D-09 está decidida ou explicitamente adiada com hipóteses coexistindo.

**Perguntas para a autora**
- O Bomi Veh tem 5 ou 6 estados (D-09), e "saturado sem rota" é estado ou categoria (N-08)?
- O Bomi Veh "soa" (sinestesia canto-imagem) ou é só visual?
- Quanto mede o Akwu, e qual é o período do Ngurui?
- Quais regras são acordo e quais são física?

---

## Fase 3: geografia, clima, ecossistemas e regiões

**Objetivo:** transformar a física em lugares, ciclos e redes ecológicas, com a região como unidade que liga o mundo.

**Passos**

3.1. Fixar a escala: altura do teto, tamanho de Ikwe, distâncias e tempos de travessia entre Orunjó, Rimba Ngozi e Bomi-Weh (lacunas do inventário 04).

3.2. Abrir uma ficha por região. Escolher um modelo-base e puxar campos dos outros: a ficha de região Riot (ponte entre 04, 08, 09, 12 e 13), a bíblia de região ou locação de Beachler (referência geológica real, linha do tempo do lugar, história de cada elemento marcante) ou a ficha de região e bioma do estudo de jogos (pergunta-núcleo, ecologia, cor, ruína e memória). Fichas `GEO-` em `04-geografia-e-cartografia/fichas/`.

3.3. Declarar a tensão de cada região em uma linha ligada à física da memória, no formato Riot (exemplo do estudo: "lembrar demais endurece / esquecer libera, mas apaga").

3.4. Montar a tabela de contraste Oru/Temu no modelo Piltover e Zaun de *Arcane*: posição, luz, paleta, materiais, ar e sons, e o que acontece com quem atravessa.

3.5. Clima: fichas `CLI-` que distinguem os Asa (estados afetivos) da meteorologia e respondem às lacunas do inventário 05 (o que move o ar numa câmara fechada, de onde vem a chuva do Rimbi, se existe temperatura medida).

3.6. Ecossistemas: toda ficha `ECO-` responde às perguntas da ecologia de filtro de *Nausicaä*: o que este sistema limpa, processa ou guarda, e quem o confunde com ameaça? Também responder às lacunas de nicho, simbiose e competição do inventário 06.

3.7. Planejar uma observação de campo real (floresta, gruta ou campo) com dossiê `REF-` em `01-pesquisa-e-referencias/`, registrando o detalhe que só quem esteve lá sabe e a paleta tirada do campo.

3.8. Definir para cada região um marco visual e uma transição desenhada para a vizinha (piso, vegetação, luz do teto), pelo princípio de *wienie* do Imagineering.

**Método:** Riot (região como unidade) e Fortiche (contraste estrutural), em `dreamworks-riot-arcane-sony.md`; Beachler (location bible), em `marvel-dc-lucasfilm-weta-avatar.md`; ecologia de áreas (Supergiant, Team Cherry, Moon Studios), em `jogos-mundo-sensorial.md`; ecologia de filtro e pesquisa de locação (Ghibli), em `ghibli-laika-autoral.md`; research trips (Pixar) e Imagineering, em `pixar-disney-imagineering.md`.

**Templates:** 6.1, ficha de região (estilo Riot), em `dreamworks-riot-arcane-sony.md`; Template B, bíblia de região ou locação, em `marvel-dc-lucasfilm-weta-avatar.md`; Template 5, ficha de região e bioma, em `jogos-mundo-sensorial.md`; Template D, campanha de observação de campo, em `ghibli-laika-autoral.md`; 6.4, dossiê de pesquisa de campo, em `pixar-disney-imagineering.md`.

**Entregável:** fichas `GEO-`, `CLI-` e `ECO-` por região, tabela de contraste Oru/Temu e pelo menos um dossiê de campo.

**Critério de pronto:** cada região tem tensão, luz dominante, estado do Bomi Veh, marco visual e transição; a ordem e os nomes dos Asa estão decididos (N-01).

**Perguntas para a autora**
- Qual modelo de ficha de região vira o padrão de Korú?
- Os Asa se chamam Mwanga, Rimbi, Temu e Nkosi, e "Oru" é só tipo de luz (N-01)?
- Que lugar real serve de referência geológica a cada região?

---

## Fase 4: seres e povos

**Objetivo:** descrever cada forma de vida por mecanismo físico, e não por poder, e cada povo pelo corpo quadrúpede sem mãos.

**Passos**

4.1. Classificar as espécies pela relação com o Bomi Veh e com a luz, no modelo do Book of Dragons (exemplo de classes do estudo: processadoras, densas, filtradoras e limiares). Fichas `BIO-` em `07-herbario-e-bestiario/fichas/`.

4.2. Preencher, para cada espécie, o tripé de Holt (base terrestre, exagero e gancho) e a relação com a luz do teto. Em Korú os seres filtram e respondem à luz, não a produzem; a exceção é a fosforescência do Bomi Veh, que é eco horizontal.

4.3. Responder às lacunas do inventário 07: outras plantas além de Bomi Veh e Ariku, origem do Kanda, morfologia e reprodução do Bomi Veh, e de que as plantas vivem.

4.4. Abrir a bíblia de cada povo (Azuri, Onkweri e os demais seres do inventário 08) com a seção "Corpo e adorno (quadrúpede, sem mãos)": contato pela testa ou pelo focinho; marca de Isilo-Ori na testa e nas bordas dos olhos; arnês e manto possíveis, anel de dedo e objeto segurado na mão inexistentes. Fichas `POV-`.

4.5. Registrar a escala relativa de cada ser e o que ela implica (quem vê quem, quem pisa em quem), na lição de *La Planète Sauvage*.

4.6. Montar para cada povo um inventário de sinais corporais e sonoros que funcionem sem tradução, testado numa cena muda (lição de *Flow*), com uma referência sonora de animal real registrada também na pasta 10.

4.7. Dar a cada criatura uma cena-assinatura que a apresente só por ação, sem texto explicativo.

4.8. Aplicar o corte de espécies (lição de *Boxtrolls*): se uma obra tem espécies demais e fica oca, focar em uma.

**Método:** Book of Dragons (DreamWorks), em `dreamworks-riot-arcane-sony.md`; Pandorapedia e método de Jodie Holt, Beachler, Carter e Weta, em `marvel-dc-lucasfilm-weta-avatar.md`; Laloux/Topor, Flow e LAIKA, em `ghibli-laika-autoral.md`; ecologia gera sociedade (*Zootopia*), em `pixar-disney-imagineering.md`.

**Templates:** 6.2, ficha de espécie (estilo Book of Dragons), em `dreamworks-riot-arcane-sony.md`; Template D, verbete de espécie (Pandorapedia e método Holt), e Template A, bíblia de povo com dossiê material, em `marvel-dc-lucasfilm-weta-avatar.md`.

**Entregável:** fichas `BIO-` por classe e espécie, fichas `POV-` por povo, inventário de sinais e uma cena muda de teste.

**Critério de pronto:** nenhuma ficha descreve habilidade sem mecanismo físico; nenhum povo usa mão, palma ou bolso (Kairo é a única exceção registrada na bíblia, por ser humana); a percepção de cada povo está descrita.

**Perguntas para a autora**
- Temiku tem origem só de evento, ou estava presente como filha aos 7 ciclos (D-04)?
- Ubomi-chi e Ariku têm identidade individual? Os Nkosi-ha têm consciência?
- Kairo pertence à Era V ou à Era VI (pontas-soltas)?

---

## Fase 5: cultura, língua, história e sociedade

**Objetivo:** fazer da cultura uma interface da física da memória, e não um ornamento importado, com origem documentada de cada traço.

**Passos**

5.1. Escrever as práticas culturais como fichas com efeito físico: nascimento, nomeação, morte, luto e oferendas ao Bomi Veh. Pergunta-guia do estudo: quando um Azuri lembra em grupo, o que muda no substrato e na luz? Fichas `CUL-`.

5.2. Montar a tabela de material por povo (lição Weta) e um motivo recorrente para Azuri e Onkweri. Os materiais vêm de processos que um quadrúpede faz: moldar com chifre, depositar, morder, trançar com a boca, deixar o Bomi Veh solidificar sobre uma forma (lista do estudo, marcada "a validar pela autora").

5.3. Preencher o brief de língua em `10-linguistica-e-nomenclaturas/fichas/` (com o próximo ID livre, já que LING-001 está reservado para "Korú" no inventário): restrições, inventário, léxico semente e fonotática por povo. Considerar a estrutura de nomeação por circunstância descrita no relatório sensorial, sem usar nomes reais.

5.4. Formar o conselho de cultura e registrar cada consulta (o que foi enviado, respostas, vetos e também os "não precisa ser tão cauteloso").

5.5. Criar no registro de cânone a coluna "inspiração / distância tomada" por termo e símbolo, no estilo da bíblia de Beachler.

5.6. História: fichas `HIS-` com duração das Eras, mito de origem, versões contraditórias e separação entre história factual, mito e crença interna. Distinguir o mito de fundo (o que o público não vive) do que é vivido em cena.

5.7. Sociedade: fichas `SOC-` com o teste *Zootopia* aplicado (portas, ferramentas, escrita, mobiliário e cumprimento desenhados para o corpo) e as lacunas do inventário 12 (escassez, troca, trabalho, governança, conflito).

5.8. Auditar a bíblia pelas oito infraestruturas de Wolf, que o relatório indica como teste de profundidade (língua, mitologia e filosofia são as que mais ficam rasas).

**Método:** Laloux/Topor (prática cultural que é física) e Cartoon Saloon (fonte primária antes de estilo), em `ghibli-laika-autoral.md`; Story Trust e cultural trusts (*Moana*, *Raya*) e teste *Zootopia*, em `pixar-disney-imagineering.md`; Cameron e Frommer (brief de língua) e Weta, em `marvel-dc-lucasfilm-weta-avatar.md`; camada ancestral e lista ética, em `reports/Estado da arte em worldbuilding sensorial.md` e nas notas `ancestralidade-africana.md` e `ancestralidade-indigena.md`.

**Templates:** Template G, ficha de prática cultural com efeito físico, em `ghibli-laika-autoral.md`; 6.3, registro do conselho de cultura, em `pixar-disney-imagineering.md`; Template E, brief de língua, em `marvel-dc-lucasfilm-weta-avatar.md`.

**Entregável:** fichas `CUL-`, `LING-`, `HIS-` e `SOC-`, brief de língua, primeiro registro de consulta cultural e coluna de distância tomada no registro.

**Critério de pronto:** todo termo de origem real aponta a fonte e diz se é sagrado; nenhum termo sagrado virou palavra comum sem decisão registrada; nenhum povo é colagem de várias culturas (regra Carter).

**Perguntas para a autora**
- Qual via ética vale: sistema inventado ou citação com consulta?
- O que acontece com os termos sagrados já em uso (Ori, Isilo-Ori, Chi, Nyame, Orunjó)?
- A "raiz Korú" é uma língua ficcional com fonotática ou só um rótulo?
- A leitura de "Planeta dos abultres" como *La Planète Sauvage* está correta?

---

## Fase 6: bíblia visual, ambientes e color script

**Objetivo:** consolidar a linguagem visual de Korú a partir das regras e dos lugares já definidos, com imagens de referência que valham mais que texto.

**Passos**

6.1. Escolher de 3 a 5 pinturas-mestre (lição McQuarrie), como a luz Oru no teto, o Bomi Veh vivo e um Azuri de perfil. Fichas `VIS-` de alta autoridade.

6.2. Montar a tabela de cor no estilo Yasuda, com sombra colorida em cada estado do Bomi Veh (a sombra do Bomi Veh vivo é um lilás mais fundo, não cinza). Testar em koru-design a paleta proposta no relatório sensorial, que é sugestão e não cânone.

6.3. Definir um regime gráfico por luz (lição Cartoon Saloon): por exemplo, linha contínua e quente em Oru, fragmentada e fria em Temu, linha que vibra ou se desfaz em Limiar.

6.4. Fazer um art board por ambiente-chave sob Oru, Temu e Limiar, com a direção da luz indicada por seta de cima para os lados, nunca de baixo.

6.5. Fazer um color script por obra (livro e cada conto), com os três tipos de luz como eixo e os estados do Bomi Veh como camada de cor do chão, e a curva emocional correspondente.

6.6. Construir uma maquete física de um ambiente central do Akwu e iluminá-la de cima, com rebatedores laterais no lugar dos Ariku (lição LAIKA). A foto vai para `14-arquitetura-e-ambientes`.

6.7. Testar silhuetas de chifres em miniatura, caso o estilo siga sem contorno preto (o relatório registra o alerta de Mendoza sobre legibilidade).

6.8. Ambientes: fichas `ARQ-` com a pergunta "que história este lugar conta sem legenda?" e cenas "O que aconteceu aqui?", respondendo às lacunas do inventário 14 (planta de casa, escala de passagem, soluções para o Ngurui, como seres sem mãos abrem passagens).

6.9. A cada leva de pinturas, uma rodada de frame anotado (lição Deakins via DreamWorks): pintar por cima onde a luz deveria cair e o que deveria ficar no escuro.

**Método:** color script da Pixar e Imagineering (Korú como documentário), em `pixar-disney-imagineering.md`; Ghibli (art board, color design de Yasuda), LAIKA (maquete) e Cartoon Saloon (regimes de traço), em `ghibli-laika-autoral.md`; GRIS e Journey (cor como progressão) e narrativa ambiental de Smith e Worch, em `jogos-mundo-sensorial.md`; Fortiche (luz pintada na superfície, FX à mão) e Lucasfilm (pinturas-mestre), nos respectivos estudos.

**Templates:** 6.1, color script de Korú, em `pixar-disney-imagineering.md`; Template 2, color script e curva emocional, em `jogos-mundo-sensorial.md`; Template C, tabela de color design, e Template F, guia de regimes gráficos, em `ghibli-laika-autoral.md`; Template 3, cena "O que aconteceu aqui?", em `jogos-mundo-sensorial.md`; 6.5, ficha de objeto-história e região, em `pixar-disney-imagineering.md`.

**Entregável:** pinturas-mestre, tabela de cor, guia de regimes gráficos, art boards por ambiente, color script por obra e fichas `ARQ-`.

**Critério de pronto:** cada imagem declara a fonte de luz; o azul-frio é usado só onde a bíblia permite (Amara, Oruku e Temiku); cada fundo cita espécies nomeadas (`BIO-`); a peça final é comparada lado a lado com o conceito aprovado (lição *The Wild Robot*).

**Perguntas para a autora**
- O luto segue uma regra de cor tipo GRIS (um estado, uma cor), ou fica fora disso?
- A luz do teto será pintada (mais barata, estilo NEVA) ou calculada (estilo Klaus)?
- Qual é a gramática de formas: geométrica, orgânica ou mista?

---

## Fase 7: personagens e artefatos

**Objetivo:** ancorar cada personagem num lugar, numa tensão e num corpo sem mãos, e fazer de cada objeto um portador de memória.

**Passos**

7.1. Ligar cada personagem principal a uma região de origem e a uma posição frente à tensão dela (concorda, rompe, é exceção). Temiku é o caso-limite: origem de evento, não de lugar, registrada como exceção formal.

7.2. Montar a biblioteca de expressão sem mãos em duas metades, fronte (testa, chifres, bordas dos olhos, marca de Isilo-Ori) e focinho, com combinações aprovadas e gestos de contato. Fichas `PER-` em `15-personagens/fichas/`.

7.3. Fazer o color design por personagem e por luz, com a regra de trânsito: Temiku leva o azul-frio de Oruku em qualquer ambiente, mas é iluminada pela luz local; sob luz baixa a textura Onkweri endurece, sob luz alta a imagem começa a se dissolver.

7.4. Preencher as lacunas do inventário 15: desejo, necessidade, medo e contradição de Obaru, Kemdi e Temi; matriz de relações; idades.

7.5. Artefatos: fichas `ART-` com descrição de item curta (no máximo 4 linhas, estilo FromSoftware), objeto-história (quem usou, como foi gasto, consertado e marcado) e o modelo dos potes de Macha (onde uma memória pode ser guardada no Bomi Veh e o que custa retirá-la).

7.6. Fazer artefatos antigos e recentes do mesmo povo diferirem de modo legível (lição Weta), ligando as pastas 11 e 16.

7.7. Ao fechar um personagem ou uma região, escrever o registro de bastidor por disciplina (mundo, forma, luz e cor, som, texto, o que foi descartado e por quê).

**Método:** Riot (personagem ancora região), Spider-Verse (regra de trânsito, emoção dentro da regra), em `dreamworks-riot-arcane-sony.md`; LAIKA (expressão em duas metades) e Cartoon Saloon (memória como objeto), em `ghibli-laika-autoral.md`; FromSoftware (lore fragmentado), em `jogos-mundo-sensorial.md`; Rohde (objeto-história), em `pixar-disney-imagineering.md`; Weta (estilo por era), em `marvel-dc-lucasfilm-weta-avatar.md`.

**Templates:** Template E, ficha de expressão sem mãos, e Template C, tabela de color design, em `ghibli-laika-autoral.md`; Template 4, artefato como fragmento de lore, em `jogos-mundo-sensorial.md`; 6.5, ficha de objeto-história, em `pixar-disney-imagineering.md`; 6.5, registro de bastidor, em `dreamworks-riot-arcane-sony.md`.

**Entregável:** fichas `PER-` com biblioteca de expressão e color design, fichas `ART-` e registros de bastidor em `00-diario-de-criacao`.

**Critério de pronto:** todo personagem tem região e tensão; nenhuma ficha usa mão, palma ou bolso em Azuri e Onkweri; Oruku aparece só como rastro.

**Perguntas para a autora**
- Onde fica a pedra de Amara (pescoço, bolso ou flanco), e ela é morna ou fria (N-04)?
- Qual é a cronologia de Kemi (D-16) e a idade de Kemdi no convívio com Temiku (N-03)?
- Pano quente aos 4 ou aos 5 ciclos (N-05); chegada a Orunjó aos 6 ou aos 7 (N-09)?

---

## Fase 8: histórias, sequências e obras

**Objetivo:** levar o mundo para obras, testando a coerência em cena e escolhendo o formato que a história pedir.

**Passos**

8.1. Escrever o plano de fases das obras em `19-livros-hqs-e-outras-obras/plano-de-fases.md`: obra, formato, fichas aprovadas de que depende e se o texto está aprovado. Regras do template: nenhuma data sem texto aprovado; o final da obra principal registrado como `DEC-` antes dos contos.

8.2. Montar o mapa de conhecimento em `17-historias-e-roteiros/mapa-de-conhecimento.md`: ordens de leitura possíveis, mistérios pequenos e um mistério central nunca respondido por inteiro.

8.3. Fazer um reel por capítulo e por conto em `18-storyboards-e-sequencias` (miniaturas ou frases-chave por cena, com duração estimada), versionado como `SEQ-xxx-reel-v1`, `v2`.

8.4. Fazer o color script de capítulo antes de escrever ou ilustrar, com luz do teto, estado do Bomi Veh, emoção no corpo e no espaço e estado de Temiku.

8.5. Para cada sequência, uma folha de e-konte com a coluna de tempo, que obriga a decidir onde fica o *ma*. Para sequências difíceis, previs em Blender (blocos simples, luz do teto via EEVEE) antes do e-konte.

8.6. Fazer leitura de teste dos contos (versão Korú do playtest emocional): anotar onde o leitor parou, se emocionou ou se perdeu.

8.7. Registrar para cada obra uma única referência-pedra-de-toque (lição *Kubo*), que passa pela revisão ética quando vier de culturas africanas ou indígenas.

8.8. Tratar as violações de texto da v0 como decisões `DEC-` para a versão nova: pedra "no bolso" (`capitulo-11`, `capitulo-12`), Oruku visual (`capitulo-01` e o conto de Oruku inteiro) e "sol" (`conto-temi`).

**Método:** reels e Braintrust (Pixar), em `pixar-disney-imagineering.md`; color script de capítulo (Arcane e DreamWorks), em `dreamworks-riot-arcane-sony.md`; e-konte e *ma* (Ghibli) e previs 3D (*Flow*), em `ghibli-laika-autoral.md`; Outer Wilds e thatgamecompany, em `jogos-mundo-sensorial.md`; plano de fases (Feige e Gunn), em `marvel-dc-lucasfilm-weta-avatar.md`.

**Templates:** Template F, plano de fases das obras, em `marvel-dc-lucasfilm-weta-avatar.md`; Template 6, mapa de conhecimento, em `jogos-mundo-sensorial.md`; 6.4, color script de capítulo, em `dreamworks-riot-arcane-sony.md`; Template B, folha de e-konte, e Template H, plano de sequência sem palavras, em `ghibli-laika-autoral.md`.

**Entregável:** plano de fases, mapa de conhecimento, reels versionados, color scripts de capítulo e fichas `SEQ-` e `OBR-`.

**Critério de pronto:** cada obra só depende de fichas aprovadas; cada sequência longa tem ao menos um corte de pausa com duração; as violações da v0 têm decisão registrada.

**Perguntas para a autora**
- A convocação acontece no Asa Rimbi ou no Asa Temu (D-18)?
- O final do conto de Amara sugere nascimento imediato (D-19)?
- Qual das três saídas de Oruku vale, e o conto de Oruku se mantém (N-02)?
- A chegada de Kairo é semanas antes ou horas depois da restauração (N-07)?
- Há interesse em versão jogável ou animada, além do livro e dos contos?

---

## Fase 9: cânone e publicação

**Objetivo:** fechar cada ficha com revisão, aprovação e registro, e decidir o que vai ao site.

**Passos**

9.1. Rodar a revisão de coerência em 6 itens do `SISTEMA-DE-DESENVOLVIMENTO.md`, acrescentando a linha "Serve aos pilares" e o mandamento 8 de Sklar ("evite contradições") como checagem final.

9.2. Pedir ao bible-keeper uma revisão cruzada antes de qualquer conto sair de `exploracao` (versão Korú da revisão de roteiristas da BioWare). Ele aponta conflitos, nunca aprova.

9.3. Para fichas `CUL-`, `POV-` e `LING-` com inspiração africana ou indígena, aplicar a revisão de representação antes do cânone, com leitura de alguém da cultura de origem sempre que possível.

9.4. Aprovar seguindo o sistema: status `canone-aprovado` com data, linha no `registro-de-canone.md`, `publicar: true` só se a autora quiser e commit "canon(ID): resumo".

9.5. Arquivar com justificativa o que a revisão descartar (corte *Legends*). Explorações visuais descartadas em 13 e 16 formam o banco de designs não usados.

9.6. Marcar como resolvido em `divergencias-para-decidir.md` cada D-xx que uma ficha resolver, com link.

9.7. Antes de qualquer publicação, leitura sensível remunerada e creditada (especialista iorubá, igbo ou akan, casa de candomblé para o contexto brasileiro e consultoria indígena, conforme o relatório). Um leitor não vale por toda uma comunidade.

**Método:** Holocron, Story Group e corte *Legends* (Lucasfilm), em `marvel-dc-lucasfilm-weta-avatar.md`; guardião do cânone e apócrifo (Bungie e 343), em `jogos-mundo-sensorial.md`; Riot Unidos (revisão de representação), em `dreamworks-riot-arcane-sony.md`; mandamentos de Sklar, em `pixar-disney-imagineering.md`.

**Templates:** Template C, nível de autoridade, em `marvel-dc-lucasfilm-weta-avatar.md`; 6.6, sessão de notas, e 6.3, registro do conselho de cultura, em `pixar-disney-imagineering.md`.

**Entregável:** fichas aprovadas, registro de cânone atualizado e site com as fichas `publicar: true`.

**Critério de pronto:** toda ficha publicada é `canone-aprovado`; toda divergência resolvida aponta para a ficha; nada foi apagado.

**Perguntas para a autora**
- O site deve funcionar como "acesso antecipado" do mundo? (O estudo de jogos marca a ideia como sugestão, não prática verificada.)
- Que cânone fica privado (spoilers, bastidores, segredos de autor)?

---

## Rituais contínuos

| Ritual | Origem | Como funciona em Korú | Onde registrar | Template |
|---|---|---|---|---|
| Sessão de notas | Braintrust (Pixar), Story Trust (Disney) | A cada versão de capítulo, reel ou leva visual. As notas dizem o que falta, sem prescrever solução, e não obrigam: a autora decide. | `20-canone-e-decisoes/notas/` | 6.6, `pixar-disney-imagineering.md` |
| Níveis de autoridade | Holocron (Lucasfilm) | A (decisão registrada), L (está no livro), C (ficha aprovada fora do livro), V (v0 e rascunhos, vale se não contradiz), X (arquivada ou paralela). O nível mais alto vence; conflito vira D-xx. | Frontmatter, se a autora adotar | Template C, `marvel-dc-lucasfilm-weta-avatar.md` |
| Conselho de cultura | Oceanic Story Trust (Disney), Riot Unidos, Never Alone | Consulta registrada a cada termo, símbolo ou prática de inspiração real; registra vetos e liberações. | `09`, `10` e `20` | 6.3, `pixar-disney-imagineering.md` |
| Revisão ética | Relatório sensorial | Item 4 da revisão de coerência: fonte, sagrado ou não e distância tomada. Sem imagem gerada por IA a partir de grafismos indígenas ou africanos (sugestão do relatório). | Coluna no registro de cânone | Lista em `reports/Estado da arte em worldbuilding sensorial.md` |
| Diário | Guia mestre | Pergunta, fontes, hipóteses, descobertas e próxima curiosidade, sem frequência obrigatória. | `00-diario-de-criacao/` | `modelo-diario.md` |
| Registro de bastidor | Champion Insights (Riot), *Bridging the Rift* | Ao fechar personagem, região ou peça: um parágrafo por disciplina. | `00-diario-de-criacao/` | 6.5, `dreamworks-riot-arcane-sony.md` |
| Leitura de teste | Playtest emocional (thatgamecompany) | Leitores anotam onde pararam, se emocionaram ou se perderam. | `17-historias-e-roteiros/` | Sem template |

---

## Primeira semana

Sete passos pequenos; nenhum aprova nada sozinho.

1. **Abrir o diário.** Copiar `00-diario-de-criacao/modelo-diario.md` para uma entrada datada e escrever a pergunta da semana.
2. **Ler as pendências.** Ler o painel de `17-historias-e-roteiros/pontas-soltas.md` e abrir uma ficha `DEC-` só para D-09 (5 ou 6 estados do Bomi Veh), que trava as fases 2, 3 e 6.
3. **Reconciliar IDs.** Listar as colisões entre o registro de cânone e os inventários e escrever uma regra de numeração (passo 0.3).
4. **Abrir a decisão ética.** Criar a ficha `DEC-` com as duas vias (inventada ou citação) e a lista de termos (passo 0.5), sem decidir.
5. **Escrever a premissa.** Rascunhar a premissa em uma frase e de 3 a 5 pilares com o Template 1 de `jogos-mundo-sensorial.md`, em `exploracao`.
6. **Fazer um image board.** Esboçar um mesmo lugar sob Oru e sob Temu (primeira exploração sugerida pelo guia mestre) com o Template A de `ghibli-laika-autoral.md`, com a luz vindo do teto.
7. **Primeira sessão de notas.** Revisar o que foi feito com o template 6.6 de `pixar-disney-imagineering.md` e registrar só as decisões que a autora quiser tomar.

---

## Mapa de templates

Os 31 templates dos cinco estudos. Caminhos relativos a `criacao/01-pesquisa-e-referencias/metodologias/`.

| Template | Origem (arquivo) | Pasta de Korú | Quando usar |
|---|---|---|---|
| 6.1 Color script de Korú | `pixar-disney-imagineering.md` | 13 (`VIS-`) | Fase 6, um por obra |
| 6.2 Ficha de regra do mundo | `pixar-disney-imagineering.md` | 03 (`COS-`) | Fase 2, cada regra |
| 6.3 Registro do conselho de cultura | `pixar-disney-imagineering.md` | 09 (`CUL-`) | Fase 5 e ritual contínuo |
| 6.4 Dossiê de pesquisa de campo | `pixar-disney-imagineering.md` | 01 (`REF-`) | Fases 3 e 5, cada referência cultural ou natural |
| 6.5 Ficha de objeto-história e região | `pixar-disney-imagineering.md` | 16 (`ART-`) ou 14 (`ARQ-`) | Fases 6 e 7 |
| 6.6 Sessão de notas | `pixar-disney-imagineering.md` | 20 (`DEC-`) | Ritual contínuo |
| 6.1 Ficha de região (Riot) | `dreamworks-riot-arcane-sony.md` | 04, ligada a 05, 08, 09, 12, 13, 14 | Fase 3 |
| 6.2 Ficha de espécie (Book of Dragons) | `dreamworks-riot-arcane-sony.md` | 07 (`BIO-`) | Fase 4 |
| 6.3 Bíblia de estilo por luz (Spider-Verse) | `dreamworks-riot-arcane-sony.md` | 13 (`VIS-`) | Fase 2, uma por luz |
| 6.4 Color script de capítulo | `dreamworks-riot-arcane-sony.md` | 17 a 19 | Fase 8, antes de escrever ou ilustrar |
| 6.5 Registro de bastidor (Champion Insights) | `dreamworks-riot-arcane-sony.md` | 00 (`DIA-`) | Ao fechar personagem, região ou peça |
| A Image board | `ghibli-laika-autoral.md` | 13 (`VIS-`) | Fases 1 e 6 |
| B Folha de e-konte | `ghibli-laika-autoral.md` | 18 (`SEQ-`) | Fase 8 |
| C Tabela de color design | `ghibli-laika-autoral.md` | 13 (`VIS-`) | Fases 6 e 7 |
| D Campanha de observação de campo | `ghibli-laika-autoral.md` | 01 (`REF-`) | Fase 3 |
| E Ficha de expressão sem mãos | `ghibli-laika-autoral.md` | 15 (`PER-`) | Fase 7 |
| F Guia de regimes gráficos | `ghibli-laika-autoral.md` | 13 (`VIS-`) | Fase 6 |
| G Ficha de prática cultural com efeito físico | `ghibli-laika-autoral.md` | 09 (`CUL-`) | Fase 5 |
| H Plano de sequência sem palavras (previs 3D) | `ghibli-laika-autoral.md` | 18 (`SEQ-`) | Fase 8, sequências difíceis |
| 1 Documento de pilares | `jogos-mundo-sensorial.md` | 02 (`MAN-`) | Fase 1 |
| 2 Color script e curva emocional | `jogos-mundo-sensorial.md` | 13 (`VIS-`) | Fase 6 |
| 3 Cena "O que aconteceu aqui?" | `jogos-mundo-sensorial.md` | 14 (`ARQ-`) | Fase 6 |
| 4 Artefato como fragmento de lore | `jogos-mundo-sensorial.md` | 16 (`ART-`) | Fase 7 |
| 5 Ficha de região e bioma | `jogos-mundo-sensorial.md` | 06 (`ECO-`) | Fase 3 |
| 6 Mapa de conhecimento | `jogos-mundo-sensorial.md` | 17 | Fase 8 |
| A Bíblia de povo com dossiê material | `marvel-dc-lucasfilm-weta-avatar.md` | 08 (`POV-`) | Fase 4 |
| B Bíblia de região ou locação | `marvel-dc-lucasfilm-weta-avatar.md` | 04 (`GEO-`) | Fase 3 |
| C Nível de autoridade (Holocron) | `marvel-dc-lucasfilm-weta-avatar.md` | 20 e frontmatter | Fase 0 e ritual contínuo |
| D Verbete de espécie (Pandorapedia e Holt) | `marvel-dc-lucasfilm-weta-avatar.md` | 07 (`BIO-`) | Fase 4 |
| E Brief de língua | `marvel-dc-lucasfilm-weta-avatar.md` | 10 (`LING-`) | Fase 5 |
| F Plano de fases das obras | `marvel-dc-lucasfilm-weta-avatar.md` | 19 | Fase 8 |

Onde há modelos sobrepostos (região, color script, espécie), a autora escolhe um como base e puxa campos dos outros.

---

## Decisões em aberto

Nenhuma decisão foi tomada neste roteiro. As linhas indicam a fase que cada pendência trava. As opções de correção estão em `17-historias-e-roteiros/pontas-soltas.md`.

| ID ou pergunta | Tema | Fonte | Trava a fase |
|---|---|---|---|
| D-04 | Origem de Temiku: sem pais, nascida da dissolução, ou presente como filha aos 5 a 7 ciclos | `divergencias-para-decidir.md`, `pontas-soltas.md` | 4, 7 e 8 |
| D-09 | Estados do Bomi Veh: 6 na bíblia, 5 no `CLAUDE.md` | idem | 2, 3 e 6 |
| D-16 | Cronologia de Kemi (20, 15, 9 anos, "décadas") | idem | 7 e 8 |
| D-18 | Convocação no Asa Rimbi ou no Asa Temu | idem | 8 |
| D-19 | Final do conto de Amara sugere nascimento imediato | idem | 8 |
| Kairo | Era V ou Era VI | `pontas-soltas.md` | 4 (história, fase 5) |
| N-01 | Nome e ordem dos Asa ("Asa Oru" x Mwanga) | `pontas-soltas.md` | 3 e 5 |
| N-02 | Oruku: três saídas e aparição visual | idem | 2 e 8 |
| N-03 | Kemdi: 16 ciclos x 22 ciclos de convívio | idem | 7 |
| N-04 | Pedra de Amara: pescoço, bolso ou flanco; morna ou fria | idem | 7 e 8 |
| N-05 | Pano quente aos 4 ou aos 5 ciclos | idem | 7 |
| N-06 | Orike: "desde a Era III" x "anterior à Era III" | idem | 5 |
| N-07 | Chegada de Kairo: semanas antes ou horas depois | idem | 8 |
| N-08 | "Saturado sem rota" antes da Era V | idem | 2 |
| N-09 | Anos de Temiku em Orunjó (chegada aos 6 ou aos 7) | idem | 7 |
| Termos sagrados | Ori, Isilo-Ori, Chi, Nyame, Orunjó e demais termos a conferir | relatório sensorial, `divergencias-para-decidir.md` | 5, e todas as fichas que usam nomes |
| Sistema simbólico | Inventado ou citação de povos reais | relatório sensorial | 0 (aberta) e 5 (decidida) |
| Camada ancestral | Reconhecível como inspirada em algum povo, ou inteiramente de Korú | relatório sensorial | 4, 5 e 7 |
| *Planète Sauvage* | A leitura de "Planeta dos abultres" como *La Planète Sauvage* está correta? | relatório sensorial | 5 (uso do Template G como referência) |
| Cor do luto | Regra tipo GRIS (um estado, uma cor) ou fora disso | relatório sensorial | 6 |
| Som do Bomi Veh | Sinestesia canto-imagem ou só visual | relatório sensorial | 2 e 6 |
| Jogo ou animação | Interesse em versão jogável ou animada | relatório sensorial | 6 (custo de luz e trilha) e 8 |
| Luz pintada ou calculada | Estilo NEVA ou estilo Klaus | relatório sensorial | 6 |
| Premissa | "Esquecemos" ou "carregamos e lembramos" | inventário 02 | 1 |
| Campo `autoridade` | Adotar ou não os níveis do Holocron | estudo Marvel/DC/Lucasfilm | 0 e 9 |
| Numeração de IDs | Colisão entre o registro de cânone e os inventários | registro e inventários | 0 |

As demais D-xx foram resolvidas em 05/12/2026 (ver `registro-de-canone.md`).

---

## Lacunas da pesquisa a retomar

Itens [NV] ou não lidos nos estudos; usar com cautela até conferir.

- **Pixar e Disney:** Braintrust e *Creativity, Inc.* [NV]; *Elemental* e *Monsters, Inc.* de memória; world bible de Pandora [NV]; Colombian Cultural Trust de *Encanto* sem descrição.
- **DreamWorks, Riot e Arcane:** pilares de região e processo de campeão reconstruídos [NV]; color script de *Arcane* [NV]; *Bridging the Rift* não assistido.
- **Ghibli e autorais:** *Starting Point* e *Turning Point* não transcritos; dailies da LAIKA; datas de *La Planète Sauvage*; *Flow* em EEVEE [NV].
- **Jogos:** ordem de cores de GRIS em fonte única; slides de *Journey* e palestra de Outer Wilds não vistos.
- **Marvel, Lucasfilm e Avatar:** níveis do Holocron de memória [NV]; Wakanda bible e Pandorapedia só por fontes indiretas.
- **Ética:** Lei 13.123/2015 e Convenção 169 da OIT não verificadas; coincidências de Akwu, Azuri, Onkweri, Bomi Veh, Asa e Nkosi não conferidas.
- **Acervo:** 143 das 286 entradas estão [NV] (`01-pesquisa-e-referencias/acervo/README.md`).
- **Limite geral:** nenhuma fonte trata de quadrúpedes sem mãos ou de física da memória. Toda transferência para Korú é inferência e passa pela autora.
