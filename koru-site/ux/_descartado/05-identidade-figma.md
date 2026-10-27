# 05 · Identidade visual v2 "Arquivo" (Figma + implementação de referência)

Data: 2026-10-27 · Arquivo Figma `NIqrlNgrPYfFQeNfPvuDJO`

## 0. Estado do arquivo Figma (achado crítico)

O Figma MCP funcionou: `create_session`, `get_metadata` e `use_figma` (só leitura) responderam sem erro. O conteúdo do arquivo, porém, não bate com a memória do projeto:

| Esperado (memória) | Encontrado no Figma |
|---|---|
| Página "03 · Arquivo · Identidade" | Só existe **uma** página: `10:127` "01 · Arquivo · Identidade" |
| Páginas "Antigo · 01/02" (v1 teal + 14 templates sociais) | **Não existem**, porque foram apagadas |
| 9 componentes na página | Página **vazia** (0 nós). `get_metadata` devolve só o canvas |
| Variáveis "Arquivo · Cor" | **Existem**: 24 variáveis, modo "Mesa" |
| Estilos de texto "Arquivo/…" | **Existem**: 9 estilos |
| v1 "Korú · Cor" | Ainda existe: 25 variáveis, modo "Padrão", mais 9 estilos "Korú/…" (legado) |

Consequências:
- Os screenshots `get_screenshot` dos componentes ficaram impossíveis, porque não há nós no Figma.
- Os PNGs em `koru-site/ux/figma/` foram renderizados a partir do CSS/SVG exato do site "Arquivo de Korú" (`template.html`). Essa é a única implementação viva dos componentes. Fiz isso com Playwright em 2x (`scale: device`).
- **Templates sociais**: não existem mais no Figma. Precisam ser criados do zero na v2 (ver §8).
- Variáveis e estilos de texto são a **fonte autoritativa**. Os componentes passam a ter como fonte o `template.html`.

Arquivos de referência:
- CSS/JS dos componentes: `C:/Users/THAIST~1/AppData/Local/Temp/claude/C--Users-THAIS-TEOFILO-Desktop-Worldbuilding---Kor-/b9f4c18e-cfbf-4e7a-abe1-19eab1df1c72/scratchpad/koru-imersivo/template.html` (linhas 8–243 CSS; 329–333 SVGs).
- Página-espécime gerada: mesma pasta, `specimen.html`.

---

## 1. Cores · coleção "Arquivo · Cor" (modo "Mesa")

Tema único, **escuro** (a mesa). As folhas de papel são claras sobre ela.

| Variável Figma | Hex | Token CSS no site | Uso |
|---|---|---|---|
| base/mesa | `#191919` | `--dark` | Fundo global (a mesa); texto sobre papel |
| base/luz | `#FDFAF7` | `--light` | Texto sobre a mesa e sobre pastas escuras |
| base/cinza | `#787A7F` | `--gray` | Texto secundário (lede, kicker, meta) |
| base/folha | `#FFFCF9` | `--sheet` | Folha da ficha (papel) |
| base/margem | `#B8B3AE` | `--rule` | Fios, margem dos furos, divisórias, bordas de input |
| acao/amarelo | `#FFE927` | `--yellow` | **Reservado à ação de avançar** (Próximo), foco, link de edição |
| acao/vermelho | `#DB0505` | `--red` | Ficha de áudio, tocador, badge "publicado", erro |
| acao/azul | `#1E4BD7` | `--blue` | Ação secundária |
| nota/amarelo | `#F5D96B` | `--n-yellow` | Nota rasgada 1 |
| nota/rosa | `#E79BA5` | `--n-pink` | Nota rasgada 2 |
| nota/azul | `#86A9EE` | `--n-blue` | Nota rasgada 3 |
| nota/creme | `#F6F1E4` | `--n-cream` | Nota rasgada 4; rodapé |
| pasta/roxo | `#581E70` | K.purple | texto `#FDFAF7` |
| pasta/amarelo | `#FFE927` | K.yellow | texto `#191919` |
| pasta/rosa | `#E0688F` | K.pink | texto `#191919` |
| pasta/verde | `#0C7866` | K.teal | texto `#FDFAF7` (também cor de "ok") |
| pasta/azul | `#1E4BD7` | K.blue | texto `#FDFAF7` |
| pasta/vermelho | `#D41F1F` | K.red | texto `#FDFAF7` |
| pasta/laranja | `#EE5A1C` | K.orange | texto `#191919` |
| pasta/terra | `#6B3A1E` | K.brown | texto `#FDFAF7` |
| pasta/preto | `#0D0D0D` | K.black | texto `#FDFAF7` |
| pasta/ceu | `#86A9EE` | K.sky | texto `#191919` |
| pasta/creme | `#F6F1E4` | K.cream | texto `#191919` |
| pasta/mata | `#2E7D32` | K.green | texto `#FDFAF7` |

