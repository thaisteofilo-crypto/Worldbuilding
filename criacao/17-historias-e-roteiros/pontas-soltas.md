# Pontas soltas da v0

Análise de continuidade interna da v0 (05/12/2026). A bíblia da v0 (`v0/conteudo/biblia/`, `koru-bible-core.md`, `koru-ecosystem-briefing.md`) é a base; o ebook do Drive é secundário. Este documento só lê e propõe: nenhuma opção está escolhida, nada foi alterado no cânone nem na v0.

Convenções: caminhos relativos a `v0/conteudo/`, exceto a ficha `v0/design-de-personagem/temiku.md` e o `CLAUDE.md` da raiz. Linhas conferidas por Grep e Read nos arquivos atuais. Custos são estimativas por Grep (arquivos e passagens a revisar), não por leitura integral. Parte dos textos tem linhas de teste no topo ("TOAST", "TRANSITION TEST"), o que desloca a numeração em relação a edições futuras.

Parte 1 cobre as seis contradições pedidas (D-04, D-16, D-18, D-19, D-09, Kairo). Parte 2 lista pontas novas achadas na varredura (N-01 a N-09). Parte 3 é a linha do tempo de continuidade. Parte 4 conta as violações das regras invioláveis.

## Painel

| ID | Tema | Gravidade | Arquivos afetados (estimativa) |
|---|---|---|---|
| D-04 | Origem de Temiku: sem pais, nascida da dissolução x criança presente aos 5 a 7 ciclos | Alta | 8 a 9 |
| D-19 | Final do conto de Amara mostra nascimento imediato | Alta (mesma raiz de D-04) | 1 a 3 |
| D-16 | Kemi: 20, 15, 9 anos, "décadas"; morre no 15º ciclo x vive no 16º | Alta | 5 a 6 |
| D-18 | Convocação no Asa Rimbi x véspera no Asa Temu | Média | 1 a 3 |
| D-09 | Estados do Bomi Veh: 6 na bíblia, 5 no CLAUDE.md, numeração trocada em dois pontos | Média | 3 a 6 |
| Kairo | Era V x Era VI; chegada sem tempo hábil no cap. XII | Média | 2 a 3 |
| N-01 | Nome e ordem dos Asa (Asa Oru x Mwanga; Temu direto para Oru) | Média, sistêmica | 8 ou mais |
| N-02 | Oruku: três saídas diferentes e aparição visual | Alta | 3 |
| N-03 | Kemdi com 16 ciclos x 22 ciclos de convívio com Temiku | Média | 2 |
| N-04 | Pedra de Amara: pescoço, bolso e flanco; morna e fria | Média | 4 |
| N-05 | Pano quente aos 4 x aos 5 ciclos | Baixa | 1 a 2 |
| N-06 | Orike: "desde a Era III" e "anterior à Era III" | Baixa | 1 a 2 |
| N-07 | Chegada de Kairo: conto (semanas antes) x cap. XII (horas depois da restauração) | Média | 2 |
| N-08 | "Saturado sem rota" "reconhecido após a Era V" x uso no conto de Obaru | Baixa | 1 a 2 |
| N-09 | Anos de Temiku em Orunjó (16) x chegada aos 7 ciclos | Baixa | 1 |

## Parte 1: contradições internas pedidas

### D-04 Origem de Temiku

| Versão | Fonte | Trecho |
|---|---|---|
| Bíblia: sem pais, emerge depois | `biblia/parte-05-personagens.md:25` | "Temiku não nasceu biologicamente. Não tem pais no sentido que qualquer criatura de Korú entenderia." |
| | `biblia/parte-05-personagens.md:29` | "Temiku emergiu após a dissolução completa de Amara, no exato momento em que o limiar expulsou Oruku." |
| | `biblia/parte-05-personagens.md:32` | "Tem origem de evento." (repetido em `koru-ecosystem-briefing.md:556-565` e `koru-bible-core.md:80`) |
| Cap. I: testemunha aos 7 ciclos | `livro/capitulo-01.md:97` | "Temiku os viu primeiro. Sete ciclos, altura suficiente para olhar em linha reta para o galho" |
| | `livro/capitulo-01.md:101` | "sua mãe estava no chão da clareira, em silêncio, e Oruku estava parado a uma distância [...]" |
| Cap. I contradiz a si mesmo | `livro/capitulo-01.md:145` | "Ciclos depois, o Bomi Veh azul começou a tomar forma." (a forma que emerge do solo, depois da dissolução) |
| | `livro/capitulo-01.md:155` | "Ela pertence a um dia. A um instante de dissolução simultânea." |
| | `livro/capitulo-01.md:157` | "Aos sete ciclos, a única coisa que sabia era que havia um círculo azul onde a mãe havia sido" |
| Cap. II: criança com Amara viva | `livro/capitulo-02.md:15, 43, 55, 133` | Temiku aos 4, 5 e 6 ciclos com Amara; `:143` "Amara parecia menos. Não menor. Menos." |
| Conto de Amara: nasce na hora | `contos/conto-amara.md:188` | "Não foi gestação." |
| | `contos/conto-amara.md:190-192` | "Algo se ergueu de onde Amara havia estado. Pequeno." (sem chifres ainda, patas tremendo) |
| | `contos/conto-amara.md:198` | "A forma deu o primeiro passo." |
| Conto de Temiku | `contos/conto-temiku.md:27` | "Temiku tinha sete ciclos. Ficou onde estava." |
| Ficha | `v0/design-de-personagem/temiku.md:9-10` | Lista `conto-amara.md` ("emerge no final") e, na linha seguinte, `capitulo-01.md` ("presenciando a dissolução de Amara, 7 ciclos") |

