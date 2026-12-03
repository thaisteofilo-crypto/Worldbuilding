# Korú · Especificação de produto (experiência, interface e direção de arte)

| Campo | Valor |
|---|---|
| Data | 2026-10-30 |
| Autoria | Agente B (UX, UI e direção de arte) |
| Base medida | `koru-site/koru-viewer`, branch `stage`, rotas em `app/(viewer)/` e `app/admin/` |
| Fontes | `koru-site/ux/GOAL-META-69.md` (decisões travadas), `CRITERIOS-DE-SUCESSO.md` (§4 e §5), `05-identidade-switch-lit.md`, `01-switch-lit-ux.md`, `06-auditoria-atual.md`, `CLAUDE.md`, `content/koru-workflow.md`, código atual |
| Natureza | Especificação de experiência. Não altera código, conteúdo nem cânone. |

Legenda de status usada em todo o documento:

| Status | Significado |
|---|---|
| existe | A rota ou tela já está no código e atende ao objetivo. Pode haver ajuste fino de critério. |
| ajustar | Existe, mas precisa de mudança de conteúdo, estrutura ou comportamento descrita aqui. |
| nova | Não existe. Proposta deste documento. |
| fora (decisão travada) | Não entra no site por decisão da autora registrada no `GOAL-META-69.md`. |

---

## 0. Decisões travadas (restrições de projeto)

Nenhuma proposta deste documento contraria a tabela abaixo. Onde a missão pede algo que conflita, a adaptação está indicada.

| # | Decisão | Consequência para esta especificação |
|---|---|---|
| D1 | Home = Figma "Home · Carrossel por obra (nav nova)", arquivo `NIqrlNgrPYfFQeNfPvuDJO`, node `55:150`. Hero "Korú" à esquerda; Mundo é o 1º slide. | A "página inicial" pedida pela missão é a home atual. A "Biblioteca" não substitui a home: vira o índice abaixo do carrossel e a rota `/contos`. |
| D2 | Nav "Bíblia · Contos · Livro"; Bíblia aponta para `/mundo`. O percurso começa pelo Mundo, com as 13 regras. | Nenhum item novo de navegação. Personagens, lugares e cronologia entram por `/mundo`. |
| D3 | Bíblia no layout dos contos (`LeituraShell`). | Lugares e cronologia são partes da bíblia lidas no mesmo esqueleto, não telas com layout próprio. |
| D4 | Grafismo série Faixas (`lib/grafismo/faixas.ts`, 6 estilos). Sem Doppler. | Capa de obra sem imagem = Faixas. Nenhum grafismo novo. |
| D5 | Fontes, caixa tipográfica e cores da marca não mudam. Logo em Bricolage 800. | Lacunas de tokens (§6) só acrescentam papéis semânticos sobre valores existentes. |
| D6 | Ícones só Phosphor. Sem itálico. Contraste ≥ 7:1. Texto alinhado à esquerda. Mobile primeiro. | Avisos de spoiler e estados de erro não usam cor como único sinal nem opacidade. |
| D7 | Admin sem jargão; editor estilo Google Docs. | Marcação de spoiler e sinopse são feitas no editor, com rótulos da autora. |
| D8 | Galeria fica fora do site. | `/galeria` não volta. Imagens aparecem só em contexto (§4.10). |
| D9 | Nenhuma obra tem narração real. Em produção aparece "Áudio em breve". Não inventar áudio. | O player é especificado como comportamento condicional. Sincronização só com mapa real por parágrafo. |

---

## 1. Princípios

| # | Princípio | Regra operacional | Como verificar |
|---|---|---|---|
| P1 | A história em primeiro lugar | Em qualquer tela de leitura, o texto aparece na primeira tela (LEI-04). Nada se interpõe entre o toque "Ler" e o primeiro parágrafo: sem login, modal, tour ou página intermediária obrigatória. | LEI-01, LEI-04 |
| P2 | Uma ação primária por tela | No máximo uma pílula preta visível por viewport (IDV-04). As demais ações são secundárias (sage) ou links. | IDV-04 |
| P3 | O mundo serve à leitura | Ficha, Mundo, lugares e cronologia sempre oferecem o caminho de volta ao texto de origem (`?de=`) e preservam a posição de rolagem. | MUN-01 |
| P4 | Nada revela o que a leitora ainda não leu | Conteúdo marcado como revelação fica recolhido até a leitora chegar ao ponto da obra que o revela, ou pedir para ver. O site nunca decide sozinho o que é revelação: a marca é da autora (§5). | §5 |
| P5 | Silêncio numérico | Sem contadores, porcentagens, tempo restante, curtidas. Únicos números permitidos: numeral de capítulo, seção, regra e era (LEI-05, HOME-02). | LEI-05 |
| P6 | Só o que é real | Sem áudio, sinopse, mapa ou imagem inventados. Ausência tem estado desenhado ("Áudio em breve", capa Faixas, espaço de imagem neutro). | D9, IDV-06 |
| P7 | Hierarquia sem cinza | Hierarquia por família, tamanho, caixa, peso e tracking. Texto `#000` sobre claro, `#F9F9F7` sobre `#1C1C1C`. Sem opacidade em texto ou ícone funcional (IDV-03). | IDV-03 |
| P8 | Mobile primeiro, toque contado | Toda tela é desenhada a 390px antes de 1440px. Toda tarefa tem limite de toques testado (HEU-04). | HEU-04, MOB-01 |
| P9 | Fidelidade ao mundo | Personagens descritos como quadrúpedes com chifres; contato por testa ou focinho; luz vem do teto do Akwu. Imagens com personagens seguem a mesma regra. Oruku nunca tem imagem. | MUN-02, `CLAUDE.md` |
| P10 | Admin na língua da autora | Cada tela do admin diz em 1 frase o que faz e qual é a próxima ação. Estados editoriais: Rascunho / Agendado / No ar / Arquivado. | ADM-06, HEU-05 |

---

## 2. Arquitetura de informação

### 2.1 Árvore de rotas proposta (leitor)