Cores auxiliares, só no código: linha `rgba(255,255,255,.1)` (`--line`), clipe `#8C939A` (dourado `#C9A227` na variante foto), lápis `#4A4A4A`, mancha de café `rgba(122,74,28,.22)`, texto de ajuda `#55575C`.

### Mapa semântico de pastas (do site, reutilizável no koru-viewer)
- **Bíblia**: cosmologia=roxo · luz=amarelo · bomi-veh=rosa · espécies=verde · personagens=azul · acordos=vermelho · geografia=laranja · cultura=terra · eras=preto.
- **Personagem/conto**: amara=mata · oruku=azul · beku=preto · obaru=terra · kemdi=roxo · temi=laranja · orike=vermelho · temiku=céu · kairo=creme.
- **Capítulos (ciclo)**: vermelho, preto, azul, amarelo, verde, roxo, laranja, rosa, mata, terra, céu, vermelho, creme (I a XII + epílogo).

### Coleção legada "Korú · Cor" (v1, NÃO usar; a autora mandou esquecer)
base/creme `#F7F2E6`, base/una `#090E17`, base/papel `#FFFDF7`; marca/iara `#0B6377`, alva `#77C5D5`, orvalho `#DEF7F9`, mare `#92DCE2`, jala `#35BDC8`, mara `#2CA0AB`, omi `#1A6872`, pego `#114F56`, ibu `#0B363C`; terra/barro `#8B3D17`, mel `#9B6C22`, mata `#707C36`, jambo `#BF505C`, brasa `#DD560D`, urucum `#C72211`; mundo/oru `#D9A441`, temu `#9C8FBF`, azul-frio `#C9DFEA`, bomi-veh `#C98BB0`, carvao `#211B26`, ariku `#7A1F22`, musgo `#5E6B3A`.
As cores "mundo/*" (oru, temu, azul-frio, bomi-veh) codificam a física de Korú e podem voltar como **acentos de conteúdo** (por exemplo, o estado do Bomi Veh), nunca como cor de UI. Isso é uma sugestão, não uma decisão.

---

## 2. Tipografia · estilos "Arquivo/…" (Figma)

| Estilo | Família | Peso | Tamanho | Line-height | Letter-spacing | Caixa |
|---|---|---|---|---|---|---|
| Arquivo/Carimbo XL | Barlow Condensed | Bold 700 | 120 | 86% | 0 | ALTA |
| Arquivo/Carimbo L | Barlow Condensed | Bold 700 | 80 | 88% | 0 | ALTA |
| Arquivo/Carimbo M | Barlow Condensed | Bold 700 | 32 | 95% | 0 | ALTA |
| Arquivo/Ensaio | Newsreader | Regular 400 | 24 | 140% | 0 | original |
| Arquivo/Aba | Newsreader | Regular 400 | 26 | 100% | 0 | original |
| Arquivo/Nome | Newsreader | Regular 400 | 20 | 110% | 0 | original |
| Arquivo/Ficha | IBM Plex Mono | Regular 400 | 16 | 140% | 0 | original |
| Arquivo/Ficha rótulo | IBM Plex Mono | Bold 700 | 16 | 140% | 0 | original |
| Arquivo/Legenda | IBM Plex Mono | Regular 400 | 14 | 140% | 0 | original |

Papéis: **Carimbo** (Barlow) = títulos, nomes de gaveta e de nota, logo. **Newsreader** = voz autoral (ensaio, conto, abas, nomes). **Plex Mono** = registro datilografado (fichas, rótulos, nav, botões, metadados).