Observações:

- A contradição existe dentro do cap. I (`:97-115` x `:139-157`), dentro da ficha (`:9` x `:10`) e entre o conto de Amara e o cap. II. Não é só bíblia contra livro.
- O peso emocional do livro depende da criança que viveu com Amara: `capitulo-11.md:20, 134` (o pano quente aos 5 ciclos é o que ela paga), `capitulo-10.md:69, 107, 123` e a pedra de Amara (`capitulo-09.md:128`). Amara aparece 35 vezes no cap. II, 16 no X, 10 no XI e 6 no IX.
- A regra "Se Oruku nunca tivesse permanecido, Temiku não existiria" (`parte-05:35`) vale em qualquer opção.
- Há um precedente interno para a defasagem: Amara "demorou sete ciclos entre a coagulação e o primeiro passo" (`capitulo-01.md:23`).

Opções de resolução (sem escolha):

| Opção | O que muda | Custo | Ganha | Perde |
|---|---|---|---|---|
| A. Bíblia prevalece: Temiku nasce na dissolução | Cap. II (3.052 palavras) deixa de ter Amara viva com Temiku criança; cena das 7 ciclos do cap. I vira outra coisa; menções a "sete ciclos" e "cinco ciclos" em cap. I, IV, IX, X, XI e conto de Temiku; ficha | 8 a 9 arquivos; 1 capítulo inteiro (II) e partes de 4 capítulos (I, IX, X, XI) | Bíblia, CLAUDE.md e conto de Amara ficam intactos; "origem de evento" pura; D-19 se resolve sozinho | A perda vivida: o pagamento do cap. XI (peso afetivo de Amara) perde lastro; o contraste Oru/Temu do cap. II some |
| B. Ficha e cap. I-II prevalecem: criança já existente | Reescrever a origem na bíblia (`parte-05:21-35`, `briefing:326-339 e 556-565`, `core:80`, glossário); seção do cap. I `:133-157`; final do conto de Amara (`:186-198`) deslocado ou cortado | 6 a 7 arquivos; 0 capítulos perdidos; 1 seção do cap. I e 1 cena final do conto | Mantém o arco emocional (cap. II, X, XI) | Perde "emergiu após a dissolução completa" e a ideia de "sem pais"; é preciso dizer de quem ela é filha ou como foi criada |
| C. Dissolução gradual: Temiku coagula no início e Amara se dissolve ao longo de cerca de 7 ciclos | Bíblia troca "após a dissolução completa" por "no início da saturação"; conto de Amara move a coagulação para o meio e termina na dissolução; cap. I troca "ciclos depois" por simultaneidade | 5 a 6 arquivos; 0 capítulos perdidos; 1 reordenação de conto | Mantém "origem de evento", o excesso azul como resto e o arco emocional; já há apoio no texto (`capitulo-01.md:75` "afinou com os anos"; `capitulo-02.md:143`; `conto-amara.md:193` "a dissolução havia começado a se tornar visível há vários ciclos") | Amara passa a ser de fato mãe presente, o que choca com "não tem pais"; exige definir o que significa "emergiu" para uma criança que cresce ao lado de Amara |

### D-19 Final do conto de Amara

| Versão | Fonte | Trecho |
|---|---|---|
| Final do conto | `contos/conto-amara.md:190-202` | Forma pequena se ergue, dá o primeiro passo, "Os Nkosi-ha levantaram voo do galho acima. [...] O círculo azul-frio ficou." |
| Cap. II | `livro/capitulo-02.md:15, 55, 133` | Temiku já corre, sente e é criada antes da dissolução |
| Cap. I | `livro/capitulo-01.md:97-115` | Temiku observa a dissolução de fora, com 7 ciclos |

O conto e o cap. I descrevem a mesma cena com os Nkosi-ha no galho (conto `:162, :202`; cap. I `:95-117`), mas em um deles há uma criança de 7 ciclos olhando e no outro uma forma recém-nascida. A resolução de D-19 depende de D-04.

| Se D-04 for | Consequência para o conto de Amara | Custo |
|---|---|---|
| A (nasce na dissolução) | Final mantido; cap. I e II mudam. | 0 no conto |
| B (criança prévia) | Cortar ou mover `:186-198`; terminar em "O círculo azul-frio ficou." Nada nasce. | 1 arquivo, cerca de 10 parágrafos |
| C (dissolução gradual) | Mover a coagulação para a seção da dissolução em curso (`:144-168`); final volta a ser a dissolução completa e o círculo. | 1 arquivo, reordenação |

### D-16 Kemi

