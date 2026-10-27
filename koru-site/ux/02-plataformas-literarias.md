# 02 · Benchmark: plataformas de leitura literária e serial

Data: 2026-10-27 · Escopo: leitor do Korú (livro, contos, bíblia, personagens), admin de medição, áudio.
Método: pesquisa web (WebSearch/WebFetch) + conhecimento de produto. Cada prática traz a fonte e o grau de confiança: **[oficial]** documentação da empresa; **[2ª]** imprensa/terceiros; **[anedótico]** relatos de autores ou fóruns.

---

## 0. Resumo executivo

1. **Retomada é a funcionalidade nº 1.** Todas as plataformas que retêm leitores (Kindle, Apple Books, Wattpad, Webtoon, Readmoo) salvam a posição automaticamente e devolvem o leitor ao ponto exato com 1 toque. No Korú: botão único "Continuar" na home, sem login, com posição no parágrafo.
2. **O fim de um capítulo é a tela mais valiosa do produto.** Webtoon e Wattpad emendam o próximo episódio no fim da rolagem; Snow Fall oferece pausa ou avanço em cada seção. No Korú: componente "Próximo" do Figma no fim de cada texto, com tempo estimado e 1 toque para seguir.
3. **Configuração tipográfica: poucas, escondidas, lembradas.** Apple Books e Kindle concentram tudo num painel (tamanho, tema, espaçamento) a 1 toque. No Korú: 3 controles (tamanho, tema, largura), não 12.
4. **Áudio sincronizado é diferencial raro e caro; "ler ou ouvir sem perder o lugar" é o mínimo.** Whispersync, Audible Read & Listen (palavra por palavra, 2026) e o Flow Reader da Realm mostram o padrão. No Korú: Ficha de áudio por texto, sincronização por parágrafo (não por palavra) usando timestamps simples.
5. **Métrica que importa para autora: conclusão e queda por capítulo, não pageviews.** Medium paga pela razão leituras/visualizações; Wattpad mostra leitores únicos por capítulo para achar onde o leitor abandona; Ghost liga cada texto a inscrições geradas. No Korú: funil por texto (abriu → 25/50/75 → terminou → seguiu para o próximo) + tempo engajado, sem cookies de terceiros.
6. **Ruído a evitar:** paywalls com contagem regressiva (Webtoon Fast Pass, criticado como UX manipulativa), tokens/votos semanais (Kindle Vella, encerrado em fev/2025), metas gamificadas com notificações agressivas, comentários inline que interrompem a leitura.

---

## 1. Fichas por plataforma

### 1.1 Kindle / Kindle Vella (Amazon)
- **Retomada entre dispositivos (Whispersync):** posição sincronizada na nuvem, abre onde parou. [oficial, ACX/Audible]
- **"Tempo restante no capítulo / no livro":** calculado pela velocidade observada do próprio leitor (palavras por página x tempo de virada), com período de calibração "aprendendo velocidade de leitura"; tempo ocioso distorce a estimativa. Estimativa genérica de livro usa ~250 palavras/min. [2ª: Good e-Reader, TekRevue, Goodreads]
- **Vella (serial):** episódios curtos, primeiros grátis, "Faves" semanais pagos, painel com episódios lidos e curtidas, bônus por engajamento. **Encerrado:** anunciado out/2024, fim em fev/2025 ("não pegou como esperávamos"). [2ª: Gigazine, PhoneArena, ALLi]
  - Lição: a mecânica de tokens/votos não segurou leitores; o formato episódico e o painel de "episódios lidos" sim são úteis.
- **Aplicação Korú:** tempo restante em minutos (estimativa fixa ~200 palavras/min em PT-BR, sem calibração, para manter simples) no topo e no "Próximo". Zero moeda, zero votos.

### 1.2 Apple Books
- **Painel único "Temas e Ajustes"** a 1 toque: A-/A+, temas (Silencioso, Negrito, Papel, etc.), rolagem vertical como padrão desde iOS 16; espaçamento de linha, letra, palavra e margens num submenu "Personalizar". [oficial: support.apple.com; 2ª: TidBITS]
- **Metas de leitura:** minutos por dia (padrão 5) + livros por ano, com notificação opcional. [2ª: iMore, iPhoneLife]
- **Aplicação Korú:** painel único com 3 controles visíveis (tamanho, tema base/escuro/papel, largura de coluna); avançados (espaçamento) só se a autora quiser depois. Rolagem vertical contínua (não paginação) é o padrão moderno e o melhor no mobile. Metas: não aplicar (ruído para um site autoral).