Escala fluida usada no site (CSS):
- Hero home h1: `clamp(4rem, 2.25rem + 7vw, 10rem)`, lh .86
- Título de pasta: `clamp(3.25rem, 2.25rem + 5.833vw, 7.5rem)`
- Próxima pasta h2: `clamp(2.66rem, 2rem + 3vw, 5rem)`
- Rodapé big: `clamp(44px, 6vw, 88px)`
- Ensaio: `clamp(19px, 1.75vw, 24px)` / 1.4, `max-width: 66ch`, recuo de parágrafo `2.5rem`, capitular 5em Newsreader 500
- Aba: `clamp(20px, 2vw, 28px)` / 1
- h2/h3 em ensaio: Barlow 32px / .95
- Logo "Korú": Barlow 700 34px (28px mobile), `letter-spacing: .01em`
- Mono: 14/1.4 base; 11–13px em rótulos pequenos

Google Fonts: `Barlow+Condensed:wght@600;700&family=IBM+Plex+Mono:wght@400;700&family=Newsreader:opsz,wght@6..72,400;6..72,500`

**Itálico proibido**: `*,*::before,*::after{font-style:normal!important}` e Newsreader carregada sem eixo itálico. O estilo legado "Korú/Citação" (Instrument Serif Italic) viola a regra; não migrar.

Estilos legados "Korú/…" (v1, não usar): Instrument Serif Display XL 200/90%/-2%, L 120/95%/-1.5%, M 72/100%/-1%, Citação Italic 64, Título 44; Instrument Sans Corpo L 30/140%, Corpo 22/150%; Space Mono Rótulo 18 e 14, +12%, ALTA.

---

## 3. Espaçamento, raios, sombras, movimento

Não há variáveis de espaçamento, raio ou efeito no Figma (`getLocalEffectStyles` = vazio, nenhuma variável FLOAT). Valores do código:

- **Gutter**: 18px (mobile) → 34px (≥900px), somando `env(safe-area-inset-*)`.
- **Barra superior**: 60px fixa, `rgba(25,25,25,.8)` + `backdrop-filter: blur(100px)`, borda inferior `--line`. Ao rolar para baixo (>300px), troca pela sub-barra com o título da pasta (Barlow 32px).
- **Larguras**: home stack 1240px; pasta 1440 / interior 1180px; ensaio 66ch.
- **Raios**: `--r-obj: 4px` (objetos de papel: folha, nota, pasta), `--r-ui: 20px` (UI flutuante: Próximo, pills, badges), aba `2px 2px 0 0`, ficha de áudio e tocador `2px`, side-tags `0 18px 18px 0`.
- **Sombras**:
  - folha `0 30px 60px -30px rgba(0,0,0,.6)` + `text-shadow: 0 1px 0 #fff` (tinta impressa)
  - nota `0 14px 28px -16px rgba(0,0,0,.5)`
  - foto `0 16px 32px -16px rgba(0,0,0,.55)`
  - ficha de áudio `0 14px 28px -14px rgba(0,0,0,.6)`
  - tocador `0 20px 40px -18px rgba(0,0,0,.7)`
  - capa da gaveta `0 -10px 24px -14px rgba(0,0,0,.7)`
  - clipe `drop-shadow(1px 2px 1px rgba(0,0,0,.3))`
  - furo `inset 0 2px 3px rgba(0,0,0,.4)`
- **Movimento**: `--ease: cubic-bezier(.33,1,.68,1)`; durações .325s (hover), .429s (UI Próximo), .5s, .65s (dobra e barras). Transição entre pastas: overlay da cor da aba expande até a tela cheia (GSAP power3.inOut .85s), com o conteúdo descendo (yPercent 30, opacity 0, stagger .04). Lenis smooth scroll lerp .1. Títulos com palavras em máscara (`.w>span`). `prefers-reduced-motion` zera tudo.

---

## 4. Texturas

| Textura | Implementação exata |
|---|---|
| **Grão de papel** `--grain` | SVG feTurbulence `fractalNoise` baseFrequency .9, numOctaves 3, stitchTiles; feColorMatrix → rgb(.3,.26,.2) alpha .55; tile 220×220 |
| **Fibras** `--fibers` | feTurbulence `turbulence` baseFrequency `.012 .9` (fibras horizontais), 2 oitavas, seed 4; cor (.45,.4,.32) alpha .18; tile 400×400 |
| `.tx-paper` | `::before` com `background: var(--grain), var(--fibers)`, opacity .42, `mix-blend-mode: multiply`, z-index -1 |
| `.tx-grain-light` | `::after` com grão, opacity .18, `mix-blend-mode: overlay` (pastas coloridas) + véu branco 5% |
| Mancha de café `.stain` | 150×150, radial-gradient anel `rgba(122,74,28,.22)` entre 54.5–58%, multiply, posição sorteada por semente |
| Dobra `.crease` | Faixa de 2px, gradiente horizontal escuro→branco .7→escuro, multiply, top 38–58% |
| Lápis | SVG de duas curvas `#4A4A4A`, opacity .55 |
| Foto do arquivo | `grayscale(1) contrast(1.08)`; a cor volta no hover ou ao arrastar (.65s); moldura `#191919` de 6–8px |