| Dado | Fonte | Trecho |
|---|---|---|
| Entrou "vinte ciclos antes" | `livro/capitulo-04.md:155` | "o mesmo onde Kemi havia entrado vinte ciclos antes" |
| Idade na entrada: 9 ciclos | `livro/capitulo-07.md:12, 26, 48, 70` | "Tinha nove ciclos quando o Asa Temu chegou." |
| Vive 15 ciclos | `livro/capitulo-07.md:86, 104` | "Ela viveu mais quinze ciclos." / "Beku cuidou de Kemi todos os dias por quinze ciclos." |
| Morre no 15º | `livro/capitulo-07.md:124-126` | "No décimo quinto ciclo, Kemi morreu." |
| Viva na mesma cena | `livro/capitulo-07.md:230` | "Numa manhã [...] nos quinze ciclos em que cuidou de Kemi, Beku havia encostado a testa na testa dela [...] A testa de Kemi não retribuiu." |
| Viva no 16º | `contos/conto-beku.md:172` | "Numa manhã do décimo sexto ciclo, Beku encostou a testa na testa de Kemi como fazia todos os dias." |
| "Nunca voltou" (sem morte) | `biblia/parte-05-personagens.md:193` | "Kemi voltou viva mas sem reconhecer o pai. [...] Beku cuidou dela por quinze ciclos. Ela nunca voltou." (idem `koru-ecosystem-briefing.md:720`) |
| "Nove anos" | `livro/capitulo-09.md:30` | "Depois de nove anos sem reconhecer o próprio nome, dormia melhor quando a luz era constante." |
| 15 no mesmo capítulo | `livro/capitulo-09.md:14` | "cuidar de Kemi por quinze ciclos" |
| "Décadas" | `livro/capitulo-09.md:14` | "construída nas décadas que se seguiram ao retorno de Kemi" |
| Morta | `livro/capitulo-10.md:159` | "Funcionou em Beku quando Kemi se foi" |
| "23 ciclos de memória" | `contos/conto-beku.md:136` | "vinte e três ciclos de memória constitutiva fossem sobrescritos" (idade na entrada 9, mais 15, dá 24) |
| Não reconhece o pai | `contos/conto-beku.md:62-66` | "O corpo voltou. O que fazia o corpo ser Kemi não voltou." / "Os olhos dela olhavam para ele sem reconhecer." |

Três eixos soltos: (1) quanto tempo (20, 15, 9, décadas, 23); (2) viva ou morta no 15º e no 16º ciclo; (3) quando o cap. VII acontece em relação ao livro (20 ciclos antes do cap. IV equivale a Temiku com 2 ciclos). O "voltou sem reconhecer o pai" é coerente entre conto, cap. VII e bíblia; o ebook ("perdeu a filha") diverge, e a v0 prevalece.

Opções de resolução (sem escolha):

| Opção | O que muda | Custo | Ganha | Perde |
|---|---|---|---|---|
| A. Kemi morre no 15º ciclo (cap. VII prevalece) | Conto de Beku `:172` (16º vira 15º, ou o gesto final passa a ser de despedida); bíblia `parte-05:193` e glossário `:31` ganham a morte; cap. IX `:30` ("nove anos") vira 15; cap. IV `:155` fecha a conta | 5 a 6 arquivos, cerca de 8 linhas, 0 cenas | A dissolução de Kemi (cap. VII `:126`, "lilás denso") vira insumo do projeto; Beku passa a agir depois do luto concluído | O conto termina com Kemi viva ao lado; o gesto final do conto muda de sentido |
| B. Kemi segue viva no presente (conto e bíblia prevalecem) | Cap. VII `:124-130` (morte e dissolução, uma cena) sai ou vira "quinze ciclos de cuidado, e o projeto"; cap. IX `:30` ("dormia melhor nos últimos ciclos") passa ao presente; cap. X `:159` | 4 arquivos, 1 cena removida, 2 falas ajustadas | Imagem mais forte: Beku diante de Kemi viva e irrecuperável enquanto debate; abre cena para o cap. XI (torres) | Perde a dissolução de Kemi; cap. IX precisa explicar por que ela não aparece |
| C. Só harmonizar números, sem decidir vida ou morte | Fixar 15 ciclos de cuidado; trocar "nove anos" por 15; "décadas" vira "ciclos"; cap. IV `:155` passa a "cinco ciclos antes" (20 menos 15); conto de Beku `:136` vira 24 | 4 arquivos, cerca de 6 linhas | Barato, sem tocar em cena | Deixa o conflito morte x vida (`:124` x `:172` e `:230`) aberto |

### D-18 Convocação

| Versão | Fonte | Trecho |
|---|---|---|
| Asa Rimbi | `livro/capitulo-04.md:13` | "A convocação chegou durante o Asa Rimbi." |
| | `livro/capitulo-04.md:17` | "Dois toques no batente do espaço de Temiku. O sinal de convocação formal." |
| | `livro/capitulo-04.md:37, 125, 131, 137, 159, 173` | Chuva e luz cinza do Rimbi em todo o capítulo |
| Asa Temu, véspera | `contos/conto-temiku.md:103` | "Aos vinte e dois ciclos, no Asa Temu, Temiku foi ao círculo." |
| | `contos/conto-temiku.md:151` | "Na manhã seguinte, dois toques no batente." |
| | `contos/conto-temiku.md:171` | "a luz do teto do Akwu entrando pelo dossel em faixas do Asa Oru que estavam começando" |