| Rota | Status | Papel na missão | O que muda |
|---|---|---|---|
| `/` | ajustar | Página inicial + topo da Biblioteca | Mantém hero e carrossel (D1). O índice abaixo do carrossel vira a Biblioteca: 1 linha por obra, com status de leitura (§4.2). Corrigir a ordem de "Comece por aqui" (o card "Contos" aponta para `/contos/temiku`; a ordem canônica começa em `amara`) e rever os numerais "01–04" (HOME-02 pede índice sem números; ver pendência A9). |
| `/livro` | nova | Página da obra (Livro) | Sinopse da autora, capítulos com selo "Lido", "Continuar" ou "Começar a ler", "Áudio em breve", personagens do livro filtrados por spoiler (§4.3). |
| `/livro/[capitulo]` (12 + epílogo) | existe | Leitor de capítulos | Ajustes de spoiler no glossário e em "Neste capítulo" (§5). Epílogo sem alteração de conteúdo. |
| `/contos` | nova | Biblioteca dos contos | Lista dos contos publicados na ordem canônica, com capa, tipo (Origem, Contexto, Especial), sinopse curta e status (§4.2). |
| `/contos/[personagem]` (9) | existe | Leitor de conto | Igual ao livro. A página do conto é o próprio texto (LEI-04); a "página da história" de um conto é a sua linha em `/contos`. |
| `/mundo` | ajustar | Exploração do universo (porta "Bíblia") | Acrescentar 2 linhas de índice: "Lugares" e "Linha do tempo", sem ultrapassar 32 focáveis (MUN-03). Filtro de spoiler nos personagens listados (§5). |
| `/biblia/[parte]` (13) | ajustar | Bíblia técnica | Blocos marcados como revelação recolhidos (§5). `parte-08` é a cronologia (§4.9). `parte-02` e `glossario-de-lugares` formam "Lugares" (§4.8). |
| `/personagens` | nova (só redirecionamento) | Atalho de URL | 308 para `/mundo#personagens`. Não vira tela própria, para não abrir um 4º índice. |
| `/personagens/[nome]` (9) | ajustar | Personagem: relações e participações | Acrescentar "Aparece em" (participações) e filtro de spoiler em "Conexões" (§4.7). |
| `/perguntas-ao-mundo`, `/perguntas-ao-mundo/[id]` | existe | Perguntar ao mundo | Respostas públicas passam pelo mesmo filtro de revelação na moderação (§5.6). |
| `/conversar` | existe (route handler 308) | Legado | Sem mudança. |
| `/entrar` | existe | Conta opcional (sincroniza progresso) | Sem mudança de escopo. |
| `/manutencao`, `not-found`, `error`, `loading` | existe | Estados globais | Sem mudança de escopo. |
| `/galeria` | fora (decisão travada) | Galeria visual | Não existe e não volta. Imagens em contexto (§4.10). |
| `/biblia/_spoilers/*` | fora | Material reservado | `content/biblia/_spoilers/` nunca vira rota, busca nem glossário. |
| `.../som-demo`, `.../capa-som` (route handlers) | existe | Faixa de demonstração e capa de mídia | Só fora de produção (o `som-demo` já devolve 404 com `NODE_ENV=production`). Em produção nada toca (D9). |
| `/dev/primitivos` | existe | Vitrine interna de componentes | Fora da navegação e de `robots`. |

### 2.2 Árvore de rotas proposta (admin)

| Rota | Status | O que muda |
|---|---|---|
| `/admin` (Início) | ajustar | ADM-01 pede o rótulo da porta "Escrever"; o código usa "Início". Decidir um só (pendência A10). |
| `/admin/texto/novo`, `/admin/texto/[...slug]` | ajustar | Página do documento ganha: campo "Sinopse" (1 a 2 frases), "Marcar como revelação" no editor (§5.3) e a área "Áudio" já existente. |
| `/admin/leitoras`, `/admin/leitoras/[...slug]` | existe | Sem mudança. |
| `/admin/arquivo` | existe | Sem mudança de estrutura (3 cartões + banners). |
| `/admin/arquivo/imagens`, `/admin/arquivo/imagens/[uso]` | ajustar | Remover o uso residual `galeria` de `app/admin/_lib/imagens.ts` (D8). Acrescentar o uso "Imagens de contexto" (mapa e figuras dentro da bíblia, §4.10). |
| `/admin/arquivo/revelacoes` | nova | Lista de todos os trechos marcados como revelação, agrupados pela obra que os revela, com "Ver no texto" e "Desmarcar" (§5.3). |
| `/admin/arquivo/home`, `/banners`, `/cadastros`, `/configuracoes`, `/conversas` | existe | Em "Perguntas ao mundo", a aprovação mostra o aviso "Esta resposta cita um trecho marcado como revelação" quando houver (§5.6). |
| `/admin/banners` | existe | Conferir se é só redirecionamento para `/admin/arquivo`; se for tela duplicada, fundir (ADM-01). |
| `/admin/ver-como-leitora` | existe | Acrescentar o modo "como quem ainda não leu nada", para a autora conferir os recolhimentos de spoiler. |

### 2.3 Mapa missão → tela

| Pedido da missão | Onde fica | Status |
|---|---|---|
| Página inicial | `/` | ajustar |
| Biblioteca (capas, sinopses, status, busca, filtros) | Índice da home + `/contos` + busca global | nova (`/contos`) + ajustar (`/`) |
| Página da história | `/livro`; linha do conto em `/contos` | nova |
| Leitor de capítulos | `/livro/[capitulo]`, `/contos/[personagem]`, `/biblia/[parte]` | existe |
| Experiência de áudio | Mini-player no layout do leitor (`components/audio/*`) | existe, inativo por D9 |
| Exploração do universo | `/mundo` | ajustar |
| Personagens (relações, participações) | `/mundo#personagens`, `/personagens/[nome]` | ajustar |
| Lugares e mapas | `/biblia/glossario-de-lugares` + `/biblia/parte-02` + espaço de imagem "Mapa" | ajustar |
| Cronologia | `/biblia/parte-08` | ajustar |
| Galeria visual | Nenhuma | fora (D8) |
| Sistema editorial | `/admin/*` | existe + ajustar |
| Proteção contra spoilers | Transversal (§5) | nova |

### 2.4 Navegação global

| Elemento | Mobile (390) | Desktop (1440) | Status |
|---|---|---|---|
| Cabeçalho fora da leitura | Marca + menu + conta | Marca + "Bíblia · Contos · Livro" + conta | existe |
| Cabeçalho de leitura | Marca + menu + conta (3 controles) | Idem | existe |
| Destino de "Contos" | `/contos` (proposto; hoje `/contos/amara`) | Idem | ajustar, sujeito à pendência A1 |
| Destino de "Livro" | `/livro` (proposto; hoje `/livro/01`) | Idem | ajustar, sujeito à pendência A1 |
| Menu sheet | Busca no topo, grupos "Ler" e "Conta" | n/a | existe |
| Busca | Topo do sheet, topo de `/mundo`, "/" e Ctrl+K | Idem | existe |
| Rodapé | Marca, 1 linha, Instagram | Idem | existe |

Observação sobre A1: mudar o destino de "Contos" e "Livro" não afeta a tarefa 1 (a primeira leitura parte do botão do carrossel, não da nav), mas acrescenta 1 toque a quem usa a nav para começar a ler. Ver §3.

---

## 3. Fluxos e orçamento de toques

### 3.1 Tarefas-chave existentes (CRITERIOS-DE-SUCESSO §4), com ajustes

Regras de contagem iguais às da §4 dos critérios: toque = clique, tap ou Enter que muda o estado; digitação e rolagem não contam; tarefas 1 e 2 exigem 0 rolagem.