### 1.3 Wattpad
- **Painel do escritor:** leitores únicos, votos, comentários e leituras por capítulo; usado explicitamente para localizar onde leitores abandonam. Dados demográficos (idade, gênero, local). [2ª: Good e-Reader]
- **Definições:** "Engaged Reader" = passou mais de 5 minutos numa história nos últimos 365 dias; "Total Reads" não únicos; "Unique Reads" por dia/30 dias. [2ª: TechCrunch 2022]
- **Queda típica:** cap. 1 com 450 leituras, cap. 2 com 69 (relato de autora). [anedótico]
- **Comentários inline por parágrafo** (desde 2014), contagem na margem, abrem em painel lateral; críticas: pausam a leitura e se perdem ao editar o texto. [2ª: TechCrunch 2014; blogs]
- **Aplicação Korú:** copiar o conceito "leitor engajado" (ex.: ≥ 60% do texto + ≥ 2 min) e o gráfico de queda por capítulo. Não copiar comentários inline: se houver interação, uma única "nota" ao final (componente Nota rasgada), opcional.

### 1.4 Webtoon
- **Rolagem infinita para o próximo episódio:** ao chegar ao fim, a interface empurra o leitor ao episódio seguinte; no Fast Pass vira pop-up com contagem regressiva ("grátis em 4 h"). Analisado como UX manipulativa. Daily Pass extinto em mai/2025. [2ª: uxdesign.cc, Anime News Network]
- **Aplicação Korú:** pegar o bom (o próximo texto já está ali, sem voltar ao índice) e rejeitar o ruim (urgência artificial, pop-up). O "Próximo" aparece como bloco calmo no fim, não como modal.

### 1.5 Medium
- **Views x Reads:** view = clicou na página; read = leu de fato. "Member read ratio" = leituras ÷ visualizações, usado para ajustar pagamento e punir clickbait. [oficial: help.medium.com, página "Story's detailed stats"]
- **Benchmarks:** muito divergentes (20–40% "bom" até 70–80% "ótimo"). Não há meta oficial. [anedótico]
- **Barra de progresso fina e tempo de leitura ("X min read") no topo**, padrão que Medium popularizou.
- **Aplicação Korú:** a razão de leitura é a métrica-mãe do admin: "de cada 10 que abriram, quantos leram". Mostrar "X min" no card e no topo do texto.

### 1.6 Substack
- **Por post:** visualizações, aberturas de e-mail, curtidas, comentários, restacks, compartilhamentos, novos inscritos, fontes de tráfego e de inscritos. Engajamento inclui "ler até o fim". [oficial: on.substack.com; 2ª]
- **App com retomada e áudio (voz do autor ou TTS)** em posts. [conhecimento de produto]
- **Aplicação Korú:** "origem" de cada leitor (Instagram, link direto, busca) por texto, ligada aos templates de redes sociais via UTM. Captura de e-mail no fim de um texto lido (não na entrada).

### 1.7 Ghost
- **Post analytics:** visitantes únicos, views, países, fontes, leitores em tempo real, filtros por público (visitante, membro free, pago), feedback "Mais disso / Menos disso", membros conquistados por post com origem, exportação CSV. [oficial: ghost.org/help/post-analytics]
- **Aplicação Korú:** o feedback binário "Mais disso / Menos disso" é o modelo ideal de interação de leitor: 1 toque, sem texto, alimenta a autora. Exportação CSV no admin.

### 1.8 Serial Box / Realm
- **Ler ou ouvir o mesmo episódio pelo mesmo preço, alternando sem perder o lugar.** Formato de temporadas com episódios semanais estilo TV. [2ª: Today, Publishers Weekly]
- **Flow Reader:** trechos curtos de texto aparecem um a um na tela, avançando com o áudio. Status atual da empresa incerto (fontes até 2021). [2ª: Audio Drama Reviews]
- **Aplicação Korú:** o Flow Reader é a referência mais próxima para uma "experiência imersiva" com áudio: modo em que o parágrafo atual é destacado e os outros esmaecem, sincronizado com a narração.