O efeito Noise do Figma não funciona via API, então o grão só existe no código. Para templates sociais, exportar o grão como PNG (tile 220px) ou aplicar o mesmo SVG no HTML→PNG.

---

## 5. Componentes (anatomia, medidas, estados)

Screenshots em `koru-site/ux/figma/` (2x).

### 5.1 Aba (`aba.png`)
- Lingueta de pasta: altura 44px, padding 0 22px, margem lateral 22px. As "orelhas" são `::before/::after` de 31×44 com `clip-path: path()` curvo, dando uma silhueta trapezoidal suave.
- Fundo `--c` (cor da pasta), texto `--t`. Newsreader `clamp(20px,2vw,28px)`/1. Prefixo opcional `<small>` mono 11px (♪ = tem narração).
- Fileira: `display:flex; gap:4px; overflow-x:auto` (scroll horizontal no mobile, sem scrollbar).
- Estados: repouso `translateY(6px)` (afundada); hover/focus `translateY(-4px)` .325s. Abaixo dela fica a **capa da gaveta** (`.cover`): raio 4px no topo, min-height 58px, botão mono 14px com chevron que gira -90° quando aberta; a descrição expande por `grid-template-rows 0fr→1fr` .65s. As gavetas sobrepõem -12px; no hover desktop, `rotateX(-3deg)`.

### 5.2 Nota rasgada (`nota-rasgada.png`)
- Largura `--w` 300–330px; padding 44 32 64; fundo uma das 4 `nota/*`; opacity .97; raio 4px; `.tx-paper`.
- h4 Carimbo 28px/.95 ALTA; p Plex Mono 15/1.45.
- Borda rasgada via `torn(seed)` (ver 5.9). Rotação -6° a +4°. Item arrastável (GSAP Draggable + Inertia) com cursor grab/grabbing.
- Mobile (≤860px ou pointer coarse): deixa de ser absoluta e vira coluna, 90% de largura, alternando à esquerda e à direita, gap 3rem.

### 5.3 Ficha de áudio (`ficha-de-audio.png`) + Tocador (`tocador.png`)
- Ficha: botão `acao/vermelho #DB0505`, texto luz, padding 18 26 18 18, gap 16, raio 2px. Círculo play 40×40 com borda 2px currentColor e triângulo 14px. Título Newsreader 20/1.05 ("Conto de X"); subtítulo mono 13 ALTA ("NARRAÇÃO (21 MIN)").
- Tocador fixo inferior esquerdo, largura `min(400px, 100vw-40px)`, vermelho, raio 2px, grid `auto 1fr`. Botão play/pause 46×46 (ícone troca entre triângulo e duas barras). Título Newsreader 19 com ellipsis. Linha: range com `accent-color: luz`, tempo mono 12 "6:12 / 21:04", velocidade cíclica 1× → 1,25× → 1,5× → 0,85×.
- Mobile: tocador de borda a borda (12px), `bottom: 88px` para não colidir com o Próximo.
- Estados: tocando/pausado, erro ("Não consegui tocar este áudio.").

### 5.4 Próximo (`proximo.png`)
- Pilha fixa inferior direita (20px + safe-area):
  - **Cartão** 220×180, raio 20, cor da próxima pasta, Newsreader 20 com o nome e mono 13 com a categoria.
  - **Botão** 160×56, raio 20, `acao/amarelo`, mono 15 "Próximo →".
- Estados:
  - `away`: escondido enquanto scrollY < 300 (translateY 150%, opacity 0).
  - `over`: no fim da página o cartão colapsa, o botão alarga para 240px e o rótulo vira "Continue rolando".
  - Preenchimento: a camada `.fill` cor luz avança `--p` 0→1 conforme o overscroll (wheel ou touch acumulam; reseta após 1.5s). Em 1, navega.
- Mobile (≤640px): só o botão. Desktop ≥1024px: a "próxima pasta" aparece espiando no fim da página (55vh, margem -30vh).