Agravante: a ordem dos Asa na bíblia é Mwanga, Rimbi, Temu, Nkosi (`parte-03-ecossistema.md:24`). O conto vai do Temu para o "Asa Oru" numa noite; o cap. IV está em Rimbi e o cap. V já em "Asa Oru em fase plena" (`capitulo-05.md:26`). Ver N-01.

| Opção | O que muda | Custo | Ganha | Perde |
|---|---|---|---|---|
| A. Rimbi prevalece (cap. IV e ebook) | Conto de Temiku: mover a ida ao círculo (`:103-151`) para Rimbi; luz e Asa em `:103, :119-121, :171` | 1 arquivo, 3 a 4 passagens | Alinha com o ebook e com o cap. IV, que tem 9 passagens de ambiente de Rimbi | Perde o Temu do conto (luz lilás-fria sobre o círculo) |
| B. Temu prevalece (conto) | Cap. IV: trocar chuva, cor e luz do Rimbi por Temu; revisar transição para o cap. V (`:18`, solo saturado de chuva) e cap. VIII (retorno em Rimbi) | 2 a 3 arquivos, cerca de 10 passagens no cap. IV | O círculo e a convocação em clima Temu, em que a Regra 06 pesa mais | Diverge do ebook; reescreve a atmosfera do capítulo mais longo da primeira metade (5.191 palavras) |
| C. Dois momentos: ida ao círculo no Temu, convocação semanas depois no Rimbi | Conto de Temiku: trocar "Na manhã seguinte" por salto de tempo e ajustar `:171` | 1 arquivo, 2 a 3 linhas | Preserva as duas atmosferas | Perde o gatilho imediato (a ida ao círculo "causa" a convocação) |

### D-09 Estados do Bomi Veh

| Fonte | Contagem e itens |
|---|---|
| `CLAUDE.md:71-76` (raiz) | 5: Vivo, Solidificado, Preto, Cinza permanente, Azul-frio |
| `biblia/parte-03-ecossistema.md:67-75` | 6: Vivo, Solidificado, Preto, Saturado sem rota (4º), Cinza permanente (5º, "instância extrema de Saturado"), Azul-frio (6º) |
| `koru-bible-core.md:35-42`, `glossario-de-koru.md:32`, `koru-ecosystem-briefing.md:289`, `briefings/briefing-parte-03.md:35` | 6, idem parte-03 |
| `biblia/parte-05-personagens.md:328` | Chama "Saturado sem rota" de "6º estado" (na parte-03 ele é o 4º) e diz "categoria geral reconhecida após a restauração da Era V" |
| `livro/index.md:94` | "Sexto estado do Bomi Veh (Saturado sem rota)" (mesmo erro de número) |

O que os textos narrativos usam:

| Estado | Onde aparece | Fonte |
|---|---|---|
| Vivo (lilás) | Todos | |
| Solidificado | 7 arquivos | Grep "solidificad" |
| Preto | cap. VI, VII (`:166`), IX, XI, XII; 11 arquivos citam "preto" | |
| Cinza permanente (Jobi-Koro) | cap. IV `:55`, XI `:86`, conto de Beku `:118`; 7 arquivos | |
| Azul-frio | cap. I `:113`, XII `:47` | |
| Saturado sem rota, com nome | Só `contos/conto-obaru.md:82` ("Não era preto. Não era cinza das Jobi-Koro. [...] Saturado sem rota."); cap. XI `:86` usa "saturado" para o cinza das Jobi-Koro | |
| Cinza neutro (não-categoria, palma humana) | cap. XII `:71-73`, conto de Kairo `:52`, `livro/index.md:98`, `parte-05:299, 328` | Distinto dos anteriores por texto |

Resposta ao pedido: a narrativa usa 6 estados mais o cinza neutro de Kairo (que a bíblia já trata como "estado distinto: não-categoria", `parte-05:328`). O CLAUDE.md de 5 estados está desatualizado em relação à bíblia. A inconsistência real está em outro ponto: duas fontes numeram Saturado como 6º, e o conto de Obaru (Obaru com 17 ciclos, `conto-obaru.md:18`) usa a categoria antes da restauração que, segundo `parte-05:328`, a "reconheceu" (ver N-08).