### 1.9 Audible / Kindle Immersion Reading / Spotify
- **Immersion Reading:** texto destacado enquanto o narrador lê ("karaokê de livros"); **Audible Read & Listen** (fev/2026, EUA): destaque palavra por palavra no próprio app, alternância Ouvir ↔ Ler & Ouvir sem perder posição. [oficial: audible.com/ep/read-listen; 2ª: Android Authority, Publishers Weekly]
- **Spotify Recaps (beta):** resumo por IA só até o ponto onde o ouvinte parou; editoras podem desativar. [oficial: authors.spotify.com]
- **Padrão técnico aberto:** EPUB 3 Media Overlays (SMIL): cada `par` liga um `id` de texto a `clipBegin/clipEnd` no áudio. [oficial: W3C, Apple Books Asset Guide]
- **Aplicação Korú:** reproduzir a lógica do SMIL em JSON simples: `[{ "p": "p-12", "ini": 83.4, "fim": 97.1 }]` por texto, gerado uma vez (alinhamento forçado com Whisper/aeneas a partir do áudio gravado). Granularidade de parágrafo é suficiente e muito mais barata que palavra. "Recap" do tipo "o que aconteceu até aqui" é uma ideia para o livro (resumo escrito pela autora, não IA), mostrado só a quem retoma após muitos dias.

### 1.10 Royal Road
- Sem documentação oficial de analytics encontrada. Relatos: queda forte entre cap. 2 e 3; razão views/seguidores varia com cadência de publicação; algoritmo parece favorecer publicação frequente. [anedótico: Litopia, Substack de autor]
- **Aplicação Korú:** os 3 primeiros capítulos/contos decidem a retenção. Priorizar áudio, imagem e acabamento neles.

### 1.11 Readwise Reader
- TTS em qualquer documento, destaques como funcionalidade de primeira classe, sincronização entre dispositivos. [oficial: App Store; 2ª: U. Michigan]
- **Aplicação Korú:** destaque/marcação pelo leitor é ruído para ficção autoral nesta fase; o que vale copiar é a narração disponível em todo texto com o mesmo controle.

### 1.12 Readmoo (Taiwan)
- Meta diária de tempo, modo escuro, alternância vertical/horizontal com 1 clique, 5 fontes, altura de linha, sincronização de progresso, leitura offline. Dados próprios: ~40% e-reader, 30% celular, 20% tablet, 10% computador. [2ª: listagens de app, Inside.com.tw]
- **Aplicação Korú:** leitura offline (PWA com cache dos textos já abertos) é um diferencial barato para mobile.

### 1.13 Longform interativo (NYT Snow Fall, The Pudding)
- **Snow Fall (2012):** narrativa linear em seções, mídia que se revela ao rolar, vídeo de fundo, pontos onde o leitor escolhe pausar ou seguir; Pulitzer e Peabody. **The Pudding:** seções fixas (sticky) com visual que avança com a rolagem. [2ª: CSU review, Nightingale]
- **Boas práticas:** revelações por rolagem, seções fixas, animação ligada ao progresso, **fallback para `prefers-reduced-motion`** e layout empilhado simples no mobile. [2ª]
- **Aplicação Korú:** imersão por camadas leves: cor de fundo/luz que muda por cena (Oru dourado, Temu lilás-frio, azul-frio de Temiku) ligada a marcadores no texto; nunca bloquear a leitura com animação. Respeitar movimento reduzido.

### 1.14 Penguin "immersive"
- **Living Stories (PRH Canadá, 2024):** web app no celular com sons e luzes inteligentes disparados por pistas enquanto o adulto lê o livro físico. Bookful AR (Beatrix Potter) com modos "ler" e "brincar". [2ª: BusinessWire, Clio]
- **Aplicação Korú:** a separação explícita entre "modo ler" e "modo explorar" é a lição: o texto nunca compete com o extra. Paisagem sonora ambiente opcional (desligada por padrão) disparada por marcadores de cena.

### 1.15 Arc (navegador) e modos leitor em geral
- Sem documentação oficial de "reader mode" do Arc encontrada. Modos leitor (Firefox, extensões) convergem em: fonte otimizada, largura máxima de texto, temas claro/escuro/sépia, altura de linha. [2ª]
- **Aplicação Korú:** o leitor do Korú deve já ser "modo leitor" por padrão: nada além do texto quando se está lendo.