| # | Tarefa | Partida | Mobile | Desktop | Situação nesta especificação |
|---|---|---|---|---|---|
| 1 | Primeira leitura até o 1º parágrafo | `/` | 1 | 1 | Mantida. Botão do slide (Mundo é o 1º slide, D1/D2). |
| 2 | Retomar no parágrafo exato | `/` | 1 | 1 | Mantida. "Continuar: [título]" no slide do Livro. |
| 3 | Próximo texto | fim do texto | 1 | 1 | Mantida. |
| 4 | Ir à seção ou capítulo N | meio do texto | 2 | 1 | Mantida. |
| 5 | Ajustar tamanho do texto | meio do texto | 2 | 2 | Mantida. |
| 6 | Ouvir o texto | página do texto | 1 | 1 | Bloqueada por D9. Com áudio real, 1 toque. Sem áudio, o botão mostra "Áudio em breve" desabilitado com texto. |
| 7 | Ouvir a partir do parágrafo visível | meio do texto | 2 | 2 | Bloqueada por D9 e pela ausência de mapa por parágrafo. |
| 8 | Significado de um termo | meio do texto | 1 | 1 | Mantida; definição respeita §5. |
| 9 | Ficha de personagem citado | meio do texto | 2 | 2 | Mantida. |
| 10 | Ficha de qualquer personagem | `/` | 2 | 2 | Mantida (slide/índice Mundo → personagem). |
| 11 | Ler o conto de um personagem | ficha | 1 | 1 | Mantida. |
| 12 | Buscar e abrir resultado | qualquer tela | 3 + digitação | 2 + digitação | Mantida; resultados de trechos marcados mostram aviso (§5.5). |
| 13 | Perguntar ao mundo | `/perguntas-ao-mundo` | 2 + digitação | 2 + digitação | Mantida. |
| 14 | Abrir e fechar imagem da galeria | `/galeria` | n/a | n/a | Retirada (D8). Substituída pela tarefa 33. |
| 15–26 | Tarefas do admin | entrada do admin | conforme §4 | conforme §4 | Mantidas sem mudança de limite. |

### 3.2 Tarefas novas

| # | Tarefa | Partida | Mobile | Desktop | Caminho |
|---|---|---|---|---|---|
| 27 | Ver a sinopse e os capítulos do Livro | `/` | 2 | 1 | Mobile: menu → Livro (com A1). Desktop: nav "Livro". Sem A1: linha "O Livro" do índice da home, 1 toque nos dois viewports. |
| 28 | Escolher um conto pela lista | `/` | 2 | 2 | Linha "Contos" do índice (ou nav) → conto. |
| 29 | Filtrar contos por tipo | `/contos` | 1 | 1 | Seletor segmentado "Todos · Origem · Contexto · Especial". |
| 30 | Ver em quais textos um personagem aparece | ficha | 1 | 1 | Abrir "Aparece em". |
| 31 | Ir da ficha a um texto em que o personagem aparece | ficha | 2 | 2 | "Aparece em" → texto. |
| 32 | Ver um lugar do mundo | `/mundo` | 2 | 2 | "Lugares" → entrada (âncora na parte). |
| 33 | Ampliar uma imagem de contexto e fechar | texto com imagem | 1 + 1 | 1 + 1 (ou Esc) | Toque na figura → diálogo → fechar. |
| 34 | Ver a linha do tempo | `/mundo` | 1 | 1 | "Linha do tempo". |
| 35 | Mostrar um trecho recolhido por spoiler | qualquer tela com trecho marcado | 1 | 1 | "Mostrar mesmo assim". |
| 36 | Voltar da ficha, do Mundo ou de uma parte ao texto de origem | ficha / `/mundo` / parte | 1 | 1 | "Voltar ao texto" (já existe na ficha; estender a `/mundo` e às partes quando houver `?de=`). |
| 37 | Alternar ler/ouvir no mesmo capítulo | página do texto com áudio | 1 | 1 | Bloqueada por D9. Especificada para quando houver faixa. |
| 38 | Escrever a sinopse de uma obra | página do documento no admin | 1 + digitação | 1 + digitação | Campo "Sinopse" com salvamento automático. |
| 39 | Marcar um trecho como revelação | página do documento no admin | 3 | 3 | Selecionar trecho → "Revelação" na barra → escolher a obra que revela. |
| 40 | Conferir o site como quem não leu nada | entrada do admin | 2 | 2 | "Ver como leitora" → "Sem leituras". |

### 3.3 Fluxo principal: descobrir → abrir obra → ler/ouvir → continuar → personagem → universo → voltar

| Passo | Tela | Ação | Toques (mobile / desktop) | Garantia |
|---|---|---|---|---|
| 1. Descobrir | `/` | Carrossel por obra; o 1º slide é o Mundo | 0 / 0 | Hero e 1 ação primária visíveis sem rolagem (HOME-01). |
| 2. Abrir a obra | `/` → `/mundo` ou `/livro/01` | Botão do slide | 1 / 1 | Sem página intermediária obrigatória (LEI-04). |
| 3. Ler / ouvir | Leitor | Ler; "Ouvir" mostra "Áudio em breve" (D9) | 0 / 0 | Nenhum número na leitura (LEI-05). |
| 4. Continuar | Leitor (fim) | "Próximo: [título]" | 1 / 1 | Sem beco sem saída (LEI-03). |
| 5. Conhecer personagem | Leitor → ficha | Sumário → "Neste capítulo" → nome | 2 / 1 | Só personagens já citados até ali; conexões filtradas (§5). |
| 6. Explorar universo | Ficha → `/mundo` ou parte | Link de conexão, lugar ou "Ver no Mundo" | 1 / 1 | Trechos marcados recolhidos. |
| 7. Voltar à leitura | Ficha / Mundo / parte → leitor | "Voltar ao texto" | 1 / 1 | Mesmo parágrafo (`scrollY` igual, MUN-01). |
| Retorno em outra visita | `/` | "Continuar: [título]" | 1 / 1 | Parágrafo exato (LEI-02). |

Total do ciclo completo (passos 2 a 7): 6 toques no mobile, 5 no desktop.

---

## 4. Especificação por tela

Formato fixo por tela: objetivo, conteúdo em ordem, estados, mobile (390×844) e desktop (1440×900). Os estados globais seguem HEU-02: carregando = skeleton `#EDF0E9` nas proporções reais; vazio = espaço de imagem + 1 frase + no máximo 1 ação; erro = 1 frase em português + "Tentar de novo".

### 4.1 Página inicial (`/`) · ajustar

| Item | Especificação |
|---|---|
| Objetivo | Levar a visitante ao primeiro texto em 1 toque e a quem volta ao ponto exato em 1 toque. |
| Conteúdo (ordem) | 1) Hero "Korú" (Bricolage 800, `--text-hero`) à esquerda e carrossel por obra: Mundo (1º), Bíblia, Contos, Livro (D1). Cada slide: grafismo Faixas ou imagem `slot-inicio` no 1º, rótulo, título, 1 frase, ação principal, "Áudio em breve" quando aplicável. 2) "Comece por aqui". 3) Biblioteca: índice 1 linha por obra (§4.2). 4) Rodapé. |
| Estado vazio | Nenhuma obra no ar: hero + `slot-vazio` + "O mundo ainda está sendo escrito." Sem ação se nada estiver publicado. |
| Carregando | Hero no HTML inicial; seções abaixo da dobra em boundary próprio (já existe). Skeleton das linhas do índice. |
| Erro | Catálogo indisponível: hero com Mundo (estático) e a frase "Não foi possível carregar a lista de obras." + "Tentar de novo". |
| Mobile | 1 slide + espiada do próximo, scroll-snap nativo, sem setas, sem autoplay. Índice mostra só bolinha, título e selo "Lido". |
| Desktop | Setas do carrossel visíveis. Índice com colunas extras (tipo, status). |
| Ajustes | (a) "Comece por aqui": card "Contos" aponta para o 1º conto da ordem canônica (`amara`), não `temiku`. (b) Rótulos numerados ("01 · Mundo", "01"–"04") conflitam com "sem números" de HOME-02: decidir (A9). |

