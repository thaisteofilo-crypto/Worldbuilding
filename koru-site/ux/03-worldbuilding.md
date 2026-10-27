# 03 · Benchmark de worldbuilding e universos ficcionais

Data: 2026-10-27 · Escopo: como sites de lore apresentam um mundo sem sobrecarregar, e o que disso vale para o Arquivo de Korú.
Restrições aplicadas: identidade v2 "Arquivo" (Barlow Condensed 700 caixa alta, Newsreader 400, IBM Plex Mono; nunca itálico), mobile-first, lei da parcimônia.

Grau de confiança das fontes: (C) confirmado em página oficial ou documentação; (S) fonte secundária (review, imprensa, fórum); (I) inferência a partir do padrão conhecido, sem verificação direta nesta pesquisa.

---

## 1. Panorama em uma tabela

| Referência | Tipo | O que faz de melhor | O que evitar | Relevância p/ Korú |
|---|---|---|---|---|
| World Anvil | ferramenta / wiki pública | secrets e spoiler markers no artigo; timelines paralelas por era; mapas aninhados com pins | densidade de painéis, interface de "software" | alta (secrets, eras) |
| LegendKeeper | ferramenta | wiki + mapas com pins linkados + boards + timeline em 3 vistas (Gantt, lista, calendário); permissões por pin | ferramenta de mestre, não de leitor | média (pins → verbetes) |
| Campfire | app de escrita | módulos separados: Encyclopedia, Relationships (teia/árvore), Timeline com várias linhas de enredo | 17 módulos = excesso de escolha | média (teia de relações) |
| Kanka | ferramenta | @menções que se atualizam quando a entidade muda de nome; tooltip ao passar o ponteiro | tooltip padrão some ao tirar o ponteiro, não serve no toque | alta (glossário inline) |
| Coppermind (Sanderson) | wiki de fã curada | política de spoiler em camadas: nada pré-lançamento, aviso por livro no topo da página ou seção, "spoiler redirect" para revelações grandes, "Time Machine" (versão da wiki sem os spoilers de um livro) | aviso textual cansa | muito alta |
| Tolkien Gateway | wiki | infobox padronizada (nomes, povo, nascimento/morte, família, pronúncia com áudio, linha do tempo) | infobox longa demais, inconsistente entre povos (debate interno desde 2009) | alta (ficha) |
| Pottermore original (2011-2019) | leitura acompanhada | cada capítulo dividido em "Moments": cenas ilustradas em camadas com pequena interação; escritos inéditos da autora destravados no percurso | excesso de mecânica de jogo; foi reduzido em 2015 e descontinuado em 2019 | muito alta (lore preso à cena) |
| Universe / mapa de Runeterra (Riot, Arcane) | hub de lore | mapa como navegação principal; hover em região mostra resumo curto e personagens; clique abre painel lateral com ficha, conto, galeria | mapa pesado, conteúdo espalhado | média (Akwu como mapa) |
| Critical Role (wiki Fandom + subreddit) | wiki de fã | convenção de tag "[Spoilers C#E##]" = "até e incluindo episódio X" | a wiki em si tem só aviso geral, não filtra | média (sintaxe de progresso) |
| Hollow Knight / Elden Ring (e wikis) | lore fragmentado em jogo | lore em descrições de itens, tabuletas, falas soltas; o leitor monta o mundo | sem a wiki, peças-chave se perdem (crítica recorrente) | alta (fragmento como unidade) |
| Dune (sites oficiais de filme / glossário do livro) | glossário | o próprio livro termina em "Terminologia do Império"; o leitor consulta sem sair do texto (I) | glossário só no fim exige ir e voltar | alta |
| Stray Gods | jogo-musical | música como estrutura narrativa; trilha publicada em edições Vermelha/Verde/Azul conforme o estilo de quem joga (C, loja) | site oficial pobre em lore | baixa-média (áudio por versão) |
| Netflix Dark (guia interativo, MediaMonks) | guia de série | seletor "onde você está" (temporada + episódio) filtra a árvore genealógica e todo o conteúdo; árvore cresce com o progresso; três logos indicam em qual mundo se está; easter eggs | árvore enorme no celular | muito alta |
| Mosby's Files (Tubik, Awwwards SOTD + Developer) | arquivo de pesquisa | navegação como argumento: sistema de pastas, abas e papel em CSS puro; cada arquiteto numa pasta | skeuomorfismo pode virar fantasia decorativa | muito alta (identidade "Arquivo") |
| The Boat (SBS, 2015) | graphic novel interativa | rolagem longa que vira evento: áudio web que cresce com a rolagem (Sam Petty), texto que balança com a tempestade, ramificações | não respeita reduce-motion; pesado em 2015 | muito alta (imersão sonora) |
| My Little Storybook (Lusion, Awwwards) | livro imersivo | voz narradora + design de som + WebGL | WebGL caro no celular | média |
| Switch-Lit Library (referência da autora) | biblioteca de contos | capa-card com título + autoria, destaque em carrossel lateral, poucas rotas no menu | a página pública não mostra áudio nem recursos imersivos | alta (porta de entrada) |