---

## 2. Essencial vs. ruído

| Essencial (fazer) | Útil depois | Ruído (não fazer) |
|---|---|---|
| Retomada automática no parágrafo | Recap "até aqui" escrito pela autora | Moedas, tokens, votos semanais (Vella) |
| "Próximo" no fim de cada texto | Leitura offline (PWA) | Contagem regressiva / pop-up de desbloqueio (Webtoon) |
| Tempo estimado (card + topo) | Paisagem sonora ambiente | Metas diárias gamificadas e streaks |
| Barra de progresso fina | Feedback "Mais disso" | Comentários inline por parágrafo |
| Painel tipográfico de 3 controles | Destaque sincronizado por parágrafo | Destaques/anotações do leitor |
| Áudio com posição compartilhada com o texto | Exportação CSV | Login obrigatório para ler |
| Funil de leitura por texto no admin | | Ranking público de leituras |

---

## 3. Fluxo ideal aplicado ao Korú (contagem de cliques)

```
DESCOBERTA  → card com título (Barlow 700 caixa alta), 1 linha de gancho (Newsreader), "12 min · ouvir"
     1 toque
LER         → texto direto, sem índice intermediário; barra de progresso de 2px no topo;
              Aba fixa mínima: [Aa] [▶ ouvir] [≡ índice]; ela some ao rolar para baixo, volta ao rolar para cima
CONTINUAR   → home mostra "Continuar: Capítulo III · 8 min restantes" como primeiro elemento
     1 toque (volta ao parágrafo exato)
TERMINAR    → fim do texto: Régua · ciclos (onde você está no livro), Nota rasgada opcional ("Mais disso")
PRÓXIMO     → componente "Próximo": título + tempo + [Ler] [Ouvir]
     1 toque
```

Meta: **da home ao texto em 1 toque; de um texto ao seguinte em 1 toque; retomar em 1 toque.** Hoje (rota livro/[capitulo], contos/[personagem]) presumivelmente exige passar pelo índice.

Ordem sugerida do "Próximo": no livro, capítulo seguinte; nos contos, a ordem canônica (amara → oruku → beku → obaru → kemdi → temi → orike), com o último apontando para o livro; nos personagens, o conto do personagem.

---

## 4. Retomada de leitura (especificação)

- **Gravar:** `{ slug, paragrafoId, pct, audioT, atualizadoEm }` em `localStorage` a cada ~5 s de rolagem parada (IntersectionObserver no primeiro parágrafo visível). Funciona sem login. Se logado, espelhar em `reading_progress` no Supabase para trocar de aparelho (Whispersync).
- **Restaurar:** ao abrir um texto com progresso entre 3% e 95%, rolar direto ao parágrafo e mostrar aviso discreto de 3 s "Você parou aqui" (sem modal, sem pergunta). Acima de 95%: abrir no topo e marcar como lido.
- **Home:** 1 item "Continuar" (o mais recente). Não listar todos.
- **Recap:** se `atualizadoEm` > 14 dias e for o livro, oferecer 1 linha "Relembrar o capítulo anterior" (texto da autora).

## 5. Configurações tipográficas (especificação)

- Abrir com 1 toque em `Aa`. Três controles: **Tamanho** (5 passos, 17–23px no mobile), **Tema** (Base · Papel · Noite, derivados das variáveis base/pasta), **Largura** (estreita 34em · normal 38em · larga 44em, só desktop).
- Padrões já bons: Newsreader 400, 18–19px mobile, line-height 1.6–1.7, 60–70 caracteres por linha. Sem itálico (regra da identidade): ênfase via peso ou IBM Plex Mono.
- Persistir em `localStorage`. Respeitar `prefers-color-scheme` no primeiro acesso.

## 6. Modo foco

- Padrão = foco: ao rolar para baixo a Aba e o cabeçalho somem; reaparecem ao rolar para cima ou tocar o centro (padrão Apple Books / Medium).
- Modo "imersão" opcional (ativado no ▶): parágrafo atual em opacidade 100%, demais em ~45%, rolagem automática acompanhando o áudio (Flow Reader / Immersion Reading). Desliga com qualquer rolagem manual, religa com 1 toque "voltar à voz".
- Luz ambiente por cena (Oru/Temu/azul-frio) como transição lenta da cor de fundo; desativada com `prefers-reduced-motion`.

