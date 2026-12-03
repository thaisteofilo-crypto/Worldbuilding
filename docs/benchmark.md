# Benchmark de produto: plataformas de leitura, áudio e universos ficcionais

Data: 2026-10-30 · Agente A (benchmarking e pesquisa de produto) · Base: site em produção local `koru-site/koru-viewer` (branch `stage`).

---

## 1. Escopo e método

### 1.1 Escopo

| Item | Definição |
|---|---|
| Objeto | Evolução do site existente do Korú (Next.js). Não é um projeto novo. |
| Categorias pesquisadas | Leitura digital, audiolivros, sites literários independentes, bibliotecas digitais, enciclopédias de universos ficcionais, storytelling interativo, produtos editoriais, leitura longa |
| Perguntas | 10 perguntas de comportamento do leitor (seção 3) |
| Fora do escopo | Monetização, publicidade, comunidade/comentários, ferramentas de escrita |

### 1.2 Pesquisas anteriores (não repetidas aqui)

Este documento atualiza e aprofunda, sem refazer:

| Arquivo | Cobertura já existente |
|---|---|
| `koru-site/ux/02-plataformas-literarias.md` | Kindle/Vella, Apple Books, Wattpad, Webtoon, Medium, Substack, Ghost, Realm, Audible Read & Listen, Royal Road (analytics), Readwise, Readmoo, Snow Fall, Penguin |
| `koru-site/ux/03-worldbuilding.md` | World Anvil, LegendKeeper, Campfire, Kanka, Coppermind, Tolkien Gateway, Pottermore, Runeterra, Netflix Dark, Mosby's Files, The Boat |
| `koru-site/ux/04-audio-analytics-cms.md` | Arquitetura de player, Media Session, iOS, sincronização, eventos de leitura, painel da autora |

Novidades desta rodada: Kindle X-Ray (lado autor), Kindle Story So Far / Ask this Book / Recaps (2025–2026), Page Flip, rolagem contínua no app Kindle, Spotify Page Match (2026), Storytel (busca dentro do audiolivro), Libby (Recent places, timeline), Obsidian Publish, The Wandering Inn (site de autor independente), página "Where do I start?" de Sanderson, migração de wikis para fora do Fandom, diretrizes DAISY/W3C de imagem em publicações.

### 1.3 Estado atual do Korú (lido no código, para não recomendar o que já existe)

| Recurso | Arquivo | Situação |
|---|---|---|
| Continuar leitura na home | `components/home/continuar.tsx`, `progresso.ts` | Existe |
| Retomada no texto | `components/leitura/retomada.tsx` | Existe |
| Linha de progresso | `components/leitura/progresso-linha.tsx` | Existe |
| Fim de texto + Próximo | `fim-de-texto.tsx`, `proximo-link.tsx` | Existe |
| Ajuste tipográfico | `ajuste-texto.tsx` | Existe |
| Sumário em sheet | `sumario-sheet.tsx` | Existe |
| Glossário inline em sheet | `components/lore/glossario-termo.tsx`, `glossario-sheet.tsx` | Existe |
| "Neste conto" (personagens citados) | `components/lore/neste-conto.tsx` | Existe; no mobile são 2 toques |
| "Voltar ao texto" a partir da ficha | `components/lore/voltar-ao-texto.tsx` | Existe |
| Busca | `components/busca/*` | Existe |
| Player e "Áudio em breve" | `components/audio/*`, `home/audio-em-breve.tsx` | Existe; sem narração real (decisão travada) |
| Filtro de spoiler por progresso | nenhum resultado para `revela`, `spoiler`, `selad` em `components/`, `lib/` | Não existe |

### 1.4 Método e regras de evidência

| Marca | Significado |
|---|---|
| **Confirmado** | Afirmação sustentada por página oficial ou documentação de ajuda (URL citada) |
| **Observado** | Descrição verificável: página pública acessada nesta pesquisa, imprensa especializada ou relato documentado (URL citada) |
| **Hipótese/Recomendação** | Inferência ou proposta para o Korú, sem verificação externa |

- Ferramentas: WebSearch e WebFetch em 2026-10-30.
- Nenhum número foi estimado. Onde a fonte oficial não foi alcançada, o item fica como Observado ou é declarado como lacuna.
- Padrões são registrados como: padrão → problema que resolve → oportunidade para o Korú. Nenhuma interface é copiada.

### 1.5 Decisões travadas (filtro aplicado a toda recomendação)

Fonte: `koru-site/ux/GOAL-META-69.md`, seção "Decisões travadas".

| ID | Decisão |
|---|---|
| T1 | Nav "Bíblia · Contos · Livro"; Bíblia aponta para `/mundo`; percurso começa pelo Mundo com as 13 regras |
| T2 | Bíblia no layout dos contos (`LeituraShell`) |
| T3 | Grafismo série Faixas; nada de Doppler |
| T4 | Fontes, caixa tipográfica e cores não mudam. Ícones só Phosphor. Sem itálico. Contraste ≥ 7:1. Texto alinhado à esquerda. Mobile primeiro |
| T5 | Admin sem jargão; editor estilo Google Docs. Galeria fica fora do site |
| T6 | Nenhuma obra tem narração real: "Áudio em breve". Não inventar áudio |
| T7 | Home = Figma "Home · Carrossel por obra"; hero "Korú" à esquerda; Mundo é o primeiro slide |