### 4.2 Biblioteca (índice da home + `/contos`) · ajustar + nova

| Item | Especificação |
|---|---|
| Objetivo | Mostrar tudo o que pode ser lido, com status de leitura, e levar ao texto em 1 toque. |
| Escopo real do catálogo | 1 livro (12 capítulos + epílogo), 9 contos, 13 itens de bíblia, Mundo (`lib/navigation.ts`). Com esse volume, busca e filtro ficam mínimos: a busca é a global (MUN-06) e o único filtro é por tipo de conto. |
| Conteúdo da linha | Capa 2:3 (imagem do Arquivo ou Faixas por slug), bolinha da cor da obra, título, tipo (Origem, Contexto, Especial, que já existem nos títulos do catálogo), sinopse de até 2 linhas, status. A linha inteira é um único `<a>` (HOME-02). |
| Status para a leitora | "Lido" (completou > 95%), "Continuar" (entre 3% e 95%), sem selo (não aberto). Proposta adicional: obra com estado editorial "Agendado" aparece como "Em breve", sem link (pendência A4). Nunca porcentagem. |
| Sinopse | Só texto escrito pela autora no campo "Sinopse" do admin. Sem sinopse cadastrada, a linha mostra só título e tipo (sem texto provisório). |
| Ordem | Canônica e fixa: Livro antes dos contos; contos amara → oruku → beku → obaru → kemdi → temi → orike → demais publicados. Sem ordenação pela leitora (HOME-02). |
| Filtro (`/contos`) | Seletor segmentado "Todos · Origem · Contexto · Especial" (IDV-04, tipo "seletor segmentado"). Estado do filtro na URL (`?tipo=origem`). |
| Spoiler | Linha de conto marcado como revelação de outra obra (caso Kairo, pendência A2) segue §5.4. |
| Vazio | `/contos` sem nenhum conto no ar: `slot-vazio` + "Os contos ainda estão sendo escritos." + "Ler o Livro". Filtro sem resultado: "Nenhum conto deste tipo ainda." + "Ver todos". |
| Carregando | 6 linhas skeleton com capa 2:3 e 2 barras de texto. |
| Erro | "Não foi possível carregar os contos." + "Tentar de novo". |
| Mobile | Capa 64px de largura à esquerda, título e tipo; sinopse em 2 linhas; filtro em segmentado rolável na horizontal dentro do próprio contêiner. |
| Desktop | Grade de cards 2:3, 4 por linha (switch-lit), título 400→700 no hover sem deslocar layout (IDV-07). |

### 4.3 Página da obra · Livro (`/livro`) · nova

| Item | Especificação |
|---|---|
| Objetivo | Dar contexto à obra (sinopse, capítulos, personagens) sem bloquear quem quer só ler. |
| Regra de acesso | Não fica no caminho da tarefa 1: o carrossel e "Continuar" levam direto ao texto. `/livro` é alcançada pela nav (A1), pela linha "O Livro" do índice e pelo sumário do leitor ("Sobre o Livro"). |
| Conteúdo (ordem) | 1) Capa (imagem `slot-livro` ou Faixas), 55svh máx. no mobile. 2) Título "A História de Temiku" (Newsreader 500). 3) Sinopse da autora. 4) Ação primária única: "Começar a ler" (sem progresso) ou "Continuar: [capítulo]" (com progresso). 5) "Ouvir": "Áudio em breve" desabilitado (D9). 6) Capítulos: linhas com numeral + título, selo "Lido". 7) "Neste livro": personagens já citados nos capítulos lidos (§5.4). |
| Vazio | Nenhum capítulo no ar: capa + "O Livro ainda está sendo escrito." Sem ação. |
| Carregando | Skeleton da capa + 13 linhas. |
| Erro | "Não foi possível abrir o Livro." + "Tentar de novo". |
| Mobile | Capa sangrando a tela; lista de capítulos em linhas de 48px; "Neste livro" recolhido em `<details>`. |
| Desktop | Capa à esquerda (5 colunas), título, sinopse e ação à direita; lista em largura de leitura (60–75 caracteres). |

### 4.4 Leitor (`/livro/[capitulo]`, `/contos/[personagem]`, `/biblia/[parte]`) · existe

| Item | Especificação |
|---|---|
| Objetivo | Ler sem ruído e seguir para o próximo texto. |
| Conteúdo (já implementado em `LeituraShell`) | Capa (≤ 55svh), título, corpo, bloco final "Próximo: [título]" + "Voltar". Flutuantes "Sumário" e "Ouvir". Sumário com progresso embutido, ajuste de texto, imersivo, "Neste conto/capítulo". Glossário na 1ª ocorrência do termo. |
| Ajustes | (a) Glossário: termos com definição marcada como revelação usam a definição segura (§5.5). (b) "Neste capítulo": lista só personagens citados até o parágrafo atual ou em textos já concluídos (§5.4). (c) Sumário ganha a linha "Sobre o Livro" (link para `/livro`). (d) Imagens de contexto inline (§4.10). |
| Vazio | Texto em rascunho: 404 da identidade (ADM-02). |
| Carregando | Skeleton de capa + título + 6 linhas de corpo. |
| Erro | `erro-leitura.tsx`: "Não foi possível abrir este texto." + "Tentar de novo". |
| Mobile | Cabeçalho compacto (3 controles) + 2 flutuantes; total ≤ 5 controles fora do corpo (LEI-05). Interface some ao rolar (LEI-06). |
| Desktop | Painel sticky sage à direita com sumário e player compacto no topo do painel. |

### 4.5 Experiência de áudio · existe, inativa por D9

| Item | Especificação |
|---|---|
| Objetivo | Ouvir o mesmo texto, com troca entre ler e ouvir sem perder a posição, quando houver narração real. |
| Componentes existentes | `components/audio/`: `audio-root` (um único `<audio>` no layout do leitor), `audio-store`, `mini-player`, `ouvir-botao`, `player-sumario`, `player-inicio`, `velocidade`; `components/home/audio-em-breve.tsx`; `lib/audio/sincronia.ts`, `mapa-publicacao.ts`, `media-session.ts`. |
| Estado A · sem faixa (produção hoje, todas as obras) | Botão secundário desabilitado com ícone Headphones e o texto "Áudio em breve". Segundo sinal além da forma: o próprio texto (IDV-03). Sem mini-player, sem espaço reservado. |
| Estado B · faixa publicada, sem mapa por parágrafo | "Ouvir" toca do início ou da posição salva. Mini-player persistente entre rotas do leitor. Sem "Ouvir daqui", sem destaque de parágrafo, sem rolagem acompanhando a voz. |
| Estado C · faixa publicada com mapa real (`MapaParagrafos`) | Tudo do B + "Ouvir daqui" (2 toques), marcador lateral no parágrafo atual (fio preto 2px), rolagem acompanha a voz, "Voltar à voz" após rolagem manual (AUD-05). |
| Alternar ler/ouvir | Um só controle de posição: ao pausar no estado C, o texto rola até o parágrafo da voz; ao tocar "Ouvir" no meio do texto no estado C, a voz começa no parágrafo visível. No estado B, a troca não move o texto (sem dado para isso). |
| Persistência | O `<audio>` vive em `app/(viewer)/layout.tsx`, fora de `children`: segue tocando na navegação para ficha, Mundo e partes. No fim da faixa oferece o próximo texto, sem tocar sozinho. |
| Mini-player | Mobile: fixo na base, ≤ 64px + safe-area, até 4 controles (play/pausa, −15 s, +15 s, menu com velocidade), trilho 1px preto, título em sans. Desktop: compacto no topo do painel do sumário. |
| Erros | Falha de carregamento: "Não foi possível tocar o áudio." + "Tentar de novo"; a leitura não é afetada. Sem autoplay em nenhum caso (AUD-02). |
| Demonstração | As faixas `som-demo` existem só fora de produção, para teste. Nunca aparecem como narração. |