## 7. Progresso

- Barra de 2px no topo (dentro do texto).
- "X min restantes" ao lado do controle de áudio (palavras restantes ÷ 200).
- No índice e na Régua · ciclos: estado por texto (não lido · em andamento · lido), sem porcentagens numéricas.
- Nos cards: selo "lido" discreto (Clipe) para quem já terminou.

## 8. Áudio e narração sincronizada

| Nível | O que é | Custo | Referência |
|---|---|---|---|
| 1 | Ficha de áudio por texto: play/pausa, ±15 s, velocidade 0,8–1,5x, Media Session API (controle na tela de bloqueio) | baixo | Substack, Readwise |
| 2 | Posição compartilhada texto ↔ áudio ("ouvir daqui" a partir do parágrafo visível; ao pausar, o texto rola até onde a voz estava) | médio | Whispersync, Realm |
| 3 | Destaque do parágrafo atual + rolagem acompanhando | médio | Immersion Reading, Flow Reader |
| 4 | Destaque palavra por palavra | alto | Audible Read & Listen 2026 |

Recomendação: **níveis 1–3**. Formato de sincronização: JSON por texto (`paragrafoId → início/fim em segundos`), inspirado no SMIL do EPUB 3, gerado por alinhamento forçado do áudio da autora. Áudio em Supabase Storage (mp3/AAC ~64–96 kbps mono, com `preload="none"`). O áudio continua tocando entre páginas se o player ficar no layout do (viewer) e a navegação for client-side.

Sobre a voz: as plataformas com mais vínculo usam a voz do autor/narrador humano. TTS sintético serve para a bíblia (documental), não para contos.

## 9. Métricas para a autora (admin "Leitura")

Inspiradas em Medium, Wattpad, Ghost, Substack, Chartbeat:

| Métrica | Definição proposta | Fonte de inspiração |
|---|---|---|
| Visitantes únicos | id anônimo por navegador (sem cookie de terceiros) | Ghost, Substack |
| Aberturas por texto | carregou o texto | Medium "views" |
| **Leituras** | chegou a ≥ 75% do texto com ≥ 40% do tempo estimado | Medium "reads" |
| **Razão de leitura** | leituras ÷ aberturas | Medium read ratio |
| Tempo engajado | soma de janelas de 5 s com evento (scroll, toque, tecla) e aba visível | Chartbeat engaged time |
| Queda por capítulo | leitores únicos que leram cap N ÷ cap 1 | Wattpad, Royal Road |
| Profundidade | marcos 25/50/75/100% | padrão de mercado |
| Seguiu para o próximo | clicou em "Próximo" ÷ leituras | Webtoon (sem manipulação) |
| Ouviu | tocou áudio; % ouvido; leu+ouviu | Audible |
| Origem | referer + UTM dos templates de redes sociais | Substack, Ghost |
| Retornou | leitor com sessões em dias diferentes | Wattpad "engaged reader" |
| Feedback | "Mais disso" por texto | Ghost |

Tela do admin: 1 número no topo (leitores que terminaram algo nos últimos 7 dias), 1 gráfico de funil por texto, 1 curva de queda do livro, 1 tabela de origens. Tudo o mais em detalhe recolhido.

Implementação: tabela `reading_events (anon_id, user_id?, slug, tipo, valor, ref, ts)` no Supabase via rota `/api/ev` com `navigator.sendBeacon`; agregação por view SQL. Sem cookies de rastreamento, anon_id em `localStorage` (LGPD: avisar na política; sem dados pessoais).

## 10. Prioridade de implementação (impacto ÷ esforço)

1. Retomada no parágrafo + "Continuar" na home.
2. Componente "Próximo" no fim de todo texto + ordem canônica.
3. Tempo estimado + barra de progresso.
4. Eventos de leitura + painel funil/queda no admin.
5. Painel `Aa` (3 controles) + Aba que some ao rolar.
6. Ficha de áudio nível 1–2 (player persistente no layout).
7. Sincronização por parágrafo (nível 3) + modo imersão.
8. Luz por cena, PWA offline, recap, "Mais disso".

