# 01 · Experiência do Switch-Lit (switch-lit.com/library)

Análise feita navegando como leitora em 27/10/2026 (Playwright, desktop 1440×900 e mobile 390×844), com medições via `getComputedStyle` e apoio das capturas em `ux/switch-lit-shots/`. Objetivo: entender o que faz a experiência funcionar e mapear cada padrão para uma rota do Korú.

Capturas novas adicionadas nesta rodada:
- `switch-lit-shots/story-final-cta-desktop.png`: capítulo ativo no sumário fixo, próximo do fim
- `switch-lit-shots/story-footer-cta-desktop.png`: fim da história (data, bloco "Explore more", rodapé)
- `switch-lit-shots/library-mobile-filter-open.png`: filtro mobile como barra inferior com véu

---

## 1. Arquitetura de informação

```
Header (fixo)
├── Start a Story · Subrosa · Prompts · Library · About · FAQ   (6 itens, centro)
└── Sign Up (pílula preta) · Log in (texto)                      (direita)

/library/
├── Hero: título em caixa alta 2 linhas + ilustração em traço (livros) + 1 frase
├── Featured stories (carrossel horizontal, 10 cards)
├── Sort by: [Most recent | Word count] (switch segmentado)
├── Tabela "All stories": autores (bolinhas) · título · palavras · data
├── Load More (20 por vez)
└── Rodapé escuro (links em 3 colunas, marca, newsletter, instagram)

/story/[slug]/   (página ÚNICA com todos os capítulos)
├── ← Back to Library (botão pequeno, canto superior esquerdo)
├── Título (serifa grande) + capa gradiente granulada
├── "written by" + autores em caixa alta espaçada + bolinhas de cor
├── Ficha das autoras (cidade, geração, gênero, etnia) + tipo de parceria
├── Ch. 1 … Ch. N  (âncoras #chapter-0 … #chapter-n)
├── Sumário (TABLE OF CONTENTS) fixo à direita (desktop) / bottom sheet (mobile)
├── "Published on [data]" com régua preta curta
├── Bloco "Explore more stories from our Library or start a new story." → [Library] [Start a story]
└── Rodapé
```

Três níveis só: **biblioteca → história → capítulo (âncora)**. Não existe página de autor pública, não existe página de capítulo isolada, não existe categoria/gênero. A obra é o átomo.

---

## 2. Fluxo biblioteca → obra → leitura → próximo

| Tarefa | Desktop | Mobile | Observação |
|---|---|---|---|
| Entrar na biblioteca a partir da home | 1 | 2 (menu + Library) | |
| Abrir uma história em destaque | 1 | 1 | card inteiro clicável |
| Abrir qualquer história da lista | 1 | 1 | linha inteira clicável (todas as células são `<a>`) |
| Começar a ler | 0 | 0 | o texto começa logo abaixo da capa, sem botão "Ler" |
| Pular para o capítulo N | 1 | 2 | desktop: sumário sempre visível; mobile: botão flutuante + item |
| Ver quem escreveu cada capítulo | 0 | 0 | rótulo do capítulo leva a bolinha da cor da autora |
| Ver ficha das autoras | 0 (topo) | 1 | mobile: botão flutuante das bolinhas abre sheet "Writer identities" |
| Ordenar a lista | 1 | 2 | mobile: botão "Filter" abre barra inferior |
| Ler a próxima história depois de terminar | 2 | 2 | **não existe "próxima"**: volta à biblioteca e escolhe de novo |
| Ver mais histórias na lista | 1 por página | 1 por página | Load More, lotes de 20 |

Ponto fraco do fluxo: o fim da história devolve a leitora à biblioteca em vez de oferecer a continuação. Para o Korú (contos em ordem, livro em capítulos) isso deve ser corrigido.

---

## 3. A página de leitura

### Tipografia e coluna (medido)

| Elemento | Desktop 1440 | Mobile 390 |
|---|---|---|
| Corpo | ABC Arizona Mix/Flare (serifa), **25px / 34px** (≈1.36) | **18px**, mesma família |
| Largura da coluna | **≈746px** (~60–65 caracteres por linha), alinhada à esquerda em x=194 | 339px, margens de 18px |
| Título da obra (h1) | Arizona Mix 63px, peso 500, centralizado | proporcionalmente menor |
| Rótulo de capítulo (h2) | Arizona Sans **15px, caixa alta, tracking 2.2px, sublinhado** + "Ch. N" na margem esquerda + bolinha de cor | "CH. 5 • TÍTULO" em uma linha, sublinhado |
| Cor | texto `#000` sobre `rgb(249,249,247)` | idem |
| Ênfase | **negrito** inline em frases-chave (sem itálico no corpo) | idem |
| Respiro entre capítulos | ~130px vazios antes de cada rótulo | ~180px |