---

## 2. Práticas, fonte e aplicação a Korú

### 2.1 Bíblia/lore sem sobrecarregar

**P1. Fragmento como unidade, não artigo.** (Hollow Knight, Elden Ring, S) O mundo chega em pedaços curtos (descrição de item, tabuleta). Crítica conhecida: sem um lugar que junte os pedaços, o leitor se perde.
Aplicação: cada verbete da bíblia tem uma "Folha da ficha" de 2 a 4 linhas (o fragmento) e só depois a versão técnica completa, fechada por padrão. Ex.: "BOMI VEH. Substrato que guarda o que passou. Brilha baixo, de lado, quando lembra." Abrir = "Ler a ficha inteira". A bíblia (biblia/[parte]) vira índice de fichas, não de 9 partes longas.

**P2. Hierarquia de três camadas.** (World Anvil secrets + Coppermind "spoiler redirect", C/S)
Aplicação: camada 1 "Superfície" (o que qualquer leitor do capítulo 1 sabe), camada 2 "Arquivo" (técnico, tabelas dos 5/6 estados do Bomi Veh, 13 acordos), camada 3 "Selado" (revelações: origem de Temiku, estado de Oruku, Era VI). A camada 3 só abre com progresso de leitura (ver 2.5).

**P3. Pastas, não menus.** (Mosby's Files, C) A navegação imita a ação de um pesquisador abrindo pastas; abas e papel feitos em CSS.
Aplicação direta da identidade v2: componente Aba = seção (Bíblia, Livro, Contos, Personagens); Folha da ficha = verbete; Clipe = referência cruzada presa à folha; Borda rasgada = fim de fragmento/continuação em outro documento. Tudo em CSS (sem JS), leve no celular.

### 2.2 Glossário inline

**P4. Menção viva com prévia.** (Kanka @menções, C; World Anvil tooltips, I)
Aplicação: no MDX, termos marcados (Akwu, Ariku, Bomi Veh, Isilo-Ori, Jobi-Koro, Luz Limiar, Oru, Temu, Ubomi-chi, Onkweri, Azuri) viram link sublinhado tracejado. No toque, abre "Nota rasgada" como bottom sheet com: nome em Barlow caixa alta, pronúncia em IBM Plex Mono (+ botão de áudio curto), 1 frase em Newsreader, e "Ver ficha". Só a primeira ocorrência por capítulo recebe marcação (parcimônia). Fonte única: tabela `glossary` no Supabase (slug, nome, pronúncia, frase, nível de spoiler, áudio_url), para renomear uma vez e propagar como no Kanka.

**P5. Hover não serve no celular.** (Kanka: tooltip padrão fecha ao tirar o ponteiro, C via plugin)
Aplicação: tap abre, tap fora fecha, sheet com altura máxima de 40% da tela; no desktop, popover que permanece aberto até clique fora. Nunca navegar para outra página ao tocar no termo.

**P6. Glossário também ao fim, como Dune.** (I)
Aplicação: rota /biblia/glossario com todos os termos em ordem, filtrada pelo progresso do leitor.

### 2.3 Mapas

**P7. Mapa como navegação, painel lateral como ficha.** (Runeterra, S; LegendKeeper/World Anvil pins + mapas aninhados, S)
Aplicação: o Akwu não é plano. Proposta: corte vertical (seção) do Akwu, coerente com a regra "luz vem do teto": teto com as faixas Oru (dourado) e Temu (lilás-frio), Ariku redistribuindo para os lados, chão de Bomi Veh com eco fosforescente horizontal. Pins: lugares de cena (onde Amara se dissolveu, o círculo azul-frio, Jobi-Koro). Toque no pin = Folha da ficha + "aparece em: cap. III, conto de Obaru". Uma única ilustração SVG, sem WebGL.
"Rosa dos ventos" do DS v2 como controle de orientação/legenda do mapa.

**P8. Névoa de descoberta.** (LegendKeeper fog-of-war, S)
Aplicação: lugares ainda não visitados na leitura aparecem como contorno sem nome; acendem quando o leitor passa pelo capítulo correspondente. Metáfora física de Korú: o lugar só "existe" para quem já o lembra.

### 2.4 Linhas do tempo

**P9. Eras e linhas paralelas.** (World Anvil eras + timelines paralelas, S; Campfire várias linhas de enredo, S; LegendKeeper 3 vistas, S)
Aplicação: componente "Régua · ciclos" do DS v2 = linha do tempo horizontal por Eras (I a VI), com faixas paralelas por personagem (Amara, Oruku, Temiku, Kairo). No celular: vertical, uma era por tela, deslizar entre eras. Cada marco liga ao capítulo/conto onde acontece. Era VI e Kairo ficam seladas até o cap. XII.

### 2.5 Spoiler control

**P10. "Onde você está" como filtro global.** (Netflix Dark, C via Cannes/Eurobest; Critical Role "até e incluindo o episódio X", S)
Aplicação: o progresso é inferido automaticamente (último capítulo lido, salvo em localStorage + perfil Supabase se logado). Opção manual discreta "Estou no capítulo [__]". Esse valor filtra: glossário, fichas de personagem, linha do tempo, mapa, perguntas-ao-mundo. Um único controle, sem pedir nada ao leitor na primeira visita.

**P11. Aviso no ponto, não na página toda.** (Coppermind: aviso no topo da página ou só na seção afetada, C)
Aplicação: seções seladas aparecem como "Clipe" fechado com rótulo em Plex Mono "SELADO ATÉ O CAP. VIII". Tocar mostra opção de abrir mesmo assim (consentimento explícito), nunca abre sozinho.

**P12. Time Machine.** (Coppermind, C)
Aplicação: a ficha de personagem muda de versão conforme o progresso. Ficha de Temiku no cap. I ≠ ficha no cap. XII. Isso é coerente com a física de Korú (memória como matéria): a ficha "lembra" só até onde o leitor lembrou. Implementação: campos com `revela_em` (número de capítulo) no Supabase.

### 2.6 Fichas de personagem

**P13. Infobox curta e uniforme.** (Tolkien Gateway: nomes, povo, família, pronúncia com áudio, linha do tempo; debate interno sobre inconsistência entre povos, C)
Aplicação: Folha da ficha padronizada para Azuri, Onkweri e casos-limite (Temiku, Kairo):
- NOME (Barlow 700 caixa alta) + pronúncia (Plex Mono + áudio)
- POVO · forma (sempre quadrúpede com chifres para Azuri/Onkweri; jamais mãos/palmas)
- MARCAS: Isilo-Ori na testa e bordas dos olhos (quando houver)
- LUZ / frequência (ex.: Temiku, azul-frio; Oruku, só rastro)
- ESTADO no ciclo (ex.: Oruku, passagem presa)
- APARECE EM: links para capítulos/contos
- "Ficha de áudio" (componente do DS): leitura do conto do personagem
Máximo 6 linhas visíveis; o resto em "Arquivo" expansível.
Regra própria de Korú: Oruku não tem imagem na ficha. Só a cor azul-fria e a frequência (onda em SVG). A ausência visual é o retrato.

**P14. Teia de relações em vez de árvore genealógica.** (Campfire Relationships, S; Dark family tree, C)
Aplicação: Temiku tem "origem de evento, não de lugar". Em vez de árvore, uma teia pequena: Amara (dissolução) + Oruku (Luz Limiar) → evento no Bomi Veh → Temiku + círculo azul-frio. Selada até a revelação. No celular, lista com conectores, não grafo arrastável.

### 2.7 Ligação lore ↔ narrativa

**P15. Lore preso à cena.** (Pottermore Moments: cenas escolhidas por importância narrativa e potencial visual; escritos extras destravados no percurso, S)
Aplicação: ao fim de cada capítulo do livro, um único "Momento" (ilustração + 1 fragmento de bíblia relacionado + "Próximo"). Nunca no meio do texto. Os contos de personagem destravam como "Momento" no capítulo em que o personagem ganha peso (ex.: conto de Amara após o capítulo da dissolução).

**P16. "Aparece em" e "Explica" bidirecional.** (World Anvil links/backlinks, I; LegendKeeper pins → verbetes, S)
Aplicação: cada ficha lista onde aparece; cada capítulo lista, no rodapé, os 3 termos que estreiam nele. Mantido pelo script que já lê os MDX (gera índice de menções no build).

**P17. Componente "Próximo" como único CTA.** (Switch-Lit, cards com destaque; lei da parcimônia)
Aplicação: fim de qualquer página = um único "Próximo" (capítulo seguinte ou conto destravado), mais um link secundário discreto. Sem grades de "veja também".

### 2.8 Imersão sonora e visual

**P18. Som que cresce com a leitura.** (The Boat, SBS: soundscape em Web Audio atrelado ao progresso de rolagem, C/S; My Little Storybook: voz narradora + design de som, S)
Aplicação: duas camadas, ambas opcionais e desligadas por padrão até o primeiro toque:
1. "Ficha de áudio": leitura integral do capítulo/conto (voz da autora ou narração), player fixo no rodapé, com velocidade e retomada.
2. Ambiente: drone baixo do Akwu; intensidade ligada à posição de leitura (Web Audio, GainNode). Cenas de Bomi Veh vivo = timbre lilás (frequências médias); solidificado = abafado; azul-frio (Amara) = tom puro e alto, uma única vez no livro.
Regras: respeitar `prefers-reduced-motion`, nunca autoplay, botão único "Ouvir Korú".

**P19. Luz como transição.** (The Boat: texto que balança com a tempestade, S) adaptado à física de Korú
Aplicação: a cor de fundo varia sutilmente por capítulo conforme a luz do teto da cena (Oru dourado / Temu lilás-frio), em gradiente de cima para baixo. Nunca brilho vindo de baixo. Transição lenta (600-900ms) e desligável.

**P20. Imersão mínima, não WebGL.** (Lusion/WebGL vs. Mosby CSS-only, S/C)
Aplicação: textura de papel, bordas rasgadas e abas em CSS/SVG, como Mosby. Reserva WebGL apenas para um eventual "Momento" especial (ex.: o círculo azul-frio), carregado sob demanda.

**P21. Mundos marcados por ícone.** (Dark: três logos para três mundos, C)
Aplicação: marcar cada página com um selo pequeno de contexto: BÍBLIA (técnico), LIVRO, CONTO. Ajuda a manter os dois tons separados (regra do projeto) e orienta o leitor sem texto extra.

### 2.9 Compartilhamento social

**P22. Compartilhar um fragmento, não a página.** (Hollow Knight/Elden Ring: comunidade circula citações de itens, S; Pottermore Moments, S)
Aplicação: selecionar um trecho (ou tocar em "Guardar fragmento") gera imagem 1080x1350 e 1080x1920 no formato "Nota rasgada": trecho em Newsreader 400, nome do capítulo em Barlow 700 caixa alta, rodapé em Plex Mono com URL curta. Implementação: rota `/api/og/fragmento?id=` com `next/og`. O link aponta para o trecho com âncora e respeita o filtro de spoiler: quem chega por um fragmento do cap. VIII vê aviso "este fragmento é do cap. VIII" antes de ler.

**P23. Fichas como cartões compartilháveis.** (Runeterra: ficha de facção + galeria, S)
Aplicação: OG image automática para cada personagem (Folha da ficha) e para cada termo do glossário. Termos selados nunca geram OG com revelação.

**P24. Tag de progresso na URL.** (Critical Role "[Spoilers C#E##]", S)
Aplicação: links compartilhados podem carregar `?ate=4` para quem envia mostrar o mundo "até o capítulo 4" ao amigo.

### 2.10 Medição (para o admin de manutenção)

Derivado das práticas acima, eventos que valem medir:
- `capitulo_concluido` (rolagem ≥ 90% + tempo mínimo), `progresso_max` por leitor
- `glossario_aberto` (qual termo) → indica termos que confundem
- `selado_aberto_antes` (quantos furam o spoiler) → calibra a camada 3
- `audio_play`, `audio_concluido`, `ambiente_ligado`
- `fragmento_compartilhado` (qual trecho, qual rede)
- `pin_mapa_aberto`

---

## 3. Recomendações priorizadas

| Prioridade | Ação | Esforço | Fonte principal |
|---|---|---|---|
| 1 | Progresso de leitura como filtro global de spoiler (automático + manual) | médio | Netflix Dark, Coppermind |
| 2 | Glossário inline com Nota rasgada em bottom sheet, fonte única no Supabase | médio | Kanka, World Anvil |
| 3 | Folha da ficha padronizada + versão por capítulo ("Time Machine") | médio | Tolkien Gateway, Coppermind |
| 4 | Navegação por Abas/pastas em CSS puro (identidade Arquivo) | médio | Mosby's Files |
| 5 | Ficha de áudio (leitura) em capítulos e contos; ambiente opcional depois | médio→alto | The Boat, Storybook |
| 6 | Um "Momento" + "Próximo" no fim de cada capítulo; contos destravam por progresso | baixo | Pottermore |
| 7 | Fragmento compartilhável (OG 4:5 e 9:16) com aviso de spoiler | baixo | comunidades Souls/HK |
| 8 | Régua · ciclos (Eras I-VI, faixas por personagem) | médio | World Anvil, Campfire |
| 9 | Corte vertical do Akwu com pins e névoa de descoberta | alto | Runeterra, LegendKeeper |

Não fazer: wiki aberta e editável; grafo arrastável no celular; autoplay de som; WebGL em todas as páginas; itálico em qualquer componente; ilustração de Oruku; luz vinda de baixo em qualquer visual.

---

## 4. Lacunas desta pesquisa

- Switch-Lit Library: a página pública não descreve áudio nem recursos imersivos; há capturas locais em `koru-site/ux/switch-lit-shots/` para checar.
- Sites de lore de Dune e Elden Ring: não verificados diretamente; práticas citadas por padrão conhecido (I).
- Stray Gods: não foi encontrado site oficial com lore, só loja e reviews.
- World Anvil tooltips e Kanka (comportamento atual do tooltip padrão): confirmados só por fonte secundária/plugin.
- Prêmio do Mosby's Files: listagem Awwwards filtrada mostra SOTD + Developer Award; vale conferir na página do site.

## Fontes

- Coppermind, Help:Spoilers: https://coppermind.net/wiki/Help:Spoilers
- World Anvil: https://www.worldanvil.com/ ; review 2017: https://www.worldbuildingmagazine.com/2017/12/world-anvil/ ; https://fantasy.kismetrose.com/ReviewWorldAnvil.html
- LegendKeeper: https://www.legendkeeper.com/legendkeeper-101-the-basics-beyond/ ; https://www.legendkeeper.com/changelog/legendkeeper-0-10-0-0-boards/ ; https://legendkeeper.com/how-to-use-legendkeepers-timeline-feature
- Campfire: https://selfpublishing.com/campfire-writing-review/ ; https://www.campfirewriting.com/apps
- Kanka: https://docs.kanka.io/en/latest/overview.html ; https://plugins.kanka.io/plugins/b4a7e94a-f826-4cb7-9544-2defbeb91a28
- Tolkien Gateway: https://tolkiengateway.net/wiki/Template:Infobox_character ; https://tolkiengateway.net/wiki/Forums:Infoboxes_(again)
- Pottermore Moments: https://www.mugglenet.com/?p=75085 ; https://www.hp-lexicon.org/source/other-canon/pm/
- Runeterra map: https://www.tweaktown.com/news/62613/riot-release-league-legends-interactive-lore-world-map/index.html ; https://www.surrenderat20.net/2018/07/runeterra-map-on-universe.html
- Critical Role: https://lr.vern.cc/r/criticalrole/wiki/spoilers ; https://criticalrole.fandom.com/wiki/Critical_Recap
- Souls/Hollow Knight lore: https://www.gfinityesports.com/article/im-tired-of-chasing-lore-through-item-descriptions-and-flavor-text ; https://dungeonthoughts.substack.com/p/lore-like-soul-like-games
- Stray Gods: https://ec.nintendo.com/apps/01000FA01AB30000/US
- Netflix Dark: https://www.commarts.com/webpicks/dark ; https://lovethework.com/work-awards/entries/dark-interactive-netflix-guide-577168 ; https://www.creativereview.co.uk/netflix-dark-website/
- Mosby's Files: https://tubikstudio.com/works/mosbyfiles ; https://www.awwwards.com/websites/%23A40E0F/
- The Boat: https://www.sbs.com.au/movies/article/2015/04/27/sound-and-vision-boat ; https://www.commarts.com/project/23899/the-boat
- My Little Storybook: https://www.awwwards.com/inspiration/my-little-storybook-experimental-and-immersive-children-storybook
- Switch-Lit: https://switch-lit.com/library/