### 4.6 Mundo (`/mundo`) · ajustar

| Item | Especificação |
|---|---|
| Objetivo | Porta da Bíblia (D2): regras primeiro, depois quem, onde e quando. |
| Conteúdo (ordem) | 1) Espaço de imagem `slot-mundo` + busca. 2) "Por onde começar". 3) As 13 regras (lidas de `parte-06`, já implementado). 4) Personagens (bolinha, nome, espécie). 5) Lugares (nova linha de índice → §4.8). 6) Linha do tempo (nova linha → §4.9). 7) Bíblia (partes em `<details>`). 8) Fim: "Ler o Livro" + "Ler os Contos" + "Perguntas ao mundo". |
| Limite | ≤ 32 focáveis (MUN-03). As 2 linhas novas cabem: Lugares e Linha do tempo são 1 focável cada; o sumário ganha 2 entradas. Medir após a mudança. |
| Spoiler | Personagens cujo nome é revelação de obra ainda não lida ficam fora da lista até a leitura (§5.4). |
| Voltar ao texto | Se aberta com `?de=`, mostra "Voltar ao texto" no topo (tarefa 36). |
| Estados | Vazio, carregando e erro já implementados (`EstadoVazio`, `loading.tsx`, `erro-mundo.tsx`). |
| Mobile | Coluna única no `LeituraShell`; sumário em sheet. |
| Desktop | Coluna de leitura + painel sticky com sumário. |

### 4.7 Personagem (`/personagens/[nome]`) · ajustar

| Item | Especificação |
|---|---|
| Objetivo | Conhecer o personagem e voltar ao texto, ou ir ao conto dele. |
| Primeira dobra (existe) | Nome, bolinha, imagem (ou capa gerada; Oruku sem imagem, só cor azul-fria e rastro), 1 frase, "Ler o conto de [nome]" (ação primária), "Voltar ao texto" quando há `?de=`. Máximo 4 blocos (MUN-02). |
| Recolhidos (existe) | Espécie, Corpo, Marcas, Estado, Conexões em `<details>`. |
| Relações (ajustar) | "Conexões" lista nome + 1 linha do vínculo (dados em `components/lore/fichas.ts`). Conexão marcada como revelação some da lista até a leitura (§5.4). Exemplo real que exige decisão: Temiku → Kairo, "Contraponto: excesso e ausência de memória" (A2). |
| Participações (nova) | `<details>` "Aparece em": textos em que o personagem é citado, derivados de `personagensCitados()` (`lib/glossary.ts`) sobre os textos publicados. Ordem canônica. Selo "Lido". Textos que só citam o personagem como revelação (ex.: Kairo no capítulo 12) aparecem apenas se a leitora já leu o texto (§5.4). |
| Vazio | Personagem sem ficha publicada: 404 da identidade. "Aparece em" sem itens: o bloco não é renderizado. |
| Carregando / erro | Já existem (`loading.tsx`, `error.tsx`). |
| Mobile | Imagem até 55svh; `<details>` com alvo ≥ 44px. |
| Desktop | Imagem à esquerda, texto à direita; "Aparece em" em linhas de índice. |
| Regra de corpo | Texto e imagem: quadrúpedes com chifres; marcas Isilo-Ori só na testa e nas bordas dos olhos; nada de mãos ou palmas (exceto Kairo, humana, segundo `parte-05`). |

### 4.8 Lugares e mapa (`/biblia/glossario-de-lugares` + `/biblia/parte-02`) · ajustar

| Item | Especificação |
|---|---|
| Objetivo | Localizar um lugar citado e entender onde fica em relação aos outros. |
| Fonte | `content/biblia/parte-02-geografia.md` (dimensões cosmológica, continental, regional, comunitária, institucional) e `glossario-de-lugares.md` (16 entradas: Akwu, Base de Orike, Bomi-Weh, Chi-Oa, Círculo Azul-Frio, Clareira Leste, Clareiras de Ima-ri, Ikwe, Ima-ri, Jobi-Ariku, Jobi-Koro, Njia-Kwe, Nzu-Chi, Omi-Kwe, Orunjó, Rimba Ngozi). |
| Linha "Lugares" no Mundo | Leva a `/biblia/glossario-de-lugares`. |
| Estrutura proposta | Sumário da parte agrupado pelas 5 dimensões de `parte-02` (só agrupamento visual; nenhum texto novo). Cada entrada tem âncora estável (`#rimba-ngozi`) para a busca, o glossário inline e "Aparece em". |
| Mapa | Espaço de imagem "Mapa de Ikwe" (proporção fixa, `next/image`, alt obrigatório), editável no Arquivo. Sem imagem enviada: o espaço não aparece (não há mapa desenhado em código, IDV-06). O conteúdo do mapa é decisão da autora (A6). |
| Interação com o mapa | Toque abre o diálogo de imagem ampliada (§4.10). Sem pontos clicáveis sobre o mapa nesta fase (exigiria coordenadas canônicas que não existem). |
| Luz | Qualquer imagem de lugar respeita: luz vem do teto do Akwu; Bomi Veh com fosforescência horizontal, nunca de baixo para cima. Vale como critério de aprovação da imagem no admin (texto de ajuda). |
| Estados | Os do leitor (§4.4). |
| Mobile | Sumário por dimensão em sheet; tabelas em contêiner rolável rotulado (MUN-03). |
| Desktop | Sumário sticky com as 5 dimensões. |

### 4.9 Cronologia (`/biblia/parte-08`) · ajustar

| Item | Especificação |
|---|---|
| Objetivo | Ver as seis eras em ordem e o que cada uma muda no mundo. |
| Fonte | `parte-08-linha-do-tempo.md`: Era I (Akwu Primeiro), II (Origem), III (Florescimento), IV (O Grande Silêncio), V (Retorno), VI (A Costura). |
| Linha "Linha do tempo" no Mundo | Leva a `/biblia/parte-08`. |
| Estrutura proposta | Mesmo `LeituraShell`. Cada era é um rótulo de capítulo (numeral romano permitido por P5) seguido do texto. No desktop, o numeral fica na margem como o "Ch. N" do switch-lit. Sem gráfico de linha do tempo desenhado. |
| Spoiler | Eventos 3 e 4 da Era V e toda a Era VI descrevem, segundo o próprio texto, a restauração do Bomi Veh por Temiku, o pagamento com memória afetiva, a fratura do teto e a chegada de Kairo. São candidatos a marcação como revelação (A3). Até a decisão, a especificação não presume nada: só oferece o mecanismo (§5). |
| Estados | Os do leitor. |

