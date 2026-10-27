# 05 · Identidade visual do Switch-Lit, extraída para o Korú

Fonte: https://switch-lit.com/library/, `/`, `/story/grievances/`, `/faq/`, `/about-collaborative-fiction-and-poetry/`
Coleta: 27/10/2026, via Playwright (getComputedStyle, document.fonts, CSSOM) + download do CSS de produção
(`/app/themes/switchlit/dist/css/main.css`, 91 KB, 898 regras) + análise de pixels das capas e da ilustração (Lottie).
Estúdio: direção de arte **Studio Airport** (Utrecht), ilustrações **Rob en Robin** (Breda), dev **September Digital**. Stack: WordPress + Swiper + lottie-player + lazysizes.

> A identidade "Arquivo" (Figma) está descartada. Este documento é a nova referência.

Screenshots e ativos de referência em `switch-lit-shots/`:
`library-desktop.png`, `library-mobile*.png`, `library-row-hover.png`, `library-card-hover.png`, `nav-mobile-open.png`,
`story-*.png`, `faq-desktop.png` (novo), `about-desktop-full.jpeg` (novo), `home-desktop-full.jpeg` (novo; trechos em branco são lazy-load),
`capa-exemplo-1..3.jpg` (capas originais 359×534), `ilustracao-livros-a/b.png` (raster da ilustração da Library, extraído do Lottie), `logo-switchlit.svg`.

---

## 1. Resumo da linguagem

| Traço | Como é feito no Switch-Lit |
|---|---|
| Fundo | Off-white quente `#F9F9F7` em todo o site. Superfícies secundárias em verde-cinza muito claro (`#EDF0E9`, `#F0F3EE`). |
| Texto | Preto puro `#000`. Não há cinza de texto no corpo; hierarquia vem de família, tamanho, caixa e tracking. |
| Linha | Fios de **1px preto** separam tudo (barra de nav, cabeçalho de seção, linhas de tabela). **2px preto** só no cabeçalho da tabela. Fios suaves de 1px `#D2DDD2` em UI secundária (FAQ, menus, botões cinza). |
| Botão primário | Bloco preto sólido, texto off-white, raio 3–6px, sem sombra. |
| Botão secundário | Pílula off-white com sombra curta (`0 2px 6px rgba(0,0,0,.2)`), ou chip verde-cinza com borda `#D2DDD2`. |
| Capas | JPEGs gerados por duas cores (uma por autor): faixas horizontais alternadas + elipse central desfocada com as cores invertidas + grão fino. Proporção 2:3, raio 6px. |
| Ilustração | Traço preto contínuo (~2px no tamanho de exibição), preenchimento chapado de 6–7 cores, sem gradiente, sombra de chão preta deslocada, perspectiva isométrica leve. Animada via Lottie (só pequenos movimentos, ex.: páginas folheando). |
| Movimento | Quase nada se move. Microinterações são **tipográficas**: o peso da fonte variável vai de 400 → 700 no hover (0,3s ease) e a nav inclina (`slnt` 0 → −14). Botões sobem 3–5px no hover (0,15s). |
| Marca de pessoa | Cada autor tem uma cor (`--color`) e aparece como **bolinha de 12px com borda 1px preta** ao lado do nome, no sumário, nos créditos. |

---

## 2. Tipografia

### 2.1 Famílias (todas self-hosted, woff2/woff, `font-display: swap`)

| Variável no site | Família | Fundição / licença | Pesos carregados | Uso |
|---|---|---|---|---|
| `--font-arizona-sans` | ABC Arizona Sans | Dinamo (paga) | 400, 400i, 500, 500i, 700 | UI, corpo de interface, nav, botões |
| `--font-arizona-sans-variable` | ABC Arizona Sans Variable | Dinamo (paga) | 200–700, eixos `wght` e `slnt` | nav (hover inclina), botões de auth, autores |
| `--font-arizona-mix` / `-variable` | ABC Arizona Mix | Dinamo (paga) | 400, 500, 500i; var 200–700 | **texto de leitura**, títulos de obra, títulos de card, FAQ |
| `--font-arizona-flare` | ABC Arizona Flare | Dinamo (paga) | 300, 400, 500 (700 sintético) | títulos de página em CAIXA ALTA ("SWITCH-LIT LIBRARY", "F A Q", "TEAM"), rodapé de história |
| `--font-arizona-text` | ABC Arizona Text Bold | Dinamo (paga) | 700 | só as setas ← → dos botões |
| `--font-camera-heavy` | ABC Camera Heavy | Dinamo (paga) | Heavy | logo-texto, títulos de seção da home ("Library", "Core values") |
| `--font-camera-plain` | ABC Camera Plain | Dinamo (paga) | Regular | (carregada, pouco usada) |
| `--font-courier-sans` | Courier Sans LL | Lineto (paga) | Regular | créditos/equipe, números de prompt |

Fallback declarado: nenhum (só o nome da família). O site depende 100% das fontes próprias.

### 2.2 Equivalentes livres recomendados (Google Fonts, com latin-ext para PT-BR)