---

## 2. Tabela de referências

| Produto | Categoria | O que estudar | Fontes |
|---|---|---|---|
| Kindle (app e e-reader) | Leitura digital | X-Ray, Page Flip, rolagem contínua, Story So Far, Ask this Book | https://kdp.amazon.com/en_US/help/topic/G202197430 · https://en.wikipedia.org/wiki/X-Ray_(Amazon) · https://www.aboutamazon.com/news/books-and-authors/kindle-recaps-feature-ebook-series-refreshers · https://press.aboutamazon.com/2016/6/amazon-announces-page-flip-a-new-way-to-hop-skim-and-jump-through-kindle-books · https://www.bgr.com/2163540/kindle-app-features-not-available-on-ereader/ |
| Audible | Audiolivro | Read & Listen (ex-Whispersync for Voice), Immersion Reading, clipes e marcadores | https://help.audible.com/s/article/what-is-immersion-reading · https://help.audible.in/s/article/manage-clips-bookmarks |
| Storytel | Audiolivro + e-book | Alternância ler/ouvir, busca dentro do audiolivro | https://www.storytel.com/cl/c/app-features · https://apps.apple.com/app/348177651 |
| Spotify Audiobooks | Audiolivro | Page Match (livro físico ↔ áudio) | https://authors.spotify.com/blog/page-match |
| Apple Books | Leitura digital | Home/continuar, Want to Read, amostras | https://support.apple.com/en-in/guide/books/explore-the-home-tab-in-books-ibks25f64b14/mac · https://help.apple.com/itc/booksassetguide/en.lproj/itcf3ba53602.html |
| Libby (OverDrive) | Biblioteca digital | Recent places, timeline do audiolivro, Reading Journey | https://help.libbyapp.com/en-us/6285.htm · https://help.libbyapp.com/en-us/6063.htm |
| Wattpad | Ficção serial | Tags, Hot List, biblioteca com aviso de novas partes | https://w.tt/3SHJ2FI · https://post45.org/2023/12/reading-through-wattpads-classification-and-discoverability-algorithms |
| Royal Road | Ficção serial | Listas de descoberta (Rising Stars, Best Rated), ausência de "continuar" nativo | https://www.royalroad.com/fictions/rising-stars · https://greasyfork.org/pt/scripts/397953-rr-start-continue-reading-link |
| World Anvil | Enciclopédia de mundo | Secrets por grupo de assinantes | https://www.worldanvil.com/w/WorldAnvilCodex/a/subscribers |
| Kanka | Enciclopédia de mundo | @menções, relações, visibilidade por membro | https://docs.kanka.io/en/latest/overview.html |
| Obsidian Publish | Wiki publicada | Prévia ao passar o ponteiro, grafo lateral | https://obsidian.md/help/publish/sites · https://forum.obsidian.md/t/hover-preview-in-publish-not-working/84040 |
| The Wandering Inn | Site de autor independente | "Get Started", "Where I left off", ponte para áudio/e-book | https://wanderinginn.com/ |
| Brandon Sanderson (site oficial) | Site de autor | Página "Where do I start?" com pontos de entrada | https://thepopverse.com/literary-brandon-sanderson-cosmere-guide-release-order-chronological-order |
| Wikis independentes (Zelda Wiki, Warcraft Wiki, GTA Wiki) | Enciclopédia de fã | Motivos de saída do Fandom: anúncios e mobile | https://zeldawiki.wiki/wiki/Zelda_Wiki:Fork_Announcement · https://www.wowhead.com/news=335784/wowpedia-has-moved-now-warcraft-wiki · https://www.gfinityesports.com/article/gta-wiki-goes-independent-and-ditches-fandoms-ad-infested-platform |
| DAISY / W3C EPUB Accessibility | Padrão editorial | Texto alternativo e descrição estendida de imagens | https://kb.daisy.org/publishing/docs/html/images-desc.html · https://www.w3.org/TR/2022/NOTE-epub-a11y-tech-11-20220328/ |
| Realm, Medium, Ghost, Webtoon, Netflix Dark, Coppermind, Pottermore, The Boat | Ver pesquisas 02 e 03 | Não repetidos; citados quando um padrão se aplica | `koru-site/ux/02-plataformas-literarias.md`, `03-worldbuilding.md` |

---

## 3. As 10 perguntas

### 3.1 Como as pessoas descobrem novas histórias