### 4.10 Imagens em contexto (substitui a galeria) · nova

| Item | Especificação |
|---|---|
| Decisão | Galeria fora do site (D8). Nenhuma tela lista imagens soltas. |
| Onde a imagem aparece | (1) Capa da obra (Arquivo → Capas; sem imagem, Faixas). (2) Retrato do personagem na ficha (Arquivo → Personagens; Oruku nunca). (3) Espaços de abertura (`slot-inicio`, `slot-livro`, `slot-contos`, `slot-mundo`, `slot-entrar`, `slot-vazio`, `slot-nao-encontrado`, `slot-manutencao`, já existentes). (4) Figura dentro de um texto da bíblia (nova): imagem com legenda curta, inserida pela autora no editor, no ponto do texto a que se refere. (5) Mapa (§4.8). |
| Figura em texto | `next/image` com proporção reservada, alt obrigatório (≤ 200 caracteres, como `LIMITE_ALT`), legenda em sans `--text-ui`, alinhada à esquerda. Largura da coluna de leitura. Máximo de 1 figura por seção para não competir com o texto (pendência A7 confirma). |
| Ampliar | 1 toque abre diálogo acessível (A11Y-05): imagem em tela inteira sobre `#1C1C1C`, legenda, botão "Fechar" com rótulo; Esc fecha e devolve o foco. Sem navegação entre imagens (não é galeria). |
| Uso nos contos e no livro | Não proposto: os textos literários ficam sem imagem inline, só a capa. Mudança só com decisão da autora (A7). |
| Admin | Arquivo → Imagens ganha "Imagens de contexto" (mapa e figuras), e perde o uso residual "Galeria". |
| Regra de conteúdo | Imagem com personagem segue a morfologia (quadrúpedes com chifres, sem mãos). Luz do teto. O texto de ajuda do envio lembra as duas regras. |

### 4.11 Busca (global) · existe

| Item | Especificação |
|---|---|
| Objetivo | Achar um termo, personagem, lugar ou trecho em ≤ 3 toques + digitação. |
| Ajuste | Resultados vindos de trecho marcado como revelação aparecem com o rótulo "Revela [obra]" e sem o trecho de contexto; abrir leva ao trecho recolhido (§5.5). `_spoilers/` nunca indexado. |
| Vazio | 1 frase com sugestão ("Nada com esse nome. Tente Akwu ou Bomi Veh."), termos reais do glossário. |
| Mobile / desktop | Tela inteira com `dvh` no mobile; diálogo com Ctrl+K e "/" no desktop (existe). |

### 4.12 Perguntas ao mundo · existe

| Item | Especificação |
|---|---|
| Objetivo | Perguntar e ler respostas aprovadas. |
| Ajuste | Na moderação, aviso quando a resposta cita conteúdo marcado como revelação (§5.6). Respostas públicas com revelação ficam recolhidas pelo mesmo componente do leitor. |

### 4.13 Admin · sistema editorial

| Tela | Status | Objetivo | Conteúdo e estados relevantes para esta especificação |
|---|---|---|---|
| Início (`/admin`) | existe | Escrever e ver a saúde do site | 1 ação primária "Novo texto"; linha de saúde; "Seu site em 3 passos". Pendência A10 sobre o rótulo. |
| Documento (`/admin/texto/[...slug]`) | ajustar | Editar, publicar, áudio, post | Editor estilo Google Docs (ADM-05). Novos: campo "Sinopse" (abaixo do título, 2 linhas, ajuda: "Aparece na lista de obras. Uma ou duas frases."); botão "Revelação" na barra (§5.3); bloco "Áudio" mostra "Nenhum áudio. Envie um arquivo para publicar." Vazio de sinopse: a lista do leitor mostra só título e tipo, e o admin avisa "Sem sinopse" na linha da obra. |
| Revelações (`/admin/arquivo/revelacoes`) | nova | Ver tudo o que está recolhido para quem não leu | Frase: "Trechos que só aparecem para quem já leu a obra indicada." Lista agrupada por obra que revela: trecho (1ª linha), onde está, "Ver no texto", "Desmarcar" (toast com "Desfazer", HEU-03). Vazio: "Nenhum trecho marcado. Marque no editor, pelo botão Revelação." |
| Imagens (`/admin/arquivo/imagens/[uso]`) | ajustar | Trocar qualquer imagem em ≤ 4 toques | Usos: Capas, Personagens, Home do site, Imagens de contexto. Galeria removida. Personagem Oruku sem espaço de imagem (aviso: "Oruku não tem imagem: aparece só a cor."). |
| Ver como leitora | ajustar | Conferir o site do ponto de vista da leitora | Duas opções: "Como quem leu tudo" e "Como quem não leu nada" (mostra todos os recolhimentos). |
| Leitoras, Cadastros, Configurações, Perguntas ao mundo, Home | existe | Conforme ADM-01 a ADM-06 e ANL-03 | Sem mudança de escopo. |

---

## 5. Proteção contra spoilers

### 5.1 Regra proposta

1. Só a autora define o que é revelação. O site não infere spoiler por texto, data ou personagem.
2. Uma revelação é um trecho (bloco de bíblia, entrada de glossário, conexão de ficha, item de "Aparece em", resposta pública, linha do catálogo) ligado a uma obra-gatilho: a obra cuja leitura revela aquilo (ex.: `livro/12`).
3. O trecho aparece aberto quando a leitora já concluiu a obra-gatilho (progresso > 95% em `ProgressoLeitura`, local ou sincronizado). Caso contrário, aparece recolhido.
4. Recolhido não é escondido em silêncio: mostra "Este trecho conta algo de [título da obra-gatilho]." e o botão "Mostrar mesmo assim" (1 toque, tarefa 35). A escolha vale para aquele trecho naquela sessão.
5. O aviso não usa desfoque, opacidade ou cor como sinal (IDV-03, D6). Forma: bloco `#EDF0E9`, raio 12px, ícone Phosphor `EyeSlash` com rótulo, texto `#000`.
6. Sem progresso conhecido (visitante nova, janela privada), vale "não leu nada".
7. Uma preferência de conta "Mostrar tudo, já li" (em `/entrar`, painel da conta) abre todas as revelações. Proposta, sujeita a A5.

### 5.2 Modelo de dados (proposta)

| Elemento | Onde mora a marca | Formato proposto |
|---|---|---|
| Bloco de bíblia | Markdown da parte | Diretiva de bloco com o slug da obra-gatilho (ex.: `:::revela livro/12` … `:::`). O `remark` atual (`lib/glossary-remark.ts`) é o ponto natural de leitura. |
| Entrada de glossário | `lib/glossary.ts` | Campo opcional `revela` + `definicaoSegura` (definição que não conta o evento). Sem `definicaoSegura`, o termo não é marcado no texto para quem não leu. |
| Conexão de ficha | `components/lore/fichas.ts` | Campo opcional `revela` em `Conexao`. |
| Personagem inteiro | `lib/characters.ts` ou estado editorial | Campo opcional `revela`: some da lista de `/mundo`, da busca e de "Neste capítulo" até a leitura. A ficha direta por URL mostra o aviso de 5.1.4 antes do conteúdo. |
| Obra do catálogo | `lib/navigation.ts` ou banco | Campo opcional `revela`: a linha da obra no índice mostra "Leia depois de [obra]" no lugar da sinopse. |
| Resposta pública | Moderação | Marca opcional ao aprovar. |