A interface usa **sans** (Arizona Sans) e a leitura usa **serifa** (Arizona Flare/Mix). Essa troca marca claramente "agora você está lendo".

### Progresso
- Não há barra de progresso no topo da página nem tempo de leitura.
- O progresso vive **dentro do sumário**: uma linha preta grossa sobre a régua cinza cresce conforme a rolagem (ver `story-desktop-reading.png`: linha até ~60%), e o capítulo atual fica em **negrito com uma bolinha da cor da autora** à direita.
- No mobile esse indicador só aparece quando o sumário é aberto, o que deixa a tela de leitura 100% texto.

### Navegação entre partes
- Desktop: sumário `position: sticky; top: 74px` em painel verde-acinzentado claro (`#ECEEE8` aprox.), cantos arredondados, linhas finas entre itens. Clique = rolagem até a âncora.
- Mobile: dois **botões flutuantes** empilhados no canto inferior direito ("● ●" autoras e "Table of Contents"), pílulas claras com sombra leve. Abrem **bottom sheets** com véu esverdeado translúcido sobre o texto, que continua visível ao fundo (a leitora não perde o lugar).
- Sem botões "anterior/próximo capítulo": como tudo está na mesma página, rolar já é avançar.

### Áudio
- **Não há áudio** em nenhuma página (0 elementos `audio/video/iframe`). O padrão de áudio do Korú precisa vir de `04-audio-analytics-cms.md`; o Switch-Lit só oferece o *lugar* certo para ele (ver §8).

### Fim da história
- Régua preta curta + "Published on May 17, 2026" em sans pequena.
- Faixa cheia em verde-acinzentado claro com uma frase e **dois botões pílula brancos com ícone** ("Library", "Start a story").
- Sem comentários, curtidas, compartilhamento, contadores ou "você também pode gostar".

---

## 4. Biblioteca: lista, filtros, busca, estados

- **Dupla apresentação**: carrossel curado (destaque, visual, capas grandes) + tabela completa (índice, textual, densa). Uma serve para descobrir, a outra para encontrar.
- **Linha da tabela**: bolinhas de autoras | título em serifa 22px | palavras | data ISO. Hover: fundo levemente tingido e título em negrito (`library-row-hover.png`).
- **Ordenação**: só duas opções (Mais recentes | Contagem de palavras), switch segmentado com o ativo em verde-menta com borda. Nenhum filtro por gênero, autor ou tag.
- **Busca**: não existe.
- **Paginação**: 20 linhas + "Load More" em pílula; a última linha visível desbota em gradiente para indicar continuação.
- **Estados vazios**: não observados (não há busca nem filtro que possa zerar a lista). Erros no console: 1 (não visível para a leitora).

---

## 5. Como esconde o irrelevante (parcimônia)

1. **Mobile corta colunas**: palavras e data somem; fica só bolinhas + título. O rótulo vira "All Stories".
2. **Ordenação escondida** no mobile atrás de um único botão "Filter", que abre uma barra inferior mínima com 2 opções e um X.
3. **Ficha das autoras** (dados demográficos) fica fora do caminho no mobile, dentro de um sheet acionado pelas bolinhas.
4. **Sumário** no mobile só aparece sob demanda.
5. **Header mobile**: só hambúrguer, marca e "Log in". O "Sign Up" desce para dentro do menu.
6. **Página de leitura sem métricas**: sem palavras, sem tempo, sem visualizações, sem curtidas.
7. **Cor como informação silenciosa**: a bolinha substitui o nome da autora em cada lugar onde repetir o nome seria ruído.

---

## 6. Menu mobile e header