| Opção | Custo | Ganha | Perde |
|---|---|---|---|
| A. Seis estados (bíblia); atualizar `CLAUDE.md:71-76`, corrigir numeração em `parte-05:328` e `livro/index.md:94`, ajustar "reconhecida após a Era V" | 3 arquivos, cerca de 12 linhas | Zero mudança em cena; o conto de Obaru e a reversibilidade por "densidade afetiva" do 4º (base do cap. XI) ficam | Nada |
| B. Cinco estados (CLAUDE.md): dobrar Saturado dentro de Cinza permanente | parte-03 (tabela e três seções), glossário, core, briefing, briefing-parte-03; conto de Obaru `:80-90` (cena-chave); cap. XI `:86`; 6 a 7 arquivos | Contagem simples | Perde o estado local e reversível; a cena de Obaru; a distinção entre Jobi-Koro (violação) e saturação comum |
| C. Sete estados: oficializar o cinza neutro | parte-03 (nova linha), `parte-05:299, 328`, core, glossário, CLAUDE.md; 4 a 5 arquivos | Reflete o que o cap. XII e o conto de Kairo mostram | O cinza neutro é "não-categoria" por definição; vira categoria e perde a graça de ser ilegível |

### Kairo (humana)

Coerência da v0 consigo mesma sobre a Era:

| Fonte | Era dada | Trecho |
|---|---|---|
| `biblia/parte-05-personagens.md:258` | VI | "Era de ocorrência: Era VI. Primeira instância documentada de ser humano em Korú." |
| `biblia/parte-05-personagens.md:266` | fim da V e início da VI | "pela fratura que marcou o fim da Era V e o início da Era VI" |
| `biblia/parte-08-linha-do-tempo.md:70-75` | VI | Era VI "no encerramento da Era V, simultâneo à restauração"; Kairo "é a primeira documentada" |
| `koru-bible-core.md:88`, `glossario-de-koru.md:50`, `livro/index.md:90` | VI | |
| `biblia/_spoilers/kairo.md:19` | V | "Era de ocorrência: Era V, contemporânea de Temiku." |
| `biblia/_spoilers/kairo.md:80, 82, 86-88` | V | "Exceção registrada (Era V)"; "EVENTO NA LINHA DO TEMPO (Era V)" |
| `koru-ecosystem-briefing.md:39` | V e anteriores sem humanos | "Não tem humanos na Era V nem nas anteriores." (correto se a fratura abre a VI) |

Conclusão: a bíblia é coerente em que a fratura fecha a Era V e abre a VI; o `_spoilers/kairo.md` é a única fonte que a põe na Era V, e se contradiz com o `briefing:39` ("sem humanos na Era V"). Correção mínima: trocar "Era V" por "Era VI" nas 4 passagens do `_spoilers/kairo.md` (1 arquivo).

A bíblia v0 não contradiz a existência de humanos: os trechos "Nada entra de fora" (`parte-00-manifesto.md:10`, `koru-bible-core.md:9`) e "câmara fechada" (`parte-01:10`) têm ressalva explícita ("exceto pela fratura recente", `parte-01:19`; linha "Habitado por humanos antes da Era VI" em `parte-00:20`). O que não existe é o conflito com o guia de diagramação e o ebook (D-06), que ficam fora desta análise.

Duas pontas de Kairo fora da Era: ver N-07 (tempo de chegada) e a regra morfológica (Kairo é a única com palmas, `parte-05:282`, então "palma" nos textos de Kairo não é violação).

Opções sobre Kairo (sem escolha):

| Opção | Custo | Ganha | Perde |
|---|---|---|---|
| A. Era VI, a fratura é o primeiro evento da VI | `_spoilers/kairo.md` (4 passagens) | Coerência total com `parte-08` | Nada |
| B. Era V, com a fratura como evento final da V | `parte-05:258`, `glossario:50`, `core:88`, `livro/index.md:90`, `parte-08` (Era VI perde o marco) | Mantém o `_spoilers` | A Era VI perde o primeiro evento e a definição "Era do Que Chega"; 5 arquivos |

## Parte 2: pontas novas da varredura