| Papel | Original | Livre recomendada | Por quê |
|---|---|---|---|
| UI / sans | Arizona Sans | **Instrument Sans** (variável `wght` 400–700, `wdth`) | humanista, mesma cor de mancha; já está no projeto |
| Leitura / títulos de obra | Arizona Mix | **Newsreader** (variável `wght` 200–800, `opsz`) | serifa de leitura com eixo de peso para a microinteração 400→700 |
| Display caixa-alta | Arizona Flare | **Newsreader Display 500 + tracking** ou **Marcellus** | Flare é serifa "glífica" de remate sutil; Marcellus reproduz em caixa alta |
| Display pesado / logo | Camera Heavy | **Bricolage Grotesque 800** (opsz 96) | grotesca pesada com "ink traps" visíveis, mesmo peso de bloco |
| Mono (créditos) | Courier Sans LL | **DM Mono 400** | mono sem serifa, leve, tracking aberto |

Slant da nav: Instrument Sans não tem eixo `slnt`. Use `transform: skewX(-8deg)` com transição (anima suave) ou a itálica estática (troca seca, como no item ativo). Alternativa com eixo real: Roboto Flex (`slnt` −10…0), mas destoa no desenho.

### 2.3 Escala tipográfica (valores exatos do CSS; `html { font-size: 62.5% }` → 1rem = 10px)

| Papel | Família | Mobile (<768) | Desktop (≥768) | Peso | Caixa / tracking |
|---|---|---|---|---|---|
| Logo (SVG) | Camera Heavy | 164×22px, centralizado | 154×22px, à esquerda (16px) | — | — |
| Título de página (Library/FAQ) | Arizona Flare | 56px / lh 44px / ls .2px | 64px / lh 50px / ls .7px | 500 | UPPERCASE, centrado |
| Título de seção (home: "Library") | Camera Heavy | 48px / lh 40px | 67.6px / lh 50px / ls −.1px | Heavy | normal |
| Título da história | Arizona Mix | 38px / lh 36px | 63px / lh 60px / ls .1px | 500 | centrado |
| Nome do autor (página da história) | Arizona Sans | 16px / lh 22px / ls 2.5px | 25px / lh 34px / ls 4px | 700 | UPPERCASE |
| "written by" | Arizona Sans | 10px / lh 12px / ls 1px | 15px / lh 19px / ls 1.6px | 400 itálico | — |
| Nav | Arizona Sans Var | 22px / lh 27px (menu sheet) | 18px / lh 20px / ls .3px, gap 23px | 400 | ativo e hover: slnt −14 |
| Cabeçalho de seção pequeno (com linha) | Arizona Sans | 15px / lh 19px / ls .6px | idem | 700 | normal |
| **Corpo de leitura** (`.wysiwyg--story`) | Arizona Mix | **18px / lh 22px / ls .4px** | **25px / lh 34px / ls .4px** | 400 | — |
| Título de capítulo | Arizona Sans | 10px / lh 12px / ls 1.4px | 15px / lh 19px / ls 2.2px | 700 | UPPERCASE, sublinhado 1px preto |
| Indicador "Ch. 1" | Arizona Sans | inline com " •" | 15px, à esquerda fora da coluna (−100px), alinhado à direita | 400 | — |
| Título de card | Arizona Mix Var | 20px / lh 23px / ls .3px | 20px / lh 23px / ls .5px | 400 → 700 hover | — |
| Autor no card | Arizona Sans Var | 11px / lh 15px / ls .3px | idem | itálico; nome 400 → 700 hover | nome UPPERCASE ls 1px |
| Título na tabela | Arizona Mix Var | 20px / lh 26px / ls .5px, peso 700 | idem, 400 → 700 hover | — | — |
| Célula de tabela | Arizona Sans | — | 15px / lh 19px / ls .6px | 400 | — |
| Pergunta FAQ | Arizona Mix Var | 24px / lh 26px | 20px, wght 400 (aberto 500, hover 700) | — | — |
| Resposta FAQ | Arizona Sans → Mix | 15px / lh 19px | Mix 20px / lh 25px, max-width 664px | 400 | — |
| Título de sumário (TOC) | Arizona Flare | 18px / lh 19px / ls 4px | idem | 700 | UPPERCASE |
| Frase de rodapé da história | Arizona Flare | 24px / lh 25px | 28px / lh 30px | 300 | centrado |
| Botão | Arizona Sans | 13–15px / ls .4–.6px | 15px / ls .6px | 400–500 | — |
| Data / legenda | Arizona Sans | 11px / lh 12px / ls .6px | 15px / lh 19px | 400 | — |
| Créditos | Courier Sans | 13px / lh 18px / ls .8px | idem | 400 | nome UPPERCASE |
| Citação (home) | Arizona Mix | 13px / lh 17px / ls 2px | 20px / lh 25px / ls 2px, max 580px | 500 | centrado |

Observação: line-heights são **apertadas** em títulos (abaixo de 1.0 em display) e só "respiram" no corpo de leitura desktop (34/25 = 1.36). No mobile a leitura é 22/18 = 1.22, apertada demais para PT-BR longo; no Korú usar **1.5** no mobile.