- Header mobile: botão hambúrguer em caixa clara quadrada (esq.) · logotipo grande centralizado · pílula preta "Log in" (dir.). Linha preta de 1px separa o header do conteúdo.
- Menu aberto (`nav-mobile-open.png`): **painel escuro (#1D1D1D) com topo arredondado** que sobe da base, cobrindo ~85% da tela, com o conteúdo de trás desfocado/tingido. Slogan no topo, links grandes centralizados (~40px) agrupados em 3 blocos (Home / ações / institucional), **página atual em itálico** entre dois pontos brancos. Rodapé do menu com marca, termos e "Sign Up".
- Desktop: página atual também em itálico, com fundo de pílula sutil.

---

## 7. Carrossel e cards

- Carrossel "Featured stories": título da seção em sans negrito pequeno + régua preta; setas quadradas à direita (a esquerda desabilitada no início, em cinza).
- Mobile: sem setas, rolagem nativa por swipe, com o card seguinte aparecendo cortado (sinal de que há mais). Sem `scroll-snap` detectado.
- Card: capa retrato (~3:4) com **gradiente gerado + grão**, faixas horizontais/verticais nas cores das duas autoras e um círculo desfocado no centro. Embaixo: título em serifa + "written by NOME ● / and NOME ●" em sans caixa alta minúscula. Hover: título em negrito.
- A capa não é ilustração: é **gerada a partir das cores das autoras**. Toda história ganha capa sem trabalho manual.

---

## 8. O que replicar no Korú (priorizado)

Rotas consideradas: `/` (home), `app/(viewer)`: `biblia/[parte]`, `livro/[capitulo]`, `contos/[personagem]`, `personagens/[nome]`, `galeria`, `conversar`, `perguntas-ao-mundo`, `workflow`, `briefing`; `entrar`; `admin/(protected)/*`.

### P0: estrutura da leitura (faz a experiência)

| # | Padrão Switch-Lit | Como fica no Korú | Rota |
|---|---|---|---|
| 1 | Página de leitura: serifa 25/34 desktop, 18px mobile, coluna ~746px (60–65 car.), texto preto em off-white, interface em sans | Mesmo padrão para todo texto literário. Interface (rótulos, botões, sumário) em sans; prosa em serifa | `contos/[personagem]`, `livro/[capitulo]` |
| 2 | Rótulo de parte: sans 15px caixa alta tracking 2.2px sublinhado + número na margem + bolinha de cor | Rótulo de seção do conto / da parte do capítulo com a **bolinha da cor do personagem** (ex.: Temiku azul-frio) | `contos/[personagem]`, `livro/[capitulo]` |
| 3 | Sumário fixo à direita com progresso embutido (linha que cresce + item atual em negrito com bolinha) | Sumário do capítulo/conto; no livro lista os 12 capítulos + epílogo e marca o atual | `livro/[capitulo]`, `contos/[personagem]`, `biblia/[parte]` |
| 4 | Mobile: botões flutuantes no canto inferior direito que abrem bottom sheets com véu translúcido | Máximo **2 pílulas flutuantes**: "Sumário" e "Ouvir" (áudio). Sheet de sumário igual ao Switch-Lit | leitura (todas) |
| 5 | Texto começa logo abaixo da capa, sem botão "Ler" | Idem: clicou no conto, já está lendo | `contos/[personagem]`, `livro/[capitulo]` |
| 6 | Fim: régua curta + data + faixa com frase e 2 pílulas | **Melhorar**: 1 botão preto sólido "Próximo: [título]" (ordem amara → oruku → beku → obaru → kemdi → temi → orike; livro: capítulo seguinte) + link de texto "Voltar à biblioteca". Corrige o maior defeito do Switch-Lit (2 cliques para continuar → 1) | `contos/[personagem]`, `livro/[capitulo]` |

### P1: biblioteca e descoberta

| # | Padrão | Como fica no Korú | Rota |
|---|---|---|---|
| 7 | Hero: título caixa alta 2 linhas + ilustração em traço com cores chapadas + 1 frase | Home = biblioteca: "KORÚ / ARQUIVO" (ou similar) + ilustração em traço do Akwu (luz vindo do teto, Ariku laterais) + 1 frase | `/` |
| 8 | Carrossel de destaque com capas gradiente granulado | "Comece por aqui": livro + contos em ordem de leitura. No mobile, swipe nativo com card seguinte cortado; setas só no desktop | `/` |
| 9 | Capas geradas por cor (gradiente + grão + círculo desfocado) | Capa gerada a partir da paleta do personagem (e dos 5/6 estados do Bomi Veh). Resolve os `card-images` placeholders sem produção manual | `/`, `contos/*`, `livro/*`, `galeria` |
| 10 | Tabela-índice com linha inteira clicável, hover em negrito | Índice de tudo publicado: bolinha · título · tipo (conto/capítulo). Desktop mostra 1 coluna extra no máximo; mobile só bolinha + título | `/` (seção índice), `biblia/[parte]` (lista de partes) |
| 11 | Mobile esconde colunas e ordenação | Sem ordenação no Korú (acervo pequeno, ordem é narrativa). Não replicar Load More: com ~20 itens, mostrar tudo | `/` |
| 12 | Bolinha de cor no lugar do nome repetido | Cor por personagem como sistema: rótulos, cards, sumário, links para `personagens/[nome]` | global |
| 13 | Sheet "Writer identities" (ficha sob demanda) | Sheet "Neste conto": personagens presentes, cada um com link para `personagens/[nome]`. Fica fora do texto | `contos/[personagem]`, `livro/[capitulo]` |

### P2: moldura e navegação

| # | Padrão | Como fica no Korú | Rota |
|---|---|---|---|
| 14 | Header: marca à esquerda, links centrais, pílula preta à direita; linha preta 1px | No máximo 3 links: Livro · Contos · Mundo (bíblia + personagens). Pílula preta só se houver ação real (ex.: "Entrar" para área restrita) | global, `entrar` |
| 15 | Página atual em itálico | **Não replicar o itálico** (decisão da autora: sem itálico). Usar negrito ou sublinhado | global |
| 16 | Menu mobile: painel escuro com topo arredondado, links grandes centralizados em blocos | Idem, com 3 blocos: Ler (Livro, Contos) / Mundo (Bíblia, Personagens, Galeria) / Conversar. `workflow` e `briefing` fora do menu público | global |
| 17 | Rodapé escuro em 3 colunas + marca grande | Rodapé curto; repetir marca + 1 linha + Instagram | global |
| 18 | Botões: pílula preta sólida (primário), pílula clara com sombra (secundário), switch segmentado | Mesmos 3 tipos; também no admin para listas e ações | global, `admin/*` |
| 19 | Painéis em verde-acinzentado claro (`~#ECEEE8`) para sumário, sheets, faixa final | Usar um tom neutro equivalente como "superfície de apoio" | leitura, `/` |

### P3: o que o Switch-Lit não tem e o Korú precisa (encaixar no mesmo esqueleto)

| Necessidade | Onde encaixar sem quebrar a parcimônia |
|---|---|
| **Áudio** | Desktop: player compacto no topo do painel do sumário (play/pausa + progresso), sincronizado com o capítulo ativo. Mobile: 2ª pílula flutuante "Ouvir" que vira mini-player fixo na base. Detalhes técnicos em `04-audio-analytics-cms.md` |
| **Medir leitura (admin)** | As âncoras de capítulo/seção e a linha de progresso do sumário são os checkpoints naturais: registrar "abriu", "passou de cada seção", "chegou ao fim", "clicou em Próximo", "deu play". Painel em `admin/(protected)/` (nova aba de leitura) no estilo tabela do Switch-Lit |
| **Imersão** | Respiro grande entre seções (130–180px) já cria pausa; somar a cor do personagem nas bolinhas e capa, nunca no fundo do texto |
| **Bíblia (tom técnico)** | Mesmo esqueleto de leitura + sumário fixo, mas com tabelas; sem capa gradiente | `biblia/[parte]` |

### Não replicar
- Ausência de "próxima história" no fim.
- Navegação com 6 itens e "Sign Up" + "Log in" duplicados.
- "Back to Library" pequeno no topo (no Korú, o header já cumpre; no mobile, usar o gesto de voltar).
- Fichas demográficas em chips.
- Load More e ordenação por contagem de palavras (acervo pequeno).
- Itálico como estado ativo.

---

## 9. Resumo dos números para o design system

| Token | Valor observado |
|---|---|
| Fundo | `rgb(249,249,247)` |
| Texto | `#000` |
| Superfície de apoio | verde-acinzentado claro (~`#ECEEE8`) |
| Rodapé / menu mobile | `#1D1D1D` |
| Prosa desktop | serifa 25px / 34px, coluna ~746px |
| Prosa mobile | serifa 18px, margens 18px |
| Título obra | serifa 63px peso 500 |
| Rótulo seção | sans 15px caixa alta, tracking 2.2px, sublinhado |
| Header | 60px de altura, borda inferior preta 1px |
| Sumário | sticky `top: 74px`, cantos arredondados |
| Lista | 20 itens por lote, linhas ~55px com régua fina |