| # | Padrão | Status | Problema que resolve | Fonte |
|---|---|---|---|---|
| D1 | Listas ranqueadas por engajamento (Hot List, Rising Stars, Best Rated, Trending) | **Confirmado** (Wattpad, página de ajuda) / **Observado** (Royal Road, relatos e scrapers) | Catálogo grande demais para navegar | https://w.tt/3SHJ2FI · https://www.royalroad.com/fictions/rising-stars |
| D2 | Tags como eixo de descoberta (Wattpad: máximo 25 tags por história) | **Confirmado** | Agrupar nichos | https://w.tt/3SHJ2FI · https://post45.org/2023/12/reading-through-wattpads-classification-and-discoverability-algorithms |
| D3 | Página "Por onde começar" do autor, com 2 a 4 portas de entrada por gosto (Sanderson) | **Observado** (citada por terceiros; página oficial não acessada) | Obra extensa intimida quem chega | https://thepopverse.com/literary-brandon-sanderson-cosmere-guide-release-order-chronological-order |
| D4 | Botão "New here? Get Started" que leva direto ao capítulo 1 (Wandering Inn) | **Observado** (página acessada) | Primeira visita sem saber onde clicar | https://wanderinginn.com/ |
| D5 | Descoberta por imagem do objeto físico: Storytel "Escanear historia" | **Confirmado** | Ponte entre livro físico e app | https://www.storytel.com/cl/c/app-features |

Leitura para o Korú:
- D1 e D2 dependem de catálogo grande. O Korú tem 1 livro, 7 contos e a Bíblia: rankings e tags são ruído. **Hipótese/Recomendação**
- D3 e D4 se aplicam diretamente. O percurso travado (T1: começa pelo Mundo com as 13 regras) já é um "por onde começar"; falta torná-lo explícito como porta única para quem chega pela primeira vez, sem segunda opção competindo. **Hipótese/Recomendação**
- Para o Korú, a descoberta acontece fora do site (redes sociais, links compartilhados). O ponto de entrada mais frequente provavelmente não é a home, e sim um link direto para um conto ou capítulo. **Hipótese** (verificar com os dados de origem do admin, critério SOC-02).

### 3.2 Como começam a leitura

| # | Padrão | Status | Problema que resolve | Fonte |
|---|---|---|---|---|
| C1 | Amostra gratuita automática do início do livro (Apple Books gera amostra para todos os livros, exceto read-aloud) | **Confirmado** | Decidir antes de se comprometer | https://help.apple.com/itc/booksassetguide/en.lproj/itcf3ba53602.html |
| C2 | Acesso de 1 toque ao primeiro capítulo a partir da home do autor | **Observado** (Wandering Inn) | Evitar passar por índice | https://wanderinginn.com/ |
| C3 | Home com "Continuar" no topo para quem já começou (Apple Books Home) | **Confirmado** | Separar quem chega de quem volta | https://support.apple.com/en-in/guide/books/explore-the-home-tab-in-books-ibks25f64b14/mac |
| C4 | Royal Road não tem botão nativo "continuar" na lista de seguidos; usuários instalam scripts para isso | **Observado** | Atrito em retomar | https://greasyfork.org/pt/scripts/397953-rr-start-continue-reading-link |

Leitura para o Korú:
- O Korú já tem C3 (`continuar.tsx`). O problema de C4 não se aplica.
- Em links diretos para um conto, falta um aviso mínimo de contexto ("este conto pressupõe o Mundo") sem bloquear a leitura. **Hipótese/Recomendação**
- Não há venda, portanto amostra (C1) não se aplica. A lição útil é: a primeira tela da obra é o próprio texto, não uma página intermediária. **Hipótese/Recomendação**

### 3.3 Como alternam entre leitura e áudio

| # | Padrão | Status | Problema que resolve | Fonte |
|---|---|---|---|---|
| A1 | Posição sincronizada entre e-book e audiolivro (Audible Read & Listen, ex-Whispersync for Voice); exige as duas edições; toggle "Sync device position" | **Confirmado** | Trocar de modo sem perder o lugar | https://help.audible.com/s/article/what-is-immersion-reading |
| A2 | Leitura e escuta simultâneas com destaque do texto acompanhando o narrador (Immersion Reading) | **Confirmado** | Acompanhar o texto ouvindo | https://help.audible.com/s/article/what-is-immersion-reading |
| A3 | Alternância "em qualquer ponto do livro" (Storytel) | **Observado** (listagem na App Store) | Idem A1 | https://apps.apple.com/app/348177651 |
| A4 | Busca de termos dentro do audiolivro, mapeada para o e-book (Storytel "Buscar en el Libro") | **Confirmado** | Áudio não é pesquisável | https://www.storytel.com/cl/c/app-features |
| A5 | Page Match: escanear a página do livro físico para achar o ponto no áudio e o inverso (Spotify, fev/2026) | **Confirmado** | Ponte entre formatos de fornecedores distintos | https://authors.spotify.com/blog/page-match |
| A6 | Site de autor com tabela de correspondência "Coming from the Audio or E-Books?" para achar o lugar no texto web | **Observado** | Edições diferentes com divisões diferentes | https://wanderinginn.com/ |

Leitura para o Korú:
- Decisão travada T6: não há narração. Nenhuma recomendação desta seção pode criar áudio, TTS ou ambiência sonora.
- O que vale agora: a arquitetura de posição compartilhada (âncora de parágrafo como unidade comum entre texto e futuro áudio) já descrita em `04-audio-analytics-cms.md`. Garantir que a âncora de retomada atual seja por parágrafo estável, para servir ao áudio quando ele existir. **Hipótese/Recomendação**
- A6 mostra que, quando houver mais de uma edição (texto web, livro impresso, áudio), uma tabela simples de correspondência resolve sem tecnologia. **Hipótese/Recomendação**, dependente da autora publicar outra edição.

### 3.4 Como acompanham o progresso