---

## 3. Paleta (hex exatos)

### 3.1 Núcleo
| Token | Hex | Onde |
|---|---|---|
| paper | `#F9F9F7` | fundo do body, texto de botão preto, barra de nav mobile |
| paper/70 (blur) | `hsla(60,14%,97%,.7)` + `backdrop-filter: blur(9px)` | barra de nav desktop |
| ink | `#000000` | texto, fios, botão primário |
| ink-soft | `#1C1C1C` | rodapé, sheet do menu mobile |
| sage-50 | `#F0F3EE` / `#F1F4EF` | hover de linha de tabela, FAQ aberto, "carregar mais" |
| sage-100 | `#EDF0E9` / `#EEF1EA` | botões secundários, sumário, tooltip, rodapé da história |
| sage-200 (linha suave) | `#D2DDD2` | bordas de UI secundária; hover de botão secundário vira esse fundo |
| sage-overlay | `rgba(210,221,210,.8)` + `blur(2px)` | fundo atrás de sheets/menus mobile |
| sage-tint | `rgba(210,221,210,.2)` | item ativo da nav, faixa de créditos |
| chip | `#D0D3CE` | tags no tooltip de autor |
| muted | `#858585` | títulos secundários (Subrosa) |
| placeholder de capa | `#CCCCCC` | card sem imagem |

### 3.2 Cores da ilustração (extraídas dos pixels do Lottie)
`#E06861` coral-vermelho · `#578E80` verde-pinho · `#5491C9` azul · `#F7EB8B` amarelo · `#DA6580` rosa · `#E48365` laranja · `#67ACB8` azul-petróleo · `#EDD3E0` rosa-pálido · `#D6D6D6` cinza · `#FFFFFF` branco · contorno `#000000` / `#1D1D1B`.

### 3.3 Acentos de UI
`#31E992` verde (toggle ligado; fundo `#DBFCE6`) · pontos de animação: `#BED4FB`, `#EDFE5E`, `#10B5FF`, `#FF634F`.
Cores de autor (exemplos): `#FF9EDA`, `#7A4664`, `#E9CFFF`, `#7C00CF`, `#FF42D0`, `#FBFF00`. São livres e escolhidas pelo autor.

### 3.4 Estados
- Hover de botão preto: não muda cor; o botão **sobe** (`translateY(-3px)` nav, `-5px` CTAs) em .15s ease.
- Hover de botão secundário (sage): fundo `#EDF0E9` → `#D2DDD2`, borda → `#D2DDD2`, .15s.
- Hover de pílula CTA: sombra `0 2px 6px rgba(0,0,0,.2)` → `.4`, .3s.
- Hover de linha de lista: fundo `#F0F3EE` + título 400 → 700.
- Desabilitado (seta do carrossel): glifo com `opacity:.25`.
- Foco: só `:focus-visible` (o site zera `outline` em `:focus:not(:focus-visible)` e reaproveita o estilo de hover). **No Korú, adicionar outline 2px preto offset 2px**: o original não tem anel de foco visível.
- Todos os hovers estão dentro de `@media (hover:hover) and (pointer:fine)`: no toque não há hover grudado.

---

## 4. Espaço, grid, forma

| Item | Valor |
|---|---|
| Grid | `.main-grid`: 24 colunas `1fr`, gap 10px, padding lateral 20px, `max-width: 1440px` (a partir de 576px). Abaixo: bloco simples com padding 18px. |
| Gutter mobile | 18px (algumas seções 10–12px) |
| Coluna de leitura | história em `grid-column: 3/17` (768) e `4/17` (992) → ~13 col ≈ 760px; sumário fixo em `18/25` |
| Coluna de texto institucional | `3/23` (576) → `7/20` (992) ≈ 750px |
| Altura da barra de nav | 53px, fixa, `border-bottom: 1px #000`; `body { padding-top: 53px }` |
| Espaço entre seções | 80–90px mobile, 160px desktop |
| Topo de página de texto | 66px mobile, 132px desktop; história: 180px desktop |
| Fim de capítulo | 83px mobile, 123px desktop |
| Raios | 3px (botão de auth desktop), **6px** (botões, capas), **12px** (painéis, sumário, FAQ aberto, cards de valor), 15–24px (pílulas), 24px (topo do sheet mobile), 50% (bolinhas) |
| Bordas | 1px `#000` (estrutura), 2px `#000` (cabeçalho de tabela), 1px `#D2DDD2` (UI suave) |
| Sombras | `0 2px 6px rgba(0,0,0,.2)` pílula; `0 1px 3px rgba(0,0,0,.3)` botão flutuante/filtro; `0 0 6px rgba(0,0,0,.4)` sheet |
| Breakpoints | 576 / 768 / 992 / 1200 / 1440 (Bootstrap-like). 768 é o principal (129 regras) |

---

## 5. Ilustração e capas