| ID | Ponto | Evidência | Opções de resolução |
|---|---|---|---|
| N-01 | A bíblia chama os Asa de Mwanga, Rimbi, Temu e Nkosi, nessa ordem (`parte-03:17-24`); "Oru" é tipo de luz, não Asa. Os textos escrevem "Asa Oru" 20 vezes e "Asa Mwanga" 6 vezes (`capitulo-02:59`, `conto-obaru:50, 64, 72, 126`). Além disso, o Temu é seguido direto por Oru em 4 fontes, sem Nkosi | Temu para Oru: `conto-temiku:151-171` (noite); `conto-beku:38-48` (três semanas); `conto-temi:14, 86` ("O Asa Oru chegou sem transição"); cap. XII `:155` para epílogo `:78`. Rimbi para Oru: cap. IV para V (`capitulo-04:13`, `capitulo-05:26`). Nkosi só aparece em `conto-obaru:176-182` | (1) Padronizar "Asa Oru" para "Asa Mwanga" nos 20 pontos e deixar as passagens como estão (a ordem tolera saltos porque "não há duração fixa", `parte-03:24`); (2) Aceitar "Asa Oru" como nome de uso e corrigir a bíblia (`parte-03`, glossário, `parte-07:25`); (3) Mexer só nas transições Temu para Oru (4 fontes) inserindo Nkosi ou um corte de tempo |
| N-02 | Oruku: três saídas e aparição visual. Cap. I diz que "foi embora" (`capitulo-01:115`); a bíblia diz que o limiar o expulsou (`parte-05:29`); o conto de Amara diz que a passagem presa "havia entrado no que acabara de ser feito" (`conto-amara:194`). O conto de Oruku o descreve inteiro por dentro (chifres, halo, patas, `conto-oruku:37, 137, 149, 179, 231, 233`) e o cap. I o põe "parado" diante de Temiku (`:101`), contra "Nunca aparece visualmente" (`CLAUDE.md`, `koru-bible-core.md:82`). Atenção: `parte-05:119` limita a regra às "ilustrações" | Citações acima | (1) Regra vale só para ilustração (`parte-05:119`): ajustar CLAUDE.md e core (2 arquivos), nenhuma cena; (2) Regra vale na narrativa: reescrever `conto-oruku` em ponto de vista sem forma (conto inteiro, 3.702 palavras) e cap. I `:101, :115`; (3) Regra vale para os livros e contos de Temiku, e o conto de Oruku é exceção declarada (1 linha em `CLAUDE.md`) |
| N-03 | Kemdi: 16 ciclos (`conto-kemdi:22`; `parte-05:159`), eleição "meses antes do livro" (inventário). Cap. XII diz "nos vinte e dois ciclos em que Temiku a conhecia" (`capitulo-12:209`, "a" = Kemdi, `:207`). Cap. VIII `:219` diz "anos atrás" para o primeiro toque; cap. III a apresenta como alguém novo (`:204`) | Citações | (1) Kemdi com 16 ciclos, e cap. XII passa a "nos ciclos em que Temiku a conhecia" (1 linha); (2) Kemdi mais velha (cerca de 22 ciclos): ficha, conto (`:22`) e `parte-05:159` (3 arquivos); (3) Deixar como está e ler "a" como Temiku, sem corrigir |
| N-04 | Pedra de Amara: no pescoço, presa por fibra (`capitulo-09:128`, `capitulo-10:19`); no bolso (`capitulo-11:158, 210`; `capitulo-12:17, 227`); no flanco (`epilogo:20`). Morna (`capitulo-10:19`) x "Sempre havia estado fria" (`capitulo-11:158`). Também: recebida "anos atrás" de uma Ima-Kwe (`capitulo-09:128`) x "mornidade do limiar das Jobi-Koro" (`capitulo-10:19`) | Citações. Bolso é também violação de morfologia (Parte 4) | (1) Fixar o pescoço (4 trocas em cap. XI e XII, 1 no epílogo); (2) Fixar o flanco; (3) Fixar a fibra do cap. IX e X e tratar "temperatura" como arco (fria, depois morna, depois fria), ajustando só `capitulo-11:158` |
| N-05 | Pano quente aos 4 ciclos (`capitulo-02:43-45`) x aos 5 ciclos (`capitulo-02:169, 181`; `capitulo-10:69`; `capitulo-11:20, 134`) | Citações | (1) Fixar 5 e trocar `capitulo-02:43, 45` (2 linhas); (2) Fixar 4 e trocar 6 passagens |
| N-06 | Orike "existia desde a Era III" e, na linha seguinte, "anterior ao florescimento de Orunjó" (`capitulo-06:157-159`), sendo a Era III o florescimento (`parte-08:31`). O solo ao redor guarda registro de Era I (`parte-05:247`; `conto-orike:24, 48`) | Citações | (1) "desde a Era I" (1 linha); (2) "desde a Era II" |
| N-07 | Kairo no cap. XII x conto de Kairo. A fratura nasce da restauração de Temiku, "havia operado luz no máximo havia poucas horas" (`capitulo-12:13`), e já há cinco círculos cinza (`:71`) e a figura presente (`:101`). O conto diz que o primeiro dia foi "o dia da ruptura no teto", contou "Doze, vinte" dias e "o primeiro mês" já passou (`conto-kairo:30, 88`), e Temiku aparece na borda do Ubomi-Wa Kiza (`:96`) | Citações | (1) Conto de Kairo muda: cortar a contagem de dias e o "primeiro mês" (2 trechos); (2) Cap. XII muda: a figura é Kairo depois de semanas, e a fratura "abre" antes da restauração (reescreve o gatilho causal da Era VI em `parte-08:75`, 3 arquivos); (3) Separar em dois eventos: uma fenda anterior pequena (Kairo) e a fratura maior depois (cap. XII `:157`) |
| N-08 | `parte-05:328` diz que Saturado sem rota é "categoria geral reconhecida após a restauração da Era V". Em `conto-obaru:82` (Obaru com 17 ciclos, anos antes) ela já é "o estado que Obaru havia aprendido a nomear nas Ima-ri" | Citações | (1) Trocar "reconhecida após a restauração" por "formalizada" (1 linha); (2) Reescrever o trecho do conto sem o nome (1 cena) |
| N-09 | Temiku chegou a Orunjó aos 7 ciclos (depois da dissolução), mas `capitulo-01:299` diz "nos dezesseis ciclos que passara em Orunjó", o que dá chegada aos 6 | Citações | (1) Trocar para "quinze" (1 linha); (2) Aceitar a chegada aos 6 e ajustar D-04 |

Pontas de limpeza já registradas no `inventario-v0.md` (títulos, linhas de teste, índice) e nas D-05 a D-08, D-10 a D-15, D-17 não foram repetidas aqui.