| # | Padrão | Status | Problema que resolve | Fonte |
|---|---|---|---|---|
| P1 | Timeline do audiolivro com posição, divisões de capítulo, marcadores e destaques (Libby) | **Confirmado** | Ver onde se está no todo | https://help.libbyapp.com/en-us/6063.htm |
| P2 | "Reading Journey" por título (Libby) separada das posições recentes | **Confirmado** | Distinguir progresso global de navegação momentânea | https://help.libbyapp.com/en-us/6285.htm |
| P3 | Painel "Where I left off" ao lado de "Latest chapter" (Wandering Inn) | **Observado** | Leitor de série longa retoma sem índice | https://wanderinginn.com/ |
| P4 | Tempo restante, barra fina, estado lido/em andamento | ver `02-plataformas-literarias.md` §1.1, §7 | | |
| P5 | Sincronização de progresso falha e exige reset do app; timeline perdida não se recupera (Libby) | **Confirmado** | (problema, não solução) | https://help.libbyapp.com/en-us/6063.htm |

Leitura para o Korú:
- P4 já está implementado em parte (`progresso-linha.tsx`). O ganho novo é P2: mostrar o progresso da obra inteira (Mundo → 7 contos → Livro) num único lugar, não só o progresso do texto aberto. **Hipótese/Recomendação**
- P5: progresso salvo só em `localStorage` se perde ao limpar o navegador. Oferecer exportar/importar não é necessário; basta não prometer sincronização que não existe. **Hipótese/Recomendação**

### 3.5 Como retornam ao capítulo anterior

| # | Padrão | Status | Problema que resolve | Fonte |
|---|---|---|---|---|
| R1 | Page Flip: navegar pelo livro com a posição original fixada; "X" devolve ao ponto; guarda 3 locais visitados como círculos na barra | **Observado** (anúncio oficial 2016 e guias; comportamento atual não verificado) | Consultar trecho anterior sem perder o lugar | https://press.aboutamazon.com/2016/6/amazon-announces-page-flip-a-new-way-to-hop-skim-and-jump-through-kindle-books · https://dummies.com/article/navigating-with-page-flip-on-your-kindle-paperwhite-157119 |
| R2 | "Recent places": botão "Recent place, just now" sob a timeline + lista de posições anteriores; apagada ao fechar o título (Libby) | **Confirmado** | Voltar depois de um salto (nota, busca, capítulo) | https://help.libbyapp.com/en-us/6285.htm |
| R3 | Pular capítulo a capítulo e voltar 30 s no player (Audible, Libby) | **Observado** | Revisitar trecho no áudio | https://help.audible.com.au/s/article/listen-with-alexa · https://help.libbyapp.com/en-us/6063.htm |
| R4 | Story So Far: resumo até a posição atual, sem spoiler (Kindle, EUA, dispositivos e iOS) | **Confirmado** | Relembrar sem reler | https://www.aboutamazon.com/news/books-and-authors/kindle-recaps-feature-ebook-series-refreshers |

Leitura para o Korú:
- R2 é o padrão com melhor custo-benefício: o Korú já tem saltos (glossário, ficha de personagem, sumário). Hoje "Voltar ao texto" existe na ficha; falta o mesmo retorno depois de usar o sumário ou a busca. **Hipótese/Recomendação**
- R4 é feito por IA na Amazon. No Korú, a versão compatível é um recap escrito pela autora por capítulo do livro, mostrado só a quem retoma após um intervalo (já proposto em `02` §4). **Hipótese/Recomendação**, dependente da autora escrever os recaps.

### 3.6 Como exploram personagens sem perder o contexto

| # | Padrão | Status | Problema que resolve | Fonte |
|---|---|---|---|---|
| X1 | X-Ray: lista de pessoas e termos por frequência, com escopo página / capítulo / livro; mostra primeira aparição | **Confirmado** (lista e primeira aparição) / **Observado** (escopos) | Romance com muitos personagens | https://en.wikipedia.org/wiki/X-Ray_(Amazon) · https://www.slashgear.com/1475659/kindle-x-ray-feature-explained/ |
| X2 | X-Ray for Authors: a autora escreve as entradas (até 1.200 caracteres), prioriza termos com frequência ≥ 3, funde duplicatas como aliases; sem entrada da autora, a Amazon gera automaticamente | **Confirmado** | Controle autoral sobre o que o leitor vê | https://kdp.amazon.com/en_US/help/topic/G202197430 |
| X3 | Abas All / People / Terms / Images no painel X-Ray | **Observado** | Separar tipos de referência | https://www.slashgear.com/1475659/kindle-x-ray-feature-explained/ |
| X4 | Ask this Book: perguntas sobre personagens e enredo respondidas só até a posição atual; opção explícita "perguntar sobre o livro todo" | **Confirmado** (iOS, EUA) | Dúvida no meio da leitura sem spoiler | https://www.aboutamazon.com/news/books-and-authors/kindle-recaps-feature-ebook-series-refreshers |
| X5 | Crítica de autores ao Ask this Book por uso de texto em IA sem consentimento | **Observado** | (risco) | https://writerbeware.blog/2025/12/12/kindles-new-gen-ai-powered-ask-this-book-feature-raises-rights-concerns/embed/ |
| X6 | Prévia ao passar o ponteiro em links internos (Obsidian Publish), com relatos de falha no site publicado | **Confirmado** (opção) / **Observado** (falha) | Ver sem sair da página | https://obsidian.md/help/publish/sites · https://forum.obsidian.md/t/hover-preview-in-publish-not-working/84040 |