### 5.3 Fluxo da autora

| Passo | Ação | Toques |
|---|---|---|
| 1 | Selecionar o trecho no editor | 0 (seleção) |
| 2 | "Revelação" na barra de ferramentas | 1 |
| 3 | Escolher a obra-gatilho numa lista em ordem canônica | 1 |
| 4 | Confirmar ("Marcar") | 1 |
| Resultado | Trecho com fio lateral 2px preto e etiqueta "Revela: [obra]" no editor; aparece em Arquivo → Revelações | 3 no total |

### 5.4 Comportamento por contexto

| Contexto | Leitora que não leu a obra-gatilho | Leitora que leu |
|---|---|---|
| Parte da bíblia | Bloco recolhido com aviso | Bloco aberto |
| `/mundo` · lista de personagens | Personagem marcado não aparece | Aparece |
| Ficha · Conexões | Conexão marcada não aparece | Aparece |
| Ficha · Aparece em | Lista só textos já lidos + o conto do próprio personagem quando não marcado | Lista completa |
| Leitor · Neste capítulo | Personagens citados até o parágrafo atual (nunca adiante no texto) | Idem |
| Glossário inline | `definicaoSegura`; sem ela, termo sem marcação | Definição completa |
| Busca | Resultado com rótulo "Revela [obra]", sem trecho de contexto | Normal |
| Índice da home e `/contos` | "Leia depois de [obra]" no lugar da sinopse | Normal |
| `og:image` e posts sociais | Nunca usam conteúdo marcado | Idem |
| Próximo texto (LEI-03) | Segue a ordem canônica; não muda por spoiler | Idem |

### 5.5 Riscos encontrados no conteúdo atual (sem decidir cânone)

| # | Achado | Onde | Por que importa |
|---|---|---|---|
| R1 | `content/biblia/_spoilers/kairo.md` diz: "Kairo é elemento de surpresa narrativa (plot twist com Temiku). Não integrar à bíblia consolidada nem a partes públicas até liberação editorial." | `_spoilers/kairo.md` | Instrução da autora em conflito com o estado atual (R2–R5). |
| R2 | Kairo está na ficha pública, no catálogo de contos e na lista de personagens | `lib/navigation.ts` (`CONTOS_ITEMS`, `PERSONAGENS_ITEMS`), `lib/characters.ts` (`characterOrder`), `components/lore/fichas.ts` (conexão de Temiku) | Visível em `/mundo`, na busca e na ficha de Temiku, se publicados. |
| R3 | Kairo aparece em partes públicas da bíblia | `parte-00`, `parte-01`, `parte-05` (anexo), `parte-08` (Era VI), `glossario-de-koru` | O percurso começa pelo Mundo (D2): a leitora chega à bíblia antes do Livro. |
| R4 | Kairo tem definição no glossário inline | `lib/glossary.ts` linha "Kairo" | Aparece em sheet ao tocar o termo. Nos textos do livro, Kairo é citada só no capítulo 12. |
| R5 | Divergência de era: `_spoilers/kairo.md` diz "Era V, contemporânea de Temiku"; `parte-05`, `parte-08` e `lib/glossary.ts` dizem chegada no fim da Era V / início da Era VI | bíblia e `_spoilers` | Inconsistência de cânone; resolver com `/update-bible`, não no site. |
| R6 | `parte-08` (Era V, eventos 3 e 4) descreve a restauração do Bomi Veh por Temiku, o pagamento com memória afetiva e a fratura do teto | `parte-08-linha-do-tempo.md` | Os títulos dos capítulos 11 ("O que ela paga") e 12 ("O retorno") sugerem que é o desfecho do Livro. Confirmar com a autora (A3). |

### 5.6 Moderação de perguntas

Respostas geradas para "Perguntas ao mundo" podem citar a bíblia inteira. Proposta: na aprovação, o admin mostra "Esta resposta cita um trecho marcado como revelação ([obra])" quando a resposta contiver termos de entradas marcadas; a autora escolhe "Publicar recolhida" ou "Não publicar". A geração da resposta não deve consultar `_spoilers/` (já fora do índice). Conferir se o bloqueio de "spoiler" em `app/api/koru-chat/route.ts` cobre os trechos marcados (A8).

---

## 6. Direção de arte

### 6.1 O que já existe no design system

| Camada | Existe | Fonte |
|---|---|---|
| Cores de base | `paper #F9F9F7`, `ink #000`, `ink-soft #1C1C1C`, `mist-50 #F0F3EE`, `mist-100 #EDF0E9`, `mist-200 #D2DDD2`, `overlay` | `app/globals.css` `@theme` |
| Cores de ilustração e personagem | `coral`, `pinho`, `amarelo`, `rosa-palido`, `petroleo`, `azul` | idem; mapeamento por personagem em `lib/characters.ts` |
| Cores de Korú | `oru #E8B64C`, `temu #B7A6E0`, `bomi #C9B8F2`, `solido #4A4458`, `azulfrio #8FC3E6` | idem |
| Famílias | Instrument Sans (interface), Newsreader (leitura e títulos de obra), Bricolage Grotesque 800 (marca e seção), DM Mono (créditos) | `lib/fonts.ts`, `app/fonts/` |
| Escala tipográfica | `caption 12`, `ui 15/19`, `nav 18/20`, `nav-sheet 22/27`, `obra 20/23`, `read 18/27`, `read-lg 25/34`, `title 38/36`, `title-lg 63/60`, `caps 56/44`, `caps-lg 64/50`, `section 48/40`, `section-lg 68/50`, `marca 26`, `hero clamp(88→160)` | `@theme` |
| Raios | 6 (botão, capa), 12 (painel), 24 (sheet), pílula | `@theme` |
| Sombras | `pill`, `float`, `sheet` | `@theme` |
| Breakpoints | 576 / 768 / 992 / 1200 / 1440 | `@theme` |
| Movimento | `duration-fast 150`, `base 200`, `slow 300`, sempre `ease`; cobertura de `prefers-reduced-motion` | `@theme` + bloco `@media` |
| Layout | `header-h 56`, `player-h`, `flutuantes-h`, `publicar-h`, `gutter 18`, `grid-max 1440`, `line`, `line-soft` | `@theme` |
| Foco | Anel visível em `:focus-visible`, variante para superfície escura | `app/globals.css` (fora do `@theme`) |
| Grafismo | Série Faixas: 6 estilos (`tijolos`, `colunas`, `cortina`, `barras`, `faixas`, `escada`), semente pelo slug, par de cores da obra, luz do teto na metade de cima, grão | `lib/grafismo/faixas.ts`, `base.ts`, `grao.ts`, `mapa.ts` |
| Ícones | Phosphor, `regular` por padrão, `bold` só ativo | `@phosphor-icons/react` |
| Componentes | Botão (3 tipos), botão flutuante, segmentado, sheet, diálogo, accordion, toast, input, textarea, label, tabela, skeletons, estado vazio, imagem, espaço de imagem, bolinha de personagem, cabeçalho de seção, item de menu, marca | `components/ui/`, `components/koru/`, `components/nav/` |