### 5.5 Folha da ficha (`folha-da-ficha.png`)
- `<article class="sheet tx-paper">` fundo `#FFFCF9`, raio 4px, sombra da folha. Padding `clamp(28px,4vw,60px) clamp(18px,4vw,64px) clamp(40px,5vw,72px)`, com padding esquerdo extra para a faixa de furos.
- **Faixa de furos**: largura `clamp(44px,5.6vw,80px)`, borda direita 1px `--rule`, 4 furos de `clamp(10px,1.33vw,20px)` na cor da pasta (`--cc`) com sombra interna.
- Grid 3fr / 6fr (vira 1 coluna ≤860px):
  - esquerda: polaroid (máx. 320px, rot -1.5°, clipe) + `dl.facts` mono 15 (dt bold);
  - direita: ensaio Newsreader com capitular.
- Mancha e dobra sorteadas por semente.
- Pasta em volta: cor plana; capa que abre em 3D `rotateY(-180deg)` com origem à esquerda. Side-tags verticais à direita (`writing-mode: vertical-rl`, Newsreader 22, raio `0 18 18 0`; hover translateX 6px).

### 5.6 Clipe (`clipe.png`)
- SVG 24×64, path `M7 48V11a5 5 0 0 1 10 0v38a7.5 7.5 0 0 1-15 0V15`, traço 2.4 round, `#8C939A` (prata) ou `#C9A227` (latão), drop-shadow. Posição: `top:-24px; right:18px` sobre a foto.

### 5.7 Régua · ciclos (`regua-ciclos.png`)
- SVG 520×58, retângulo rx 3 `rgba(253,250,247,.82)` com traço `rgba(25,25,25,.35)` (translúcida).
- 51 marcas a cada 10px: altura 22 (a cada 10), 15 (a cada 5), 9 (as demais). Números Plex Mono 11 em 0..5. Rótulo "CICLOS" mono 9.
- Aparece nas pastas acordos/eras/geografia/cosmologia, arrastável.

### 5.8 Rosa dos ventos (`rosa-dos-ventos.png`)
- SVG 56×56: círculo r26 com traço 1.5; agulha N-S losango preenchida; agulha L-O losango em contorno 1.2; miolo r2.5 na cor do fundo.
- 3 rosas no rodapé; **giram seguindo o cursor** (atan2 + 90°, transição .2s linear).
- Acompanha a **escala gráfica** de 5 segmentos alternados (altura 10px, borda 1.5px) com números "0 4 8 16 32 ciclos" mono 11.

### 5.9 Borda rasgada (`borda-rasgada.png`)
- `clip-path: polygon()` gerado por `torn(seed)`: pontos a cada 4% na largura; topo com y aleatório entre 0–2.2%, base entre 97.4–100%; PRNG por semente (`rnd`), então cada nota tem sua borda, estável entre renders.
- Função exata:
```js
function rnd(seed){ let s=seed>>>0||1; return ()=>((s=Math.imul(s^s>>>15,1|s)+0x6D2B79F5|0, ((s^s>>>7)>>>0)%10000)/10000); }
function torn(seed){ const r=rnd(seed*9301+7); const top=[], bot=[]; for(let x=0;x<=100;x+=4){ top.push(`${x}% ${(r()*2.2).toFixed(2)}%`); bot.push(`${100-x}% ${(100-r()*2.6).toFixed(2)}%`); } return `polygon(${top.join(',')},${bot.join(',')})`; }
```

### Outros padrões do site (sem componente Figma)
- **Pill**: borda 1px escura, raio 20, mono 13, padding 10×16. Variantes: primary (escura), yellow, danger; estado `aria-pressed`.
- **Badge**: mono 11, raio 20. Variantes: publicado = vermelho; rascunho = amarelo.
- Listas tipadas, glossário em 2 colunas, entradas de diário em grid 160px/1fr.
- Foco: `outline 2px var(--yellow)` com offset 3px.

---

## 6. Tokens prontos para o koru-viewer (Tailwind 4 `@theme`)