Leitura para o Korú:
- O Korú já tem "Neste conto" e glossário em sheet. Dois ganhos novos:
  1. Escopo por posição (X1 + X4): a ficha aberta a partir de um texto mostra só o que o leitor já leu. É o mesmo princípio de "Time Machine" do Coppermind (`03` P12), agora com precedente comercial grande (Story So Far, Ask this Book). **Hipótese/Recomendação**
  2. Reduzir "Neste conto" no mobile de 2 toques para 1 (hoje: Sumário → personagem, conforme comentário em `neste-conto.tsx`). Nome do personagem no próprio texto abrindo o mesmo sheet do glossário resolve. **Hipótese/Recomendação**
- X2 confirma o modelo editorial certo: entradas curtas, escritas pela autora, com aliases. Não gerar fichas por IA (X5). **Hipótese/Recomendação**
- X6: prévia por hover não serve no celular (T4, mobile primeiro). Confirma o sheet por toque já adotado.

### 3.7 Como descobrem informações do universo

| # | Padrão | Status | Problema que resolve | Fonte |
|---|---|---|---|---|
| U1 | Secrets visíveis por grupo de assinantes; secret pode virar público quando revelado (World Anvil) | **Observado** (codex e sugestões da comunidade) | Mesmo artigo para leitores em estágios diferentes | https://www.worldanvil.com/w/WorldAnvilCodex/a/subscribers · https://www.worldanvil.com/community/voting/suggestion/5421479e-ffdb-4244-b9da-15c49f4444f7/view |
| U2 | @menções entre entidades, relações nomeadas, tags, visibilidade por membro (Kanka) | **Confirmado** | Rede de verbetes que se mantém coerente | https://docs.kanka.io/en/latest/overview.html |
| U3 | Glossário como página de arquivo do site do autor (Wandering Inn) | **Observado** | Consulta fora do texto | https://wanderinginn.com/ |
| U4 | Wikis de fã saem do Fandom por anúncios que cobrem a tela no celular e falta de controle sobre a interface mobile | **Observado** (anúncios das próprias wikis) | (problema) | https://zeldawiki.wiki/wiki/Zelda_Wiki:Fork_Announcement · https://www.wowhead.com/news=335784/wowpedia-has-moved-now-warcraft-wiki |
| U5 | Recaps de série (Kindle Recaps) para retomar um universo entre livros | **Confirmado** | Intervalo longo entre leituras | https://www.aboutamazon.com/news/books-and-authors/kindle-recaps-feature-ebook-series-refreshers |

Leitura para o Korú:
- A Bíblia é a enciclopédia oficial e já fica no `LeituraShell` (T2). O diferencial possível é ser uma enciclopédia sem ruído no celular, exatamente o que leitores de wikis de fã reclamam de não ter (U4). **Hipótese/Recomendação**
- U1 + 3.6: camadas da Bíblia liberadas por progresso de leitura, sem conta de usuário. Ver decisão R3 na seção 6. **Hipótese/Recomendação**
- U2: as 13 regras como entidades com fundamento e consequência já são estrutura de verbete. Ligar cada regra aos textos onde ela age (backlinks gerados no build) é coerente com a regra de dependência do projeto. **Hipótese/Recomendação**

### 3.8 Como navegam entre histórias relacionadas

| # | Padrão | Status | Problema que resolve | Fonte |
|---|---|---|---|---|
| N1 | Ordens de leitura alternativas (publicação, cronológica, recomendada pelo autor); a cronológica pode trazer spoiler | **Observado** | Universo com obras independentes | https://thepopverse.com/literary-brandon-sanderson-cosmere-guide-release-order-chronological-order |
| N2 | Página de série com "View Recaps" (Kindle) | **Confirmado** | Ver a série como unidade | https://www.aboutamazon.com/news/books-and-authors/kindle-recaps-feature-ebook-series-refreshers |
| N3 | Tela de fim de livro "Before You Go" com próximo da série; relatos de que dispara antes do fim real (antes do material final) | **Observado** (relatos 2013–2021) | Encadear leituras | https://www.bbebooksthailand.com/blog/amazon-before-you-go.html |
| N4 | Navegação por volume e categoria (Volumes 1 a 10, Non-Canon) no topo do site do autor | **Observado** | Separar canônico de extra | https://wanderinginn.com/ |
| N5 | Relações entre entidades (Kanka); "aparece em" bidirecional | **Confirmado** / ver `03` P16 | Ligar personagem a textos | https://docs.kanka.io/en/latest/overview.html |

Leitura para o Korú:
- A ordem canônica dos contos (amara → oruku → beku → obaru → kemdi → temi → orike) e o "Próximo" já existem. N1 sugere declarar a ordem como recomendação da autora e mostrar a posição do texto atual nessa sequência (ex.: "Conto 3 de 7"). **Hipótese/Recomendação**
- N3 é um alerta: o "Próximo" deve aparecer depois do último parágrafo, nunca disparar por heurística antes do fim. **Hipótese/Recomendação**
- N4: marcar o que é canônico (Bíblia) e o que é narrativo (Contos, Livro) já é coberto pela nav travada (T1).