### 5.1 Ilustração (Rob en Robin)
- Formato: Lottie (`lottie-player`, 4243×1599, 30fps, 12 frames em loop); os objetos são **PNG raster** embutidos, e só o leque de páginas é vetor animado (stroke 4.24 no canvas de 4243px ≈ **2px na tela**).
- Estilo: contorno preto uniforme, cantos arredondados, preenchimentos **chapados** (zero gradiente, zero textura), uma face clara (branco) por objeto para dar volume, **sombra de chão preta sólida** deslocada para baixo-direita, perspectiva 3/4 isométrica, objetos cotidianos (livros, máquina de escrever, rosa).
- Uso: um único "herói" por página, centralizado, ~868px de largura máx., padding-bottom 37,6% (proporção 2.66:1). Nunca decorativo em excesso: no máximo uma ilustração por tela.

### 5.2 Capas granuladas (como são)
- São **JPEG estáticos** (359×534, 5–11 KB), gerados por obra, não CSS nem canvas no cliente.
- Composição medida nos pixels (capa rosa/verde): **6 faixas horizontais** de mesma altura alternando cor A / cor B; no centro, uma **elipse vertical** (~55% da largura, ~70% da altura) com as faixas **invertidas** e borda muito desfocada (~40px); grão monocromático fino por cima. As duas cores são as cores dos dois autores: a capa *é* a troca ("switch") entre eles.
- Variações observadas: faixas mais finas (10+), meia-elipse, círculo deslocado para a direita, faixas verticais curtas. Sempre 2 cores, sempre desfoque + grão.

---

## 6. Microinterações e movimento

| Interação | Valor exato |
|---|---|
| Título de card / linha / FAQ / sumário no hover | `font-variation-settings: "wght" 400 → 700`, `transition: font-variation-settings .3s ease` |
| Link da nav no hover / ativo | `"slnt" 0 → -14`, .3s ease; ativo também ganha chip `rgba(210,221,210,.2)` + borda 1px `#D2DDD2`, raio 6px, sangria −12px/−5px |
| Botões preto (Sign up, CTAs) | `transform: translateY(-3px | -5px)`, .15s ease |
| Linha da tabela | `background-color .15s ease` → `#F0F3EE` |
| Botões sage | `opacity/background/border .15s` |
| FAQ | painel `#F0F3EE` com borda e raio 12px aparece em `opacity .3s`; a linha de baixo encolhe 10px de cada lado (`left/right .3s`); triângulo CSS 10×5px gira 180° em .15s |
| Hambúrguer → X | linhas convergem (`translateY ±7px`, .2s) e depois giram ±45° (.2s com delay .2s) |
| Menu mobile / filtros / sumário | sheet entra de baixo (`translateY(100%) → 0`) + overlay sage com blur 2px; `opacity/visibility .15s` |
| Barra de progresso de leitura | 2px, trilho `#D2DDD2`, preenchimento preto `width: var(--p)` |
| "Carregar mais" | última linha da lista com `opacity:.2`; pílula de 60px sobreposta na borda inferior; texto `opacity .25 → 1` no hover |
| Carrossel | Swiper, `speed: 300`, `spaceBetween: 10`, slidesPerView 4 (≥992) / 2 (576–991); mobile com "espiada" (`padding-left 12px; padding-right 62px`, `overflow: visible`) |
| Easing | sempre `ease`; durações 150 / 200 / 300ms; nada acima de 800ms |

---

## 7. Comportamento mobile

- **Barra**: 53px, hambúrguer à esquerda (chip 29px sage, borda `#D2DDD2`, raio 6px), logo centralizado, botão preto "Log in" (pílula raio 15px, 28px de altura) à direita.
- **Menu**: sheet preto `#1C1C1C` vindo de baixo, `top: 134px`, raio superior 24px, links 22px centralizados empilhados, item ativo marcado por **duas bolinhas brancas de 12px** nas laterais; frase-tagline em Flare 24px no topo; rodapé legal 11px.
- **Página da história**: capa sangra a tela (−18px), vem antes do título; sumário e autores viram **botões flutuantes** (41px, sage, sombra curta) fixos no canto inferior direito (18px), que abrem painéis de baixo com raio 12px.
- **Biblioteca**: tabela perde colunas 3 e 4 (fica autor + título); filtros viram painel inferior via botão flutuante sticky.
- **Carrossel**: 1 card + espiada do próximo; setas somem (swipe), CTA "ver todos" aparece embaixo.

---

## 8. Tokens para o Korú (Tailwind v4, `app/globals.css`)

Adaptação: mantém a estrutura do Switch-Lit (papel claro, tinta preta, fios 1px, sage como superfície) e troca o acento verde por cores de Korú nos únicos lugares que pedem cor (capas, bolinhas de personagem, ilustração). O sage `#D2DDD2` vira um lilás-cinza frio, em diálogo com o Bomi Veh, sem perder a neutralidade.