---

## Fontes

- Kindle Vella encerramento: https://gigazine.net/gsc_news/en/20241030-kindle-vella · https://www.phonearena.com/news/amazon-kindle-vella-to-be-discontinued-in-february-2025_id164240 · https://selfpublishingadvice.org/kindle-vella/
- Kindle Vella mecânicas: https://kindlepreneur.com/kindle-vella/ · https://kdp.amazon.com/en_US/help/topic/G5TFR9WSHB46ZKFN
- Kindle tempo restante: https://www.tekrevue.com/tip/reset-remaining-chapter-book-time-kindle/ · https://www.goodreads.com/author_blog_posts/19325480-kindle-s-down-to-earth-estimates-of-reading-speed
- Whispersync / Read & Listen: https://www.audible.com/ep/read-listen · https://help.acx.com/s/article/whispersync-acx-audiobooks · https://www.androidauthority.com/immersive-reading-feature-audible-3642190 · https://www.publishersweekly.com/pw/by-topic/digital/content-and-e-books/article/99715-audible-now-lets-you-read-along-with-your-kindle-books.html
- Spotify Recaps: https://authors.spotify.com/blog/recaps · https://support.spotify.com/us/authors/article/recaps/
- EPUB Media Overlays: https://www.w3.org/TR/2022/CRD-epub-33-20220715/ · https://help.apple.com/itc/booksassetguide/en.lproj/itcf373ff8f8.html · https://wiki.mobileread.com/wiki/SMIL
- Apple Books: https://support.apple.com/en-asia/guide/iphone/iphc1af7c57/ios · https://tidbits.com/2022/10/03/apples-books-ios-16/ · https://www.imore.com/how-set-reading-goals-apple-books
- Wattpad: https://goodereader.com/blog/?p=88295 · https://techcrunch.com/2022/06/30/wattpad-introduces-a-creator-program-that-can-pay-writers-up-to-25000/ · https://techcrunch.com/2014/02/18/wattpad-offline-access-inline-commenting/amp/ · https://paulinemross.co.uk/index.php/2014/08/wattpad-final-thoughts/
- Webtoon: https://uxdesign.cc/manipulative-ux-in-webcomics-4b9c58bdb0d4 · https://kcomicsbeat.com/2025/05/29/no-youre-not-losing-it-webtoon-got-rid-of-daily-pass/
- Medium: https://help.medium.com/hc/en-us/articles/34831991136151 · https://coschedule.com/blog/medium-blog/
- Substack: https://on.substack.com/p/post-stats-substack-app · https://simonkjones.substack.com/p/understanding-substacks-analytics
- Ghost: https://ghost.org/help/post-analytics
- Chartbeat engaged time: https://blog.chartbeat.com/?p=1213 · https://ppc.land/engagement-minutes/
- Serial Box / Realm: https://www.today.com/today/amp/tdna45876 · https://audiodramareviews.com/news/realm-a-serial-box-rebrand-breaks-into-the-podcast-marketplace/
- Royal Road: https://colony.litopia.com/threads/royal-road-experiment-the-stats.15642/latest · https://jonauerbach.substack.com/p/demon-sword-publishing-plan-part-2
- Readwise Reader: https://apps.apple.com/us/app/-/id1476885528 · https://michigan.it.umich.edu/news/2023/04/03/tech-tip-readwise-reader
- Readmoo: https://mwm.ai/apps/readmoo/942389748 · https://www.inside.com.tw/article/10636-readmoo
- Snow Fall / scrollytelling: https://thinkspace.csu.edu.au/readreflectreimagine/?p=69 · https://nightingaledvs.com/the-past-present-and-future-of-scrollytelling/ · https://theplusaddons.com/blog/scrollytelling/
- Penguin: https://www.businesswire.com/news/home/20240409901945/en/ · https://www.publishersweekly.com/pw/by-topic/childrens/childrens-industry-news/article/78523-prh-co-launches-ar-children-s-book-app.html

Lacunas: sem documentação oficial encontrada para analytics do Royal Road, modo leitor do Arc e posição de retomada do Readwise Reader; benchmarks de razão de leitura do Medium são anedóticos; status atual da Realm não confirmado.