### 3.9 Como imagens enriquecem a narrativa

| # | Padrão | Status | Problema que resolve | Fonte |
|---|---|---|---|---|
| I1 | Aba "Images" no X-Ray e miniaturas no Page Flip para localizar mapas e figuras dentro do livro | **Observado** | Achar a imagem certa sem folhear | https://www.slashgear.com/1475659/kindle-x-ray-feature-explained/ · https://press.aboutamazon.com/2016/6/amazon-announces-page-flip-a-new-way-to-hop-skim-and-jump-through-kindle-books |
| I2 | Imagem central ao entendimento exige texto alternativo; decorativa leva alt vazio; imagem complexa leva descrição estendida perto da imagem (ex.: `details`) | **Confirmado** (DAISY, W3C) | Acesso para leitor de tela e baixa visão | https://kb.daisy.org/publishing/docs/html/images-desc.html · https://www.w3.org/TR/2022/NOTE-epub-a11y-tech-11-20220328/ |
| I3 | Quando toda imagem tem descrição, a publicação pode declarar acesso só-texto suficiente | **Confirmado** | Garantia de acessibilidade completa | https://www.w3.org/TR/2022/NOTE-epub-a11y-tech-11-20220328/ |
| I4 | Galeria de arte separada do texto ("Innverse Art") no site do autor | **Observado** | Arte sem interromper leitura | https://wanderinginn.com/ |
| I5 | Cenas ilustradas presas ao capítulo (Pottermore Moments) e mídia revelada por rolagem (Snow Fall) | ver `03` P15 e `02` §1.13 | | |

Leitura para o Korú:
- Decisão travada T5: galeria fica fora. Portanto I4 não se aplica. Imagens só entram no site presas a um contexto (abertura de texto, ficha de personagem, verbete da Bíblia). **Hipótese/Recomendação**
- I2 é o requisito mais objetivo: cada ilustração em `components/koru/ilustracao.tsx` e `components/ui/imagem.tsx` precisa de classificação (decorativa / informativa / complexa). Diagramas da física (luz do teto, estados do Bomi Veh) são complexos e pedem descrição estendida em texto. **Hipótese/Recomendação**
- Regras do mundo aplicam-se às imagens: quadrúpedes com chifres, sem mãos; luz vinda do teto; Oruku nunca aparece. Nenhuma imagem pode contradizer isso. **Hipótese/Recomendação** (derivada de CLAUDE.md)

### 3.10 Como funcionam no celular

| # | Padrão | Status | Problema que resolve | Fonte |
|---|---|---|---|---|
| M1 | Rolagem contínua vertical no app Kindle (iOS 2018, Android 2019), ativada no menu Aa > Layout; indisponível no e-reader e no desktop | **Observado** | Leitura em tela pequena sem paginação | https://www.bgr.com/2163540/kindle-app-features-not-available-on-ereader/ · https://teleread.org/2019/01/03/kindle-android-app-now-allows-vertical-scrolling-just-like-the-web/ |
| M2 | Recursos novos chegam primeiro a iOS e dispositivos dedicados; Android depois (Story So Far, Ask this Book) | **Confirmado** | (lacuna de paridade) | https://www.aboutamazon.com/news/books-and-authors/kindle-recaps-feature-ebook-series-refreshers |
| M3 | Anúncios a cada poucos parágrafos e anúncios de tela cheia em wikis Fandom no celular | **Observado** | (problema) | https://zeldawiki.wiki/wiki/Zelda_Wiki:Fork_Announcement |
| M4 | Falta de controle sobre a interface mobile impede tooltips customizados (wiki que saiu do Fandom) | **Observado** | (problema) | https://www.wowhead.com/news=335784/wowpedia-has-moved-now-warcraft-wiki |
| M5 | Offline: Wattpad salva histórias no app; limites de offline para contas gratuitas relatados | **Observado** | Leitura sem rede | https://techcrunch.com/2014/02/18/wattpad-offline-access-inline-commenting |
| M6 | Prévia por hover falha ou fica presa (Obsidian graph/Publish) | **Observado** | (problema: hover não existe no toque) | https://forum.obsidian.md/t/page-previews-pop-up-is-not-disappearing-in-graph-view-when-i-put-the-cursor-away-from-the-node/62802 |

Leitura para o Korú:
- O Korú já usa rolagem vertical e sheets por toque, alinhado a M1 e contra M6.
- A vantagem estrutural do Korú no celular é a ausência de anúncios e de interface de terceiros (M3, M4). Cada recurso novo deve preservar isso: nenhum elemento fixo extra cobrindo texto. **Hipótese/Recomendação**
- Paridade (M2): todo recurso entra primeiro no mobile web, que é o canal principal (T4). **Hipótese/Recomendação**
- Leitura offline dos textos já abertos (PWA) segue proposta em `04` §d.4. **Hipótese/Recomendação**

---

## 4. Problemas recorrentes nessas plataformas