## Parte 3: linha do tempo de continuidade

Idades em ciclos. Asa conforme escrito no texto ("Oru" = nome usado nos textos).

| Evento | Ciclo, era ou Asa | Fonte | Conflita com |
|---|---|---|---|
| Era I: o Akwu fecha; Orike já guarda registro | Era I | `parte-05:247`; `conto-orike:24, 48` | `capitulo-06:157-159` (Orike "desde a Era III" e "anterior ao florescimento") |
| Era III: construção de Orunjó | Era III | `parte-08:31` | Orike (linha acima) |
| Era IV: Grande Silêncio, nascem as Jobi-Koro | Era IV; Asa Temu | `conto-orike:22`; `capitulo-07:52`; `capitulo-04:55` | Sem conflito |
| Amara coagula e leva 7 ciclos até o primeiro passo | sem data | `capitulo-01:23` | Amara emergir em 7 ciclos vs Temiku nascer sem espera (D-04) |
| Visitas de Oruku a Amara | final de Asa Oru, Rimbi, Temu | `conto-oruku:45, 83, 147, 189` | Ordem Oru, Rimbi, Temu é coerente; "Asa Oru" ver N-01 |
| Dissolução de Amara | Asa Temu | `capitulo-01:97`; `conto-amara:144, 162`; `conto-temiku:17` | Sem conflito de Asa; conflita em quem está presente (D-04, D-19) |
| Oruku sai de cena | fim da dissolução | `capitulo-01:115`; `conto-amara:194`; `parte-05:29` | Três versões entre si (N-02) |
| Temiku nasce da dissolução | no ato | `conto-amara:190-198`; `parte-05:29` | `capitulo-02:15, 43, 55, 133` (Temiku viva com Amara aos 4 a 6) |
| Pano quente | 4 ciclos; 5 ciclos | `capitulo-02:43` x `:169, 181`; `capitulo-10:69`; `capitulo-11:20, 134` | Entre si (N-05) |
| Temiku e Amara na Ariku jovem | 5 ciclos | `capitulo-02:55` | D-04 |
| Temiku vê Amara "menos" | 6 ciclos | `capitulo-02:133, 143` | D-04 |
| Temiku testemunha a dissolução | 7 ciclos | `capitulo-01:97`; `conto-temiku:27`; `capitulo-09:76, 188, 196`; `capitulo-11:20` | `parte-05:25-29`; `conto-amara:190` |
| Chegada a Orunjó | 7 ciclos (esperado) | `capitulo-01:299` ("dezesseis ciclos em Orunjó") | N-09 |
| Obaru e Temiku: "distância funcional" | 13,5 ciclos | `capitulo-05:60`; `capitulo-04:181` (12 e 13) | Sem conflito |
| Primeira convocação de um Azuri | 14 ciclos; Asa Oru | `capitulo-01:195`; `conto-temiku:61` | `capitulo-01` fala em "aula" sem Asa; `conto-temiku` em "estudando", sem conflito direto |
| Descoberta formal do canal | 16 ciclos; Asa Temu | `capitulo-01:227-229`; `capitulo-03:104` | Sem conflito |
| Eleição de Kemdi como Isilo-Ori | 16 ciclos de Kemdi; Asa Temu | `conto-kemdi:20, 22` | `capitulo-12:209` (22 ciclos de convívio, N-03) |
| Obaru aberto, depois quebrado | 17 e 20 ciclos; Asa Mwanga, Rimbi, Nkosi | `conto-obaru:18, 50, 110, 146, 176` | `conto-obaru:82` usa "Saturado sem rota" (N-08) |
| Kemi entra nas Jobi-Koro | 9 ciclos de Kemi; Asa Temu | `capitulo-07:12, 38`; `conto-beku:48` | `capitulo-04:155` ("vinte ciclos antes") |
| Kemi volta sem reconhecer o pai | três semanas depois; Asa Oru | `conto-beku:38, 48, 60-66`; `capitulo-07:76-80` | Temu direto para Oru (N-01) |
| Beku cuida de Kemi | 15 ciclos | `capitulo-07:86, 104, 230`; `capitulo-09:14` | `capitulo-09:30` ("nove anos"); D-16 |
| Kemi morre | 15º ciclo | `capitulo-07:124` | `capitulo-07:230`; `conto-beku:172` (16º, viva); `parte-05:193` (sem morte) |
| Beku começa a ideia do Mwanga-ji | 15º e 16º ciclo | `conto-beku:108, 150-172` | D-16 |
| Câmara alta de Beku | "décadas" depois do retorno | `capitulo-09:14` | `capitulo-04:155` (20 ciclos) |
| Temi nomadismo, Kanda | Asa Temu e depois Asa Oru | `conto-temi:14, 86, 110` | Temu para Oru (N-01); "sol" em `:110` (Parte 4) |
| Temiku vai ao círculo | 22 ciclos; Asa Temu | `conto-temiku:103` | `capitulo-04:13` (Rimbi, D-18) |
| Convocação do Oa-Chi | 22 ciclos; Asa Rimbi ou manhã seguinte ao Temu | `capitulo-04:13, 17`; `conto-temiku:151` | D-18 |
| Temiku com "vinte anos de corpo" | 20, não 22 | `capitulo-03:204` | `capitulo-04:97`, `capitulo-08:221` (22 ciclos) |
| Travessia rumo a Orike | Asa Oru | `capitulo-05:26, 40, 168` | Rimbi (cap. IV) para Oru sem Temu: ordem `parte-03:24` (N-01) |
| Orike transmite que a origem está em Orunjó | Asa Temu | `capitulo-06:107` | Oru (cap. V) para Temu sem Rimbi |
| Retorno a Orunjó | Asa Rimbi | `capitulo-08:11` | Temu (cap. VI) para Rimbi sem Nkosi; `capitulo-08:219` ("anos atrás", N-03) |
| Debate com Beku, entrada nas Jobi-Koro | Asa Temu | `capitulo-09:16, 114`; Regra 06 `parte-06:53` | Sem conflito (missão declarada ao Oa-Chi) |
| Véspera da troca | sem Asa | `capitulo-10:19, 69, 107` | Pedra morna (N-04); pano a 5 ciclos (N-05) |
| Restauração do Bomi Veh | fim da Era V | `capitulo-11`; `parte-08:61` | Kairo já presente (N-07) |
| Fratura no teto e primeiros sinais de Kairo | fim da V, início da VI; Asa Temu | `capitulo-12:13, 71, 157`; `parte-08:70-75` | `_spoilers/kairo.md:19` (Era V); `conto-kairo:30, 88` (N-07) |
| Epílogo | Asa Oru | `epilogo:78` | Temu (cap. XII) direto para Oru (N-01) |