```css
@import "tailwindcss";

@theme {
  /* Tipografia */
  --font-sans: "Instrument Sans", system-ui, sans-serif;          /* Arizona Sans */
  --font-serif: "Newsreader", Georgia, serif;                       /* Arizona Mix: leitura e títulos de obra */
  --font-display: "Bricolage Grotesque", "Instrument Sans", sans-serif; /* Camera Heavy: logo e seções */
  --font-caps: "Marcellus", "Newsreader", serif;                    /* Arizona Flare: títulos CAIXA ALTA */
  --font-mono: "DM Mono", ui-monospace, monospace;                  /* Courier Sans: créditos */

  /* Cor: núcleo idêntico ao Switch-Lit */
  --color-paper: #F9F9F7;
  --color-ink: #000000;
  --color-ink-soft: #1C1C1C;
  --color-muted: #858585;

  /* Superfícies (sage do original; opção Korú comentada) */
  --color-mist-50: #F0F3EE;   /* Korú: #F2F1F5 */
  --color-mist-100: #EDF0E9;  /* Korú: #ECEAF1 */
  --color-mist-200: #D2DDD2;  /* Korú: #D6D3E0 */
  --color-chip: #D0D3CE;

  /* Cores-assinatura de Korú (bolinhas, capas, ilustração), chapadas */
  --color-oru: #E8B64C;        /* luz Oru, teto dourado */
  --color-temu: #B7A6E0;       /* luz Temu, lilás-frio */
  --color-bomi: #C9B8F2;       /* Bomi Veh vivo */
  --color-solido: #4A4458;     /* Bomi Veh solidificado / Onkweri */
  --color-cinza: #A7A6A9;      /* cinza permanente */
  --color-azulfrio: #8FC3E6;   /* azul-frio (Amara, Temiku) */
  --color-coral: #E06861;      /* herdadas da ilustração original */
  --color-pinho: #578E80;
  --color-amarelo: #F7EB8B;

  /* Raios */
  --radius-xs: 3px;
  --radius-sm: 6px;
  --radius-md: 12px;
  --radius-pill: 24px;

  /* Sombras */
  --shadow-pill: 0 2px 6px 0 rgb(0 0 0 / .2);
  --shadow-pill-hover: 0 2px 6px 0 rgb(0 0 0 / .4);
  --shadow-float: 0 1px 3px 0 rgb(0 0 0 / .3);
  --shadow-sheet: 0 0 6px 0 rgb(0 0 0 / .4);

  /* Movimento */
  --ease-site: ease;
  --duration-fast: 150ms;
  --duration-base: 300ms;

  /* Breakpoints (iguais ao original) */
  --breakpoint-sm: 576px;
  --breakpoint-md: 768px;
  --breakpoint-lg: 992px;
  --breakpoint-xl: 1200px;
  --breakpoint-2xl: 1440px;

  /* Tamanhos tipográficos nomeados (px exatos do original) */
  --text-caption: 11px;  --text-caption--line-height: 12px;
  --text-ui: 15px;       --text-ui--line-height: 19px;
  --text-card: 20px;     --text-card--line-height: 23px;
  --text-read: 18px;     --text-read--line-height: 27px;   /* original 22px; Korú 1.5 */
  --text-read-lg: 25px;  --text-read-lg--line-height: 34px;
  --text-title: 38px;    --text-title--line-height: 36px;
  --text-title-lg: 63px; --text-title-lg--line-height: 60px;
  --text-caps: 56px;     --text-caps--line-height: 44px;
  --text-caps-lg: 64px;  --text-caps-lg--line-height: 50px;
  --text-section: 48px;  --text-section--line-height: 40px;
  --text-section-lg: 68px; --text-section-lg--line-height: 50px;
}

:root {
  --nav-h: 53px;
  --gutter: 18px;
  --grid-max: 1440px;
  --line: 1px solid var(--color-ink);
  --line-soft: 1px solid var(--color-mist-200);
}

html { -webkit-font-smoothing: antialiased; }
body { background: var(--color-paper); color: var(--color-ink); font-family: var(--font-sans); padding-top: var(--nav-h); }

/* Microinteração-assinatura: peso que acende */
.wght-hover { font-variation-settings: "wght" 400; transition: font-variation-settings var(--duration-base) ease; }
@media (hover: hover) and (pointer: fine) {
  .group:hover .wght-hover, .wght-hover:hover { font-variation-settings: "wght" 700; }
}
:focus-visible { outline: 2px solid var(--color-ink); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { * { transition-duration: 0ms !important; animation: none !important; } }

/* Grid de 24 colunas */
.main-grid { padding-inline: var(--gutter); }
@media (min-width: 576px) {
  .main-grid { display: grid; grid-template-columns: repeat(24, 1fr); column-gap: 10px; max-width: var(--grid-max); margin-inline: auto; padding-inline: 20px; }
}
```

Fontes via `next/font/google`: `Instrument_Sans({ axes: ["wdth"] })`, `Newsreader({ axes: ["opsz"], style: ["normal","italic"] })`, `Bricolage_Grotesque({ weight: "800" })`, `Marcellus({ weight: "400" })`, `DM_Mono({ weight: "400" })`. Todas com `subsets: ["latin","latin-ext"]`, `display: "swap"`.

---

## 9. Especificação de componentes