| # | Problema | Onde | Status | Fonte | Implicação para o Korú |
|---|---|---|---|---|---|
| PR1 | Recurso de contexto só para parte do catálogo (X-Ray e Page Flip não estão em todos os livros; Story So Far em "milhares" de títulos) | Kindle | **Confirmado** / **Observado** | https://www.aboutamazon.com/news/books-and-authors/kindle-recaps-feature-ebook-series-refreshers · https://www.slashgear.com/1475659/kindle-x-ray-feature-explained/ | Recurso de contexto tem que cobrir 100% dos textos, ou o leitor desaprende a usá-lo |
| PR2 | Resumos por IA com dúvidas de precisão e de direitos autorais | Kindle Recaps, Ask this Book | **Observado** | https://techcrunch.com/2025/04/03/amazon-kindles-new-feature-uses-ai-to-generate-recaps-for-books-in-a-series · https://writerbeware.blog/2025/12/12/kindles-new-gen-ai-powered-ask-this-book-feature-raises-rights-concerns/embed/ | Todo texto de contexto no Korú é da autora |
| PR3 | Sincronização de progresso que falha e exige reset com perda de histórico | Libby | **Confirmado** | https://help.libbyapp.com/en-us/6063.htm | Não prometer sync entre aparelhos sem conta e banco vivo |
| PR4 | Retomada ausente, resolvida por scripts de usuário | Royal Road | **Observado** | https://greasyfork.org/pt/scripts/397953-rr-start-continue-reading-link | Já resolvido no Korú (`continuar.tsx`) |
| PR5 | Tela de fim de livro disparada antes do fim real | Kindle "Before You Go" | **Observado** | https://www.bbebooksthailand.com/blog/amazon-before-you-go.html | "Próximo" só após o último parágrafo |
| PR6 | Anúncios e interface mobile fora do controle da comunidade | Wikis Fandom | **Observado** | https://zeldawiki.wiki/wiki/Zelda_Wiki:Fork_Announcement | Manter a Bíblia sem elementos de terceiros |
| PR7 | Hover como único modo de prévia | Obsidian Publish | **Observado** | https://forum.obsidian.md/t/hover-preview-in-publish-not-working/84040 | Toque abre, toque fora fecha (já adotado) |
| PR8 | Posições recentes apagadas ao fechar o título | Libby | **Confirmado** | https://help.libbyapp.com/en-us/6285.htm | Histórico de saltos pode ser só da sessão; progresso global é persistente |
| PR9 | Recursos lançados primeiro só nos EUA, só iOS, só inglês | Kindle, Spotify | **Confirmado** | https://www.aboutamazon.com/news/books-and-authors/kindle-recaps-feature-ebook-series-refreshers · https://authors.spotify.com/blog/page-match | Leitores em português ficam sem os recursos de contexto mais novos: espaço para o Korú |
| PR10 | Mecânicas de urgência e moedas (Vella, Webtoon Fast Pass) | ver `02` §1.1, §1.4 | | | Não aplicar |

---

## 5. Oportunidades não exploradas

| # | Oportunidade | Base | Status |
|---|---|---|---|
| O1 | Contexto sem spoiler em português, escrito pela autora: ficha, glossário e Bíblia filtrados pelo progresso do leitor | Story So Far e Ask this Book existem só em inglês, nos EUA, e por IA (PR2, PR9); Coppermind e Netflix Dark mostram o filtro (`03` P10–P12) | **Hipótese/Recomendação** |
| O2 | Física do mundo como lógica do produto: a ficha "lembra" só até onde o leitor leu | Memória é a física de Korú (CLAUDE.md); o filtro de O1 vira coerente com o mundo, não só uma proteção contra spoiler | **Hipótese/Recomendação** |
| O3 | "Voltar para onde eu estava" universal após qualquer salto (glossário, ficha, sumário, busca, Bíblia) | Libby Recent places (R2), Kindle Page Flip (R1); hoje o Korú só tem retorno a partir da ficha | **Hipótese/Recomendação** |
| O4 | Mapa de percurso da obra inteira (Mundo → 7 contos → Livro) com estado por texto | Libby Reading Journey (P2), Wandering Inn "Where I left off" (P3); nenhuma plataforma pesquisada mostra o percurso de um universo pequeno e fechado | **Hipótese/Recomendação** |
| O5 | Regras como entidades com backlinks: cada uma das 13 regras lista onde age nos textos | Kanka @menções e relações (U2); X-Ray "primeira aparição" (X1) | **Hipótese/Recomendação** |
| O6 | Enciclopédia de universo sem anúncio e com controle total do mobile | Motivo declarado de migração de wikis (PR6) | **Hipótese/Recomendação** |
| O7 | Imagens totalmente descritas, com declaração de que o texto basta | DAISY / W3C (I2, I3); raro em sites literários | **Hipótese/Recomendação** |
| O8 | Unidade de âncora única (parágrafo) pronta para áudio futuro, sem criar áudio agora | Read & Listen, Page Match e `04` mostram que a posição comum é o ponto caro; prepará-la não viola T6 | **Hipótese/Recomendação** |

---

## 6. Decisões recomendadas para o Korú