```css
@theme {
  --color-mesa:#191919; --color-luz:#FDFAF7; --color-cinza:#787A7F; --color-folha:#FFFCF9; --color-margem:#B8B3AE;
  --color-acao-amarelo:#FFE927; --color-acao-vermelho:#DB0505; --color-acao-azul:#1E4BD7;
  --color-nota-amarelo:#F5D96B; --color-nota-rosa:#E79BA5; --color-nota-azul:#86A9EE; --color-nota-creme:#F6F1E4;
  --color-pasta-roxo:#581E70; --color-pasta-amarelo:#FFE927; --color-pasta-rosa:#E0688F; --color-pasta-verde:#0C7866;
  --color-pasta-azul:#1E4BD7; --color-pasta-vermelho:#D41F1F; --color-pasta-laranja:#EE5A1C; --color-pasta-terra:#6B3A1E;
  --color-pasta-preto:#0D0D0D; --color-pasta-ceu:#86A9EE; --color-pasta-creme:#F6F1E4; --color-pasta-mata:#2E7D32;
  --font-carimbo:'Barlow Condensed','Arial Narrow',Impact,sans-serif;
  --font-serif:'Newsreader',Georgia,'Times New Roman',serif;
  --font-mono:'IBM Plex Mono',ui-monospace,Consolas,monospace;
  --radius-obj:4px; --radius-ui:20px;
  --ease-arquivo:cubic-bezier(.33,1,.68,1);
}
```
No Next.js, usar `next/font/google` com Barlow_Condensed (700), Newsreader (400 e 500, sem `style: italic`) e IBM_Plex_Mono (400 e 700).

---

## 7. Contraste (atenção a11y)

- Texto `#191919` sobre amarelo, rosa, laranja, céu e creme: ok.
- Luz sobre roxo, verde, azul, vermelho, terra e preto: ok.
- **Cinza `#787A7F` sobre mesa `#191919` ≈ 4.0:1**: passa só para texto ≥18.66px bold ou ≥24px. Para mono de 14px, clarear (sugestão: `#9A9CA1`).
- Luz sobre `pasta/vermelho #D41F1F` ≈ 5:1: ok. Luz sobre `#DB0505`: ok.

---

## 8. Templates sociais (refazer do zero na v2)

As páginas "Antigo" com os 14 templates foram removidas do Figma, então não há base para migrar. Proposta de sistema v2, em 3 formatos:

| Formato | Uso | Grade |
|---|---|---|
| 1080×1080 | Feed quadrado | margem 72px; furos 80px à esquerda; rodapé 120px |
| 1080×1350 | Feed retrato (4:5), formato principal | margem 72px; título até 3 linhas de Carimbo 120 |
| 1080×1920 | Stories e Reels | zona segura 250px no topo e 340px na base; conteúdo em 1080×1330 central |

Famílias de peça, todas com fundo da mesa ou da pasta, grão `.tx-paper` e itálico proibido:
1. **Ficha de personagem**: folha + furos na cor da pasta do personagem + polaroid P&B com clipe + `dl` mono (Nome/Espécie/Estado) + 1 linha Newsreader.
2. **Trecho de conto**: nota rasgada (nota/*) sobre a pasta do conto; Carimbo M com o nome, Newsreader 40–48 com o trecho, mono 22 com "Conto de X · narração N min".
3. **Acordo**: pasta vermelha + régua · ciclos + Carimbo L "ACORDO 3" + mono com fundamento e consequência.
4. **Capa de capítulo**: aba com o número romano + Carimbo XL com o título, na cor do ciclo de capítulos.
5. **Áudio novo**: ficha de áudio vermelha em escala 2x + onda/escala gráfica; versão Story com "toque no link".
6. **Glossário**: termo em Carimbo + definição mono + rosa dos ventos.
7. **Citação**: Newsreader 56/1.2 sobre folha, com mancha de café e assinatura mono.

Produção recomendada: HTML→PNG com o mesmo CSS (Playwright, como neste relatório) a partir de uma rota `/admin/social`, e não montagem manual no Figma. Assim o grão e o rasgado (que o Figma não renderiza via API) ficam idênticos ao site.

---

## 9. Ações recomendadas

1. Confirmar com a autora se a remoção das páginas "Antigo" e dos componentes no Figma foi intencional. A memória `figma_identidade.md` está desatualizada.
2. Usar este documento + `template.html` como fonte dos componentes; recriar os componentes no Figma só se a autora quiser (via `use_figma`).
3. Migrar o koru-viewer para os tokens da §6 e apagar os tokens HSL e teal do DS antigo.
4. Remover do Figma a coleção v1 "Korú · Cor" e os estilos "Korú/…" (incluindo Citação Italic), se a autora aprovar.