### 9.1 Nav (barra superior)
- `fixed top-0 inset-x-0 h-[53px] border-b border-ink z-50`. Mobile: fundo `paper` sólido. Desktop: `bg-paper/70 backdrop-blur-[9px]`.
- Desktop: logo à esquerda (left 16px, 154×22), links centralizados (Instrument Sans 18px, ls .3px, gap 23px), à direita um único botão preto ("Entrar") + link texto. Item ativo: itálico + chip `mist-200/20` com borda `mist-200`, raio 6px, sangria `-inset-x-3 -inset-y-[5px]`. Hover: itálico (skewX −8deg, .3s).
- Mobile: hambúrguer à esquerda (29px, chip mist, raio 6), logo central, botão preto pílula (28px, raio 15px, 13px/500) à direita.
- Menu mobile: sheet `bg-ink-soft text-paper rounded-t-[24px] shadow-sheet`, entra de baixo (`translate-y-full → 0`, 300ms ease) sobre overlay `mist-200/80 backdrop-blur-[2px]`. Links 22px centralizados, ativo com bolinhas brancas 12px nas laterais.
- **Korú (parcimônia):** no máximo 4 links: *Livro*, *Contos*, *Mundo* (bíblia + personagens + galeria), *Perguntar* (conversar/perguntas). Workflow e briefing ficam fora da nav do leitor.

### 9.2 Botão primário
`inline-flex items-center justify-center h-12 px-[19px] bg-ink text-paper rounded-[6px] font-sans text-[15px] font-medium leading-none` · hover: `-translate-y-[5px]` (150ms ease) · sem sombra · foco: outline 2px.
Variante compacta (nav): `h-7 px-2.5 text-[13px] rounded-[15px] md:rounded-[3px] md:text-[15px] tracking-[.06em]`.

### 9.3 Botão secundário (dois tipos)
- **Pílula CTA**: `h-12 px-[29px] rounded-[24px] bg-paper shadow-pill hover:shadow-pill-hover transition-shadow duration-300` + ícone de traço 8px à direita.
- **Chip sage** (voltar, ver todos, setas): `h-8 px-[13px] rounded-[6px] bg-mist-100 border border-mist-200 text-[13–15px] tracking-[.06em] hover:bg-mist-200` (150ms).

### 9.4 Card de história (capa)
```
<a class="group block text-ink">
  <div class="relative aspect-[2/3] rounded-[6px] overflow-hidden mb-1.5"> <CapaGranulada slug cores/> </div>
  <h3 class="font-serif text-[20px] leading-[23px] tracking-[.05em] wght-hover mb-1.5">Título</h3>
  <p class="text-[11px] leading-[15px] italic tracking-[.03em]">
     de <span class="not-italic uppercase tracking-[.1em] wght-hover">Amara</span>
     <span class="inline-block size-3 rounded-full border border-ink align-[-2px]" style="background:var(--cor)"></span>
  </p>
</a>
```
Sem sombra, sem borda, sem zoom de imagem. O único sinal de hover é o peso do texto.

### 9.5 Linha de lista (biblioteca/índice)
- `<table>` ou grid: cabeçalho `text-[15px] font-bold tracking-[.06em] border-b-2 border-ink pb-1.5`.
- Célula: `py-3.5 border-b border-ink`; título em serif 20/26 (mobile peso 700 fixo; desktop 400 → 700 no hover); linha inteira `hover:bg-mist-50` (150ms) e clicável.
- Mobile: só 2 colunas (título + personagem). Korú: título, personagem (bolinha), tempo de leitura/áudio em desktop.
- "Carregar mais": última linha a 20% de opacidade + pílula 60px `rounded-[33px] bg-mist-50 border-mist-200` sobreposta (−30px).

### 9.6 Cabeçalho de seção com linha
```
<header class="flex items-end border-b border-ink pb-3 mb-2.5 sm:pb-[15px]">
  <h2 class="relative -bottom-2 text-[15px] font-bold tracking-[.06em] leading-[19px]">Contos em destaque</h2>
  <div class="ml-auto hidden md:flex gap-2.5"><BotaoSeta dir="←"/><BotaoSeta dir="→"/></div>
</header>
```
Variante grande (home): título em `font-display` 48/40 → 68/50, mesma linha 1px embaixo, `pb-3 sm:pb-5`.

### 9.7 Carrossel com setas
- Scroll-snap nativo (sem Swiper): `flex gap-2.5 overflow-x-auto snap-x snap-mandatory`, slides `snap-start shrink-0 basis-[calc((100%-30px)/4)]` (≥992), `basis-[calc((100%-10px)/2)]` (576–991), mobile `basis-[78%]` com `pl-3 pr-[62px]` (espiada).
- Desktop: o carrossel começa na coluna 2 e sangra pela direita (`overflow: visible` no contêiner pai).
- Setas: chips 35×32 (`bg-mist-100 border-mist-200 rounded-[6px]`), glifo ← → em serif bold 20px; desabilitada = glifo `opacity-25`. Rolagem `scrollBy({left: ±largura do slide + 10, behavior: "smooth"})`.
- Mobile: sem setas; CTA "Ver todos" centralizado abaixo (margin-top 30px).