### 6.2 Lacunas

| # | Lacuna | Proposta (sem mudar fontes, caixa nem cores da marca) |
|---|---|---|
| L1 | Não há tokens semânticos de estado (erro, sucesso, aviso, informação). Hoje cada tela decide. | Papéis sobre valores existentes: `--estado-erro-fundo: mist-100`, texto `ink`, ícone `WarningCircle` + fio lateral 2px `ink`; sucesso = toast `ink-soft` com texto `paper`. Cor de personagem nunca é cor de texto (coral `#E06861` sobre `paper` fica abaixo de 7:1). |
| L2 | Anel de foco vive fora do `@theme` | Promover a `--focus-ring: 2px solid var(--color-ink)` e `--focus-offset: 2px`, com variante `paper` em superfície escura. |
| L3 | Espaçamentos de seção não são tokens (80–90 mobile, 160 desktop; topo de texto 66/132; fim de capítulo 83/123; respiro entre capítulos 130–180) | Criar `--space-secao`, `--space-secao-lg`, `--space-topo-texto`, `--space-topo-texto-lg`, `--space-fim-texto`, `--space-entre-capitulos`. |
| L4 | Não há tokens de camada (z-index) para cabeçalho, flutuantes, mini-player, sheet, diálogo, toast | Escala fixa de 6 níveis nomeados. Evita a colisão já vista entre chat e voltar-ao-topo (MOB-02). |
| L5 | Faltam papéis tipográficos para legenda de figura, rótulo de aviso de spoiler e numeral de era | Reusar `caption`/`ui` (legenda e aviso) e o rótulo de capítulo existente (numeral de era). Não criar tamanho novo. |
| L6 | Matriz de estados por componente não está escrita | Ver 6.3. |
| L7 | `--text-caption` 12px está abaixo do mínimo útil para rótulos longos no mobile | Restringir `caption` a créditos e legendas de até 1 linha; qualquer texto de ajuda usa `ui` 15px. |
| L8 | Espaço de imagem "Mapa" e "Imagem de contexto" sem proporção definida | Mapa 3:2 (paisagem); figura 4:3; ambos com fundo `mist-100` enquanto carregam (sem CLS). Confirmar com a autora (A6, A7). |
| L9 | Numerais na home ("01 · Mundo", "01"–"04" em "Comece por aqui") contra HOME-02 | Decisão da autora (A9). |
| L10 | Cores de Korú sem regra de uso escrita fora das capas | Regra: só em capas Faixas, bolinhas (com borda 1px preta) e, no estado C do áudio, nunca. Nunca como fundo de texto corrido. |

### 6.3 Matriz de estados por componente (alvo)

| Componente | Padrão | Hover (só `hover:hover`) | Foco | Ativo / pressionado | Desabilitado (2º sinal) | Carregando | Erro |
|---|---|---|---|---|---|---|---|
| Pílula preta | `ink` / texto `paper` | sobe 3–5px, 150ms | anel 2px offset 2px | sem deslocamento | texto explica o motivo | rótulo vira "Publicando…" e bloqueia duplo envio | toast com 1 ação |
| Pílula sage | `mist-100` | fundo `mist-200` | anel | `mist-200` | texto ("Áudio em breve") | idem | idem |
| Segmentado | fio `mist-200` | peso 700 | anel | item ativo `bold` + `aria-pressed` | n/a | n/a | n/a |
| Linha de índice | transparente | fundo `mist-50` + título 700 sem deslocar | anel na linha inteira | n/a | n/a | skeleton | frase + "Tentar de novo" |
| Flutuante 44–48px | `mist-100`, sombra `float` | fundo `mist-200` | anel | ícone `bold` | n/a | n/a | n/a |
| Campo | fio `ink` 1px | n/a | anel | n/a | rótulo "(indisponível)" | n/a | mensagem junto do campo + ícone |
| Aviso de revelação (novo) | `mist-100`, raio 12, ícone `EyeSlash` | botão sage padrão | anel | n/a | n/a | n/a | n/a |
| Figura (nova) | imagem + legenda | nenhum | anel na figura | abre diálogo | n/a | `mist-100` na proporção | imagem some, legenda fica |

---

## 7. Pendências que dependem da autora

| # | Pendência | Opções | Impacto |
|---|---|---|---|
| A1 | Destino dos links "Contos" e "Livro" da nav | (a) manter `/contos/amara` e `/livro/01`; (b) apontar para `/contos` e `/livro` (biblioteca e página da obra) | Com (a), `/contos` e `/livro` só entram pelo índice da home e pelo sumário. Com (b), +1 toque para quem começa a ler pela nav. |
| A2 | Kairo é público ou reservado | (a) seguir `_spoilers/kairo.md` e marcar Kairo, o conto, a ficha, a conexão com Temiku, o glossário e os trechos das partes 00, 01, 05 e 08 como revelação do capítulo 12; (b) liberar e apagar a nota do `_spoilers` | Define R1–R4 e a ordem do catálogo. |
| A3 | Era V (eventos 3 e 4) e Era VI revelam o desfecho do Livro? | Marcar ou não como revelação, e de qual obra | Define o que a cronologia mostra a quem começa pelo Mundo (D2). |
| A4 | Obras agendadas aparecem para a leitora como "Em breve"? | Sim / não | Status da Biblioteca. |
| A5 | Preferência "Mostrar tudo, já li" na conta | Sim / não | Escopo de §5.1.7. |
| A6 | Haverá mapa de Ikwe? Quem o produz e em que proporção? | Imagem enviada pela autora / sem mapa | Espaço "Mapa" em §4.8; nada é desenhado em código. |
| A7 | Figuras dentro dos textos | Só na bíblia / também em contos e livro / nenhuma | Escopo de §4.10. |
| A8 | Respostas de "Perguntas ao mundo" podem citar revelações? | Publicar recolhida / não publicar | §5.6. |
| A9 | Numerais nos rótulos da home ("01 · Mundo", "01"–"04") | Manter (emenda à HOME-02) / tirar | Conformidade com HOME-02 e LEI-05. |
| A10 | Rótulo da 1ª porta do admin | "Início" (código) / "Escrever" (ADM-01) | Conformidade com ADM-01. |
| A11 | Sinopses de cada obra | Texto da autora para Livro e cada conto | Sem sinopse, a Biblioteca mostra só título e tipo. |
| A12 | Ordem do "Comece por aqui": o card "Contos" abre `temiku`; a ordem canônica abre `amara` | Alinhar com a ordem canônica / registrar exceção | Coerência entre home, catálogo e `CLAUDE.md`. |
| A13 | Inconsistência de era de Kairo (R5) | Corrigir na bíblia via `/update-bible` | Cânone; não é decisão de interface. |
| A14 | Narração real | Gravar e publicar por obra | Libera tarefas 6, 7 e 37 e os estados B e C do áudio. |
| A15 | Critério ADM-03 ainda lista "galeria" entre os 4 tipos de imagem | Trocar por "Imagens de contexto" | Alinha os critérios à D8. |