Legenda da coluna Compatibilidade:
- **Compatível** = não contraria nenhuma decisão travada (T1–T7) e pode entrar sem nova aprovação.
- **Depende da autora** = exige conteúdo novo da autora ou mexe em ponto que só ela decide.

| ID | Decisão | Padrão de origem | Esforço | Compatibilidade | Observação |
|---|---|---|---|---|---|
| R1 | Retorno universal: após abrir glossário, ficha, sumário, busca ou Bíblia a partir de um texto, mostrar "Voltar ao texto" que devolve ao parágrafo exato. Histórico só da sessão | Libby Recent places, Kindle Page Flip | baixo | **Compatível** (T4: ícone Phosphor, sem itálico) | Estende `voltar-ao-texto.tsx` aos demais saltos |
| R2 | Personagem citado no texto abre a ficha em sheet com 1 toque no mobile (hoje são 2) | Kindle X-Ray, Kanka @menções | baixo | **Compatível** | Reaproveita o mecanismo de `glossario-termo.tsx`; só a primeira ocorrência por texto marcada |
| R3 | Filtro por progresso: ficha, glossário e verbetes da Bíblia mostram só o que o leitor já leu; conteúdo além aparece como selado com opção explícita de abrir | Story So Far, Ask this Book ("ask full book"), Coppermind, World Anvil secrets | médio | **Depende da autora** | Exige que a autora marque em qual texto cada informação é revelada. Não altera T1 (percurso continua começando pelo Mundo) |
| R4 | Mapa de percurso: uma visão da obra inteira (Mundo, 7 contos na ordem canônica, capítulos do Livro) com estado não lido / em andamento / lido, e a posição atual ("Conto 3 de 7") | Libby Reading Journey, Wandering Inn, ordem de Sanderson | médio | **Compatível** | Sem porcentagens numéricas; usa ordem canônica do CLAUDE.md |
| R5 | "Próximo" exibido só depois do último parágrafo, nunca por heurística de fim | Problema do Kindle "Before You Go" | baixo | **Compatível** | Verificação de comportamento atual de `fim-de-texto.tsx` |
| R6 | Classificar toda imagem do site (decorativa, informativa, complexa); complexas recebem descrição estendida em texto perto da imagem; nenhuma página de galeria | DAISY, W3C EPUB Accessibility | baixo | **Compatível** (T5: galeria fora; T4: contraste ≥ 7:1 na descrição) | Inclui conferência das regras do mundo nas imagens (sem mãos; luz do teto; Oruku ausente) |
| R7 | Âncora de parágrafo estável e única, usada por retomada, compartilhamento de trecho e futuro áudio | Read & Listen, Page Match, EPUB Media Overlays (`04`) | baixo | **Compatível** (T6: não cria áudio) | Preparação técnica; nenhum player novo |
| R8 | Backlinks das 13 regras: cada regra lista os textos onde age; cada texto lista as regras que aciona | Kanka relações, X-Ray primeira aparição | médio | **Depende da autora** | Mapeamento regra → texto precisa de validação da autora e do bible-keeper |
| R9 | Recap escrito pela autora por capítulo do Livro, mostrado só a quem retoma após intervalo longo | Kindle Story So Far (sem IA) | médio | **Depende da autora** | Conteúdo novo; tom documental ou literário a definir pela autora |
| R10 | Aviso de contexto em link direto para conto ou capítulo, sem bloquear: indica que o percurso começa pelo Mundo, com 1 toque para ir até ele | Wandering Inn "Get Started", Sanderson "Where do I start?" | baixo | **Compatível** (reforça T1) | Texto curto, alinhado à esquerda, sem modal |
| R11 | Não adotar: rankings, tags públicas, comentários inline, recaps ou fichas por IA, hover como único modo de prévia, sincronização entre aparelhos sem conta e banco vivo | PR1–PR10 | nenhum | **Compatível** | Lista de exclusão |
| R12 | Paisagem sonora ambiente ou qualquer camada de áudio até existir narração real | `02` §1.14, `03` P18 | — | **Depende da autora** (conflita com T6 se feito agora) | Registrado para não ser implementado por engano |

### 6.1 Ordem sugerida

1. R1, R2, R5, R7 (baixo esforço, compatíveis, melhoram contexto e retorno no mobile).
2. R6 e R10 (acessibilidade e porta de entrada).
3. R4 (percurso da obra).
4. R3, R8, R9 após aprovação e material da autora.

---

## 7. Lacunas desta pesquisa

| Lacuna | Motivo |
|---|---|
| Página oficial de ajuda do X-Ray para leitores (escopos página/capítulo/livro, comportamento de spoiler) | Não alcançada; dados vêm de imprensa especializada |
| Comportamento atual do Page Flip | Fontes de 2016; não verificado em aparelho |
| Royal Road (páginas do site) | WebFetch retornou HTTP 403; dados de listas vêm de relatos e scrapers |
| Página "Where do I start?" de Sanderson | Não acessada diretamente; citada por terceiros |
| Storytel: passos exatos e cobertura de títulos da alternância ler/ouvir | Sem artigo oficial de ajuda encontrado |
| Política atual de offline do Wattpad | Relatos divergentes; sem página oficial |
| Expansão de Story So Far e Ask this Book fora dos EUA | Não confirmada até 2026-10-30 |