### Violações das regras invioláveis da v0

| Tipo | Ocorrência | Fonte | Gravidade |
|---|---|---|---|
| Morfologia: item que exige mão ou bolso | "A pedra estava no bolso." | `capitulo-12:17` | Alta |
| | "A pedra ainda estava no bolso. Segurou." | `capitulo-11:158` | Alta (também "segurou" sem mão) |
| | "A pedra no bolso estava fria." | `capitulo-11:210` | Alta |
| | "A pedra no bolso continuava fria." | `capitulo-12:227` | Alta |
| Morfologia: ambíguo, não contado | "quando colocou a folha no chão" (com o quê?) | `capitulo-08:197` | Baixa |
| | "sentou", "sentada" (quadrúpedes) | `capitulo-08:137`; `capitulo-09:128, 152`; `conto-beku:18, 130` | Baixa |
| Morfologia: leitura sem violação | "ombros" (existem em quadrúpedes) | `capitulo-02:71`; `capitulo-03:56`; `capitulo-06:121`; `conto-obaru:24, 126, 168, 194` | Nenhuma |
| | "palma", "mão" para Kairo e para o olhar de Temiku ("categoria 'palma' disponível") | `conto-kairo` (várias); `capitulo-12:73, 121` | Nenhuma: Kairo é a única com palmas (`parte-05:282`) |
| Luz do chão | Nenhuma ocorrência. Luz sempre desce do teto do Akwu; "de baixo para cima" em `capitulo-12:201` refere-se ao processamento de memória, não a luz | Grep em 22 arquivos | Nenhuma |
| Luz: astro inexistente | "O sol do Asa Oru aquecia o teto do Akwu" | `conto-temi:110` | Baixa (1 caso) |
| Oruku visual | "Oruku estava parado a uma distância [...] Oruku ficou parado [...] foi embora" | `capitulo-01:101, 115` | Alta |
| | Corpo, chifres, halo, patas descritos em primeira mão | `conto-oruku:37, 137, 149, 179, 231, 233` | Alta (conto inteiro) |
| Nota: etimologia | "Akwu (Igbo: a palma aberta que carrega)" é etimologia, não anatomia | `parte-01:8`; `parte-02:67`; `glossario-de-lugares:43` | Nenhuma |

Pequenos desvios de nomenclatura, não cobertos pela pergunta: "Bomi-Weh" com hífen em `conto-temi` (a bíblia registra "Bomi Veh" sem hífen, `glossario-de-koru.md:32`, mas "Bomi-Weh" também é um lugar, `parte-07:25`). Vento aparece em Asa diferentes de Nkosi (`capitulo-03:158`, `conto-kairo:28`), o que só conflita com D-11 se "Nkosi sem vento" valer para os outros Asa; não verificado.

## Parte 4: contagem final

| Categoria | Casos | Arquivos |
|---|---|---|
| Violação de morfologia (mão, palma ou bolso em Azuri ou Onkweri) | 4 certos (pedra no bolso) e 1 ambíguo (`capitulo-08:197`) | `capitulo-11`, `capitulo-12` |
| Luz vinda do chão | 0 | |
| Luz: astro inexistente (sol) | 1 | `conto-temi` |
| Oruku visual | 2 textos (cap. I em 2 linhas; conto de Oruku inteiro) | `capitulo-01`, `conto-oruku` |
| Contradições de números e ordem (Parte 3) | Cerca de 20 linhas da tabela da linha do tempo com conflito marcado | |