### 9.8 Página de leitura
- Topo: título serif 500, 38/36 → 63/60, centrado, mb 35–40px; autor/personagem: "por" itálico 10–15px + nome CAIXA ALTA bold tracking 2.5–4px; bolinhas de cor; mb 76 → 137px.
- Capa 68% de proporção (paisagem), sangrando no mobile, antes do título.
- Corpo: `font-serif text-read md:text-read-lg`, coluna `grid-column 4/17` (≈720–760px), parágrafos com margem inferior = line-height.
- Capítulo: título CAIXA ALTA 10 → 15px bold, tracking .14–.22em, sublinhado 1px preto (border-bottom, inline-block); no desktop o número "Cap. 1" fica pendurado na margem esquerda (−100px). Espaço entre capítulos 83 → 123px. Capitular opcional (o original prevê `initial-letter`).
- Lateral desktop (`18/25`, sticky top 74px): painel sumário `bg-mist-100 border-mist-200 rounded-[12px] p-[12px_20px_10px]`, título CAIXA ALTA serif 18px tracking 4px, barra de progresso 2px (trilho mist-200, preenchimento ink), itens 15px com fio `mist-200`, ativo em 700 + bolinha da cor.
- Mobile: botões flutuantes 41px no canto inferior direito (sumário, áudio) abrem painel de baixo.
- Fim: fio preto grosso de 6px × 52–90px, data 11 → 15px; depois faixa `bg-mist-100 border-t border-mist-200` com frase em caps-serif 300 24 → 28px e no máximo 2 botões ("Próximo conto" primário + "Voltar ao índice" chip).
- **Áudio (Korú):** o player mora no mesmo painel do sumário (desktop) e num terceiro botão flutuante no mobile: play/pause em botão preto 41px, barra de 2px igual à de progresso, velocidade em chip. Nada de waveform colorida; o player obedece à mesma economia.

### 9.9 FAQ / acordeão (perguntas ao mundo)
Itens separados por fio 1px `mist-200`; pergunta serif 24 → 20px (wght 400, aberto 500, hover 700); triângulo CSS 10×5 à direita (gira 180°, 150ms); aberto: painel `mist-50` com borda `mist-200` raio 12 (opacity 300ms); resposta serif 20/25, max 664px alinhada à direita, com rótulo pendurado à esquerda em desktop.

### 9.10 Bolinha de personagem
`size-3 rounded-full border border-ink` com `background: var(--cor)` (8px no mobile em listas densas). Substitui avatar e legenda de cor em todo o site. Tooltip desktop: `bg-mist-100 border-mist-200 rounded-[12px] min-w-[400px]` com nome, origem e tags (chips `#D0D3CE` raio 16).

### 9.11 Rodapé
`bg-ink-soft text-paper`, 3 colunas de links 15px à esquerda, monograma + tagline centralizados (Flare 24px), botões-chip `rgba(210,221,210,.2)` com texto `#D2DDD2/70` à direita. No Korú: 1 linha de links + monograma, sem newsletter se não houver.

---

## 10. Capas granuladas determinísticas para o Korú

Regra: cada obra recebe **duas cores** do universo (ex.: conto de Amara = `azulfrio` + `solido`; Oruku = `azulfrio` + `paper`; Temiku = `azulfrio` + `bomi`; capítulos do livro = `oru` + `temu`, alternando pela era). A composição (número de faixas, forma e posição da elipse, desfoque) sai de um hash do slug: a mesma obra gera sempre a mesma capa, sem upload de imagem.

Adaptação ao mundo: **a luz vem de cima** (teto do Akwu). Por isso a faixa superior é sempre a cor mais clara e há um véu claro de cima para baixo; nunca brilho subindo do chão.

```tsx
// components/capa-granulada.tsx  (Server Component, SVG puro, ~1 KB por capa)
function hash(s: string) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed: number) { return () => ((seed = Math.imul(seed ^ (seed >>> 15), 2246822507) >>> 0) / 2 ** 32); }

export function CapaGranulada({ slug, a, b }: { slug: string; a: string; b: string }) {
  const r = rng(hash(slug));
  const W = 200, H = 300;
  const n = [5, 6, 7, 9][Math.floor(r() * 4)];           // nº de faixas
  const band = H / n;
  const cx = W * (0.35 + r() * 0.3), cy = H * (0.4 + r() * 0.2);
  const rx = W * (0.25 + r() * 0.15), ry = H * (0.25 + r() * 0.15);
  const blur = 10 + r() * 14;
  const id = `c${hash(slug).toString(36)}`;
  const bands = (x: string, y: string) => Array.from({ length: n }, (_, i) =>
    <rect key={i} x="0" y={i * band} width={W} height={band + 0.5} fill={i % 2 ? y : x} />);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden>
      <defs>
        <filter id={`${id}b`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={blur} /></filter>
        <mask id={`${id}m`}><ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#fff" filter={`url(#${id}b)`} /></mask>
        <filter id={`${id}g`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={hash(slug) % 997} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer><feFuncA type="linear" slope="0.18" /></feComponentTransfer>
        </filter>
        <linearGradient id={`${id}l`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".22" /><stop offset=".6" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      {bands(a, b)}
      <g mask={`url(#${id}m)`}>{bands(b, a)}</g>
      <rect width={W} height={H} fill={`url(#${id}l)`} />        {/* luz do teto */}
      <rect width={W} height={H} filter={`url(#${id}g)`} style={{ mixBlendMode: "multiply" }} />
    </svg>
  );
}
```

Notas:
- Grão: `feTurbulence` dessaturado a 18% de alfa em `multiply` reproduz o grão fino das capas originais. Se pesar em listas longas (muitos filtros na tela), gere uma vez um PNG de ruído 256×256 (`public/grain.png`) e aplique como `background-image` repetido com `mix-blend-mode: multiply; opacity: .25` sobre o SVG sem o filtro de grão.
- Para redes sociais e `og:image`, o mesmo componente roda em `next/og` (`ImageResponse`) a 1080×1350 / 1080×1920: capa + título serif + bolinhas, fundo `paper`, fio 1px preto. Assim os templates sociais herdam a identidade sem Figma.
- Variante "dissolução" (só para Amara / azul-frio): substitua a elipse por um círculo de borda mais desfocada (`blur` × 1,6) e baixe o contraste entre `a` e `b`, ecoando o círculo azul-frio no Bomi Veh.

---

## 11. Ilustração-assinatura para Korú

Mesmo método da Rob en Robin, outro assunto. Uma ilustração por página-mãe (Início, Livro, Contos, Mundo), cada uma mostrando um objeto ou criatura do Akwu.

**Regras de desenho**
1. Contorno preto `#000` único, 2px no tamanho de exibição (no SVG-fonte: `stroke-width` proporcional, `stroke-linejoin: round`, `vector-effect: non-scaling-stroke`).
2. Preenchimentos **chapados** só da paleta (§8: oru, temu, bomi, solido, azulfrio, coral, pinho, amarelo, branco, cinza `#D6D6D6`). Sem gradiente, sem textura (o grão é só das capas).
3. Volume por face: uma face branca ou clara + uma face na cor; nada de sombreado.
4. Sombra de chão: forma preta sólida deslocada 4–6px para baixo-direita, como no original.
5. Perspectiva 3/4 leve, objetos com cantos arredondados, um pouco "macios".
6. A luz, quando aparece, desce do topo: feixes ou faixas verticais vindas do teto do Akwu; o Bomi Veh no chão é uma mancha lilás horizontal, nunca um brilho apontando para cima.

**Morfologia (inviolável)**: Azuri e Onkweri são **quadrúpedes com chifres**, sem mãos. Contato pela testa ou pelo focinho. Marcas de Isilo-Ori na testa e nas bordas dos olhos. Temiku também quadrúpede (patas, cascos, flancos, pescoço, testa, focinho), com veios azul-frio. Oruku nunca aparece: só o rastro azul-frio.

**Composições sugeridas**
- *Início*: dois quadrúpedes de chifres encostando as testas, sob um recorte de teto do Akwu de onde descem faixas oru (douradas) e temu (lilás); no chão, mancha horizontal de Bomi Veh.
- *Livro*: uma pilha de "placas" de Bomi Veh solidificado (como os livros empilhados do original), uma delas aberta em leque, com as páginas em lilás.
- *Contos*: sete pedras-memória em fila, cada uma na cor de um personagem (as mesmas cores das bolinhas).
- *Mundo*: corte isométrico do Akwu: teto, Ariku filtrando a luz para os lados, chão com Bomi Veh.

**Prompt-base para geração (frente/perfil/costa quando for personagem):**
"flat vector illustration, uniform 2px black outline, rounded shapes, solid flat fills only (no gradient, no texture), palette: #F9F9F7 background, #C9B8F2, #8FC3E6, #E8B64C, #4A4458, #E06861, #578E80, white faces for volume, solid black offset floor shadow down-right, 3/4 isometric view, editorial children's-book clarity, a horned quadruped creature with no hands, touching foreheads, light falling from the ceiling, isolated on off-white".
Depois de gerar: vetorizar, limpar a paleta para os hex exatos e exportar SVG. Movimento opcional com Lottie ou CSS em 1–2 elementos (ex.: faixas de luz oscilando de opacidade em 4s), respeitando `prefers-reduced-motion`.

---

## 12. Parcimônia: o que o Switch-Lit já ensina

- Uma cor de acento por pessoa, e mais nenhuma na interface. Toda a UI é preto sobre papel.
- Hover não cria elementos novos: só muda peso, inclinação ou fundo.
- Nenhum número exposto na leitura (contagem de palavras só na tabela desktop; no mobile some).
- Ferramentas de leitura (sumário, autores) ficam escondidas no mobile atrás de **um** botão flutuante cada.
- Fim de história: uma frase e dois botões.
- No Korú, o mesmo vale para o áudio e o painel admin: analytics no admin com os mesmos componentes (linha de lista, fio 1px, bolinhas), sem gráficos coloridos; números grandes em `font-display` só onde importam (leitores hoje, leituras concluídas).
