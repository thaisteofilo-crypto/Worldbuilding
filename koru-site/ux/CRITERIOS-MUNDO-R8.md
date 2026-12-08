# Critérios de sucesso · Rodada 8 · página /mundo (2026-12-07)

Escopo: só a rota `/mundo` (`koru-viewer/app/(viewer)/mundo/page.tsx`), sem quebrar a home nem o editor ao vivo do admin. Pedido da autora: os cards de areia com texto da R7 (`components/mundo/biblia-cards.tsx`) foram **rejeitados**. Os cards passam a ser **iguais aos da home**: grafismo ou imagem quadrada em cima, nome embaixo, bolinha colorida e rótulo em caixa alta (referência: `Pictures/Screenshots/Captura de tela 2026-12-07 105137.png`, carrossel de Personagens da home).

Decisões da autora (não reabrir):
- Tudo fica na /mundo, em **três blocos em carrossel iguais aos da home**: Partes da Bíblia, Personagens e Livro (capítulos publicados mais o epílogo, com a mesma fonte da home: `getCatalogo()` em `app/(viewer)/(home)/page.tsx`).
- As 13 regras continuam na página (`components/mundo/regras-cards.tsx`).
- Personagens deixam de ser pílulas.
- `biblia-cards.tsx` pode ficar sem uso, mas não é apagado.

Componentes a reusar: `components/home/carrossel.tsx` (trilho com scroll-snap, setas e tabindex itinerante), `components/home/secoes.tsx` (marcação do card, `dasObras`, `getImagem(slug, "capa")`), `components/home/personagens-agrupados.tsx` e `components/koru/grafismo-doppler.tsx` (fallback sem imagem).

Lei da parcimônia: menos toques e só a informação útil em cada momento. Nada de botão, número, contador, player ou metadado que não sirva ao fluxo de escolher o que ler.

Identidade (não reabrir): `.claude/skills/koru-design/SKILL.md` e `app/globals.css`. Só modo claro. Cor literal só em `globals.css`. Largura padrão do site: conteúdo até 1440px centralizado, margem 18px no celular e 20px a partir de 576px, breakpoints 576/768/992/1200/1440.

Esta matriz substitui a R7 para a /mundo. A R7 continua valendo só para as regras (M7-CRE-01..03), por meio de M8-REG-01. A rubrica é a da R6/R7.

## 1. Regra de aprovação

1. São 29 critérios. A página está aprovada quando **pelo menos 27 (≥ 90%) tiverem nota ≥ 9**.
2. Nenhum critério pode ficar abaixo de 7.
3. Os bloqueantes precisam de nota ≥ 9: M8-PAR-01, M8-PAR-02, M8-CAR-01, M8-RES-01, M8-A11Y-01, M8-A11Y-02, M8-UI-01, M8-BP-01, M8-BP-02, M8-REG-02.
4. Nota sem evidência vale no máximo 5. A evidência fica em `koru-site/ux/evidencias/R8-mundo/<ID>/` (script `.cjs` versionado, saída JSON, captura e medidas), com data e número da rodada de revisão.
5. Ambiente: `next dev` já em execução em http://localhost:3210 (não reiniciar nem matar). Playwright em `koru-viewer/node_modules/playwright`. Viewports 390×844 e 1440×900, mais 320×640, 768×1024 e 1024×768 quando o critério pede. Dados reais, sem mock, salvo o estado vazio (`KORU_MOCK_MUNDO_VAZIO=1`).
6. Os limiares valem como estão escritos. "100%" não arredonda: um único caso fora limita a nota a 8.

## 2. Rubrica 0–10 (igual à R6 e à R7)

| Nota | Significado |
|---|---|
| 10 | Atende todas as condições de 9 e tem verificação automatizada (teste ou script versionado) que passa. |
| 9 | Todas as condições "9/10" medidas e atendidas, com evidência nos 2 viewports. |
| 8 | Uma condição falha por até 10% do limiar, sem efeito perceptível, ou falta evidência em 1 viewport. |
| 7 | Uma condição falha por mais de 10%, ou duas falham dentro de 10%. |
| 6 | Implementado em 75–99% dos casos. |
| 5 | Implementado em 50–74% dos casos, ou implementado sem medição. |
| 3–4 | Iniciado, com menos de 50%. |
| 1–2 | Só plano. |
| 0 | Ausente ou regressão. |

## 3. Medidas de base (R8-E0, obrigatório antes de qualquer mudança)

O executor roda `ux/evidencias/R8-mundo/base/medir-base.cjs` **no estado do commit `c9ad642`**, antes de mexer na /mundo, e salva:

| Medida | Onde | Uso |
|---|---|---|
| `scrollHeight`, número de telas e `y` de cada `section` da /mundo em 320/390/768/1024/1440 | `base/mundo.json` | M8-PAR-05 |
| Paradas de Tab no `<main>` da /mundo | `base/mundo.json` | M8-PAR-03 |
| Geometria e estilos computados do **1º card do carrossel de Personagens da home** (largura, altura da imagem, `aspect-ratio`, `x` do 1º card, família, tamanho e peso do `h3` e do rótulo, distância imagem → nome → rótulo, diâmetro da bolinha) em 390, 768 e 1440 | `base/card-home.json` | M8-CAR-01, M8-CAR-07 |
| Captura de página inteira da home (`/`) em 390 e 1440 | `base/home-390.png`, `base/home-1440.png` | M8-REG-02 |
| Contagem de obras: partes da Bíblia publicadas, personagens publicados, capítulos do livro com `estado = "no_ar"` em `getCatalogo()` mais o epílogo, se publicado | `base/catalogo.json` | M8-CAR-03..05 |
| Saída de `tests/e2e/mundo`, `tests/e2e/home` e `tests/e2e/admin` | `base/e2e.txt` | M8-BP-02 (testes que já falhavam antes ficam registrados e não contam como regressão) |

Base estrutural conhecida (código, commit `c9ad642`):

| Medida | Hoje |
|---|---|
| Partes da Bíblia | 12 cards de areia com título e descrição, em 4 grupos, mais "Comece aqui" no Manifesto (`BibliaCards`) |
| Personagens | pílulas (`Button` secundária compacta) em 2 grupos por espécie |
| Livro | ausente da /mundo |
| Regras | 13 cards com `<details>` (`RegrasCards`) |
| Ordem dos blocos | Bíblia (busca no topo) → Regras → Personagens |
| Coluna | `LeituraShell`, cerca de 42rem. Os carrosséis da home usam `site-container` e sangram à direita |
| Card da home | `li` com `basis-[78%] sm:basis-[calc((100%-10px)/2)] md:basis-[calc((100%-20px)/3)] lg:basis-[calc((100%-30px)/4)]`, `aspect-square rounded-sm bg-mist-100`, `h3.font-serif.text-obra`, rótulo `text-leitura-rotulo font-bold uppercase` com `CharacterDot` |
| Teclado no trilho da home | 1 parada de Tab por trilho (tabindex itinerante), ← → Home End entre os cards. Setas fora da ordem de Tab e visíveis só a partir de 992px |

## 4. Tarefas-chave e limite de toques

Toque é clique, tap ou tecla de ação (Enter, Espaço, Esc ou seta do teclado). Rolar a página e deslizar o trilho com o dedo não contam como toque, mas o número de deslizes é medido à parte (M8-CAR-06). A partida é `/mundo` recém-carregada, em 390 e em 1440.

| ID | Tarefa | Limite |
|---|---|---|
| T1 | Abrir a 1ª parte da Bíblia (porta de entrada) | 1 toque, com o card visível sem rolar a página |
| T2 | Abrir qualquer outra parte da Bíblia | 1 toque (390: mais ≤ 11 deslizes; 1440: ou ≤ 3 cliques de seta antes do toque) |
| T3 | Abrir a ficha de um personagem | 1 toque (1440: mais ≤ 2 cliques de seta) |
| T4 | Abrir o capítulo 01 do livro | 1 toque, sem deslizar |
| T5 | Abrir qualquer capítulo publicado ou o epílogo | 1 toque (1440: mais ≤ 2 cliques de seta) |
| T6 | Ver número e título das 13 regras | 0 toques |
| T7 | Buscar um termo no Mundo | 1 toque até o campo |
| T8 | Teclado: do 1º card de um trilho até o último | 1 tecla (End) |

## 5. Matriz (29 critérios)

### 5.1 Parcimônia e fluxo (lente `parcimonia_fluxo`)

| ID | Critério | Condição para 9/10 | Como medir | Bloq. |
|---|---|---|---|---|
| M8-PAR-01 | Toques até ler a 1ª parte | T1 = 1 toque. O 1º card do carrossel da Bíblia leva à 1ª parte (Manifesto ou a que o catálogo puser primeiro) e está visível sem rolar: em 1440×900, o card inteiro (imagem, nome e rótulo) com `bottom ≤ 900`; em 390×844, o topo da imagem com `top ≤ 0,75 × innerHeight` e o link clicável dentro do viewport. T2 = 1 toque para 100% das partes publicadas. | Playwright: `boundingBox` do 1º `li a` do trilho da Bíblia, clique e `page.url()` = `href` esperado. Varre todas as partes: 1 clique por parte com URL conferida. | Sim |
| M8-PAR-02 | Toques até um personagem e um capítulo | T3 e T5 = 1 toque para 100% dos personagens e capítulos publicados, sem página intermediária. T4 (capítulo 01) = 1 toque sem deslizar: o card do capítulo 01 é o 1º do trilho do Livro. Cada card leva direto ao destino final (`/personagens/<slug>`, `/livro/<NN>`, `/livro/epilogo`), respondendo 200. | Playwright por card: clique, URL final igual ao `href` e status 200 (`page.waitForResponse`). Ordem do trilho do Livro lida do DOM. | Sim |
| M8-PAR-03 | Paradas de Tab no `<main>` | Paradas de Tab no `<main>` ≤ 22 em 390 e 1440: busca (1), 1 por trilho (3, tabindex itinerante igual à home), 13 `summary` das regras e o que o `FimDeTexto` tiver. 0 focáveis duplicados (link e botão do mesmo card). Exatamente 1 parada por trilho. | Script de Tab a partir do skip link, contando paradas até sair do `<main>`, com o `outerHTML` resumido de cada uma. | Não |
| M8-PAR-04 | Card enxuto, um card por obra | 100% dos cards com no máximo 3 elementos visíveis: imagem ou grafismo, nome e rótulo com bolinha. 0 resumo, contagem, data, minutos, percentual, selo ou barra dentro do card. 0 dígitos no texto visível dos cards, salvo o número do capítulo ou da parte no rótulo (`CAPÍTULO 01`, `PARTE 03`). 0 controles de áudio na /mundo (`audio`, botão "Ouvir", play, velocidade): ouvir fica na página de leitura. 0 botões dentro de cards. Um card por obra: 0 `href` repetido entre os três trilhos. | Varredura do DOM: nós de texto visíveis por `li`, regex `\d` fora do rótulo permitido, regex `ouvir\|play\|velocidade\|min\b\|%` no `<main>`, `button` dentro de `li`, agrupamento de `href` dos trilhos. | Não |
| M8-PAR-05 | Altura e posição dos blocos | Com os `<details>` fechados: 390 `scrollHeight` ≤ **6.300px** (≤ 7,5 telas) e 1440 ≤ **4.500px** (≤ 5 telas). Topo do `h2` do Livro ≤ 3,5 telas em 390 e ≤ 2,0 telas em 1440. Nenhum bloco cresce na vertical por causa do número de itens (o trilho rola na horizontal). Comparação com a base E0 registrada, sem exigência de redução. | `document.documentElement.scrollHeight` e `y` de cada `h2` ÷ `innerHeight`, comparados com `base/mundo.json`. | Não |
| M8-HIE-01 | Ordem dos blocos e 1º viewport | Ordem no DOM e na tela: Partes da Bíblia → Personagens → Livro → As 13 regras. Outra posição das regras só com justificativa escrita na evidência. Cada bloco tem `h2` visível. Teste dos 5 segundos no 1º viewport (390 e 1440): o revisor identifica onde está ("Mundo"), o que é (lede de no máximo 2 frases) e por onde começar (1º card da Bíblia) sem rolar. O sumário lateral lista os blocos na mesma ordem. | Ordem das `section` no DOM, captura do 1º viewport e checklist de 3 perguntas por 2 revisores. | Não |
| M8-ENT-01 | Porta de entrada e retomada | Exatamente 1 card na página com rótulo de entrada ("COMECE AQUI" ou equivalente), no 1º card da Bíblia, como texto e não só cor. Sem histórico de leitura: 0 blocos ou rótulos "Continuar". Se houver retomada (opcional), ela usa dado real de leitura em `localStorage` com try/catch, troca só o rótulo do card do capítulo em andamento para "CONTINUAR" e o põe no início do trilho do Livro, sem bloco novo, barra com número ou percentual. Com storage bloqueado, a página renderiza igual ao estado sem histórico e sem `console.error`. | Contagem de rótulos de entrada = 1. Capturas com storage vazio, simulado e bloqueado (`context.addInitScript` lançando erro no acesso). | Não |
| M8-BUS-01 | Busca preservada | Um único campo ou gatilho de busca no topo do bloco da Bíblia, antes do trilho, a ≤ 1 toque, sem botão "Buscar" extra. Diálogo, combobox e "Nada encontrado" da `BuscaTardia` preservados. A frase de orientação da R7, se continuar, aparece no máximo 1 vez. | Posição no DOM (busca antes do `ul` do trilho), contagem de gatilhos de busca e testes de busca de `tests/e2e/mundo/mundo.spec.ts` passando. | Não |

### 5.2 Carrosséis e cards (lente `ui_heuristicas`)

| ID | Critério | Condição para 9/10 | Como medir | Bloq. |
|---|---|---|---|---|
| M8-CAR-01 | Fidelidade ao card da home | Em 390, 768 e 1440, o 1º card de **cada** trilho da /mundo bate com o card de Personagens da home (base E0): largura ±1px, imagem com `aspect-ratio` 1,000 ± 0,01, raio igual, mesma família, tamanho, peso e entrelinha do `h3` (`font-serif text-obra`) e do rótulo (`text-leitura-rotulo`, bold, caixa alta, `letter-spacing` igual), distâncias imagem → nome → rótulo ±1px e bolinha com o mesmo diâmetro. Mesma marcação: `li > a > div.aspect-square + h3 + p` com `CharacterDot`. Cards com e sem imagem com a mesma altura de imagem (fallback `GrafismoDoppler`). Captura lado a lado home × /mundo aprovada pela revisão visual. | Script que lê `getBoundingClientRect` e `getComputedStyle` dos 3 primeiros cards e compara campo a campo com `base/card-home.json`. Diff JSON salvo. | Sim |
| M8-CAR-02 | Reuso, sem componente paralelo | Os três trilhos usam `Carrossel` de `components/home/carrossel.tsx`. A marcação do card vem de um único lugar compartilhado com a home (extraída de `secoes.tsx` ou importada dele), não de cópia. Imagens por `getImagem(slug, "capa")` para obras e `getImagem(slug, "personagem")` para personagens, como na home. 0 arquivos novos de card. `BibliaCards` sai do import da /mundo, e o arquivo continua no disco. | `grep` dos imports em `page.tsx`, busca por JSX de card duplicado (`aspect-square` + `text-obra`) fora do componente compartilhado, `git status` para conferir que `biblia-cards.tsx` não foi apagado. | Não |
| M8-CAR-03 | Trilho da Bíblia | 100% das partes publicadas (e só elas) no trilho, na ordem do `CATALOGO.biblia`, com contagem igual a `base/catalogo.json`. Nome curto (`tituloCurto`) sem ponto final. Rótulo que acrescenta informação ao `h2` ("MANIFESTO", "PARTE 03", "GLOSSÁRIO"). Repetir "BÍBLIA" em todos os cards limita a nota a 8. Bolinha com `corDaBolinha`. | Lista de `href` e rótulos do trilho comparada com o catálogo filtrado por publicados. Regex de ponto final no nome. | Não |
| M8-CAR-04 | Trilho de Personagens | Personagens em cards (0 pílulas `Button` na /mundo). 100% dos personagens publicados, e só eles, na ordem de aparição de `personagens-agrupados.tsx`, com nome, bolinha na cor do personagem (`CORES_PERSONAGEM`) e rótulo do grupo do conto, como na home. Personagem sem imagem mostra o `GrafismoDoppler`, sem buraco. | Contagem de cards = personagens publicados (`isPublic` em `personagens/<slug>`), ordem comparada com `ORDEM_DE_APARICAO`, `[data-slot=button]` no bloco = 0. | Não |
| M8-CAR-05 | Trilho do Livro | Só os capítulos publicados (`estado = "no_ar"` em `getCatalogo()`, a mesma fonte da home) mais o epílogo, se publicado, na ordem 01 → N → epílogo. Rótulo "CAPÍTULO NN" ou "EPÍLOGO", como `dasObras` da home. 0 cards de capítulo não publicado: 100% dos `href` respondem 200. Sem data, sem contagem de palavras e sem tempo. | Lista do trilho comparada com `base/catalogo.json` e `request.get` em cada `href`. | Não |
| M8-CAR-06 | Espiada, setas e alcance | Abaixo de 992px, o card seguinte aparece cortado na borda direita, com ≥ 24px visíveis, em 320, 390 e 768. Em ≥ 992px, as setas ficam visíveis sempre que o trilho rola (`scrollWidth > clientWidth`), desabilitadas nas pontas e com alvo ≥ 44×44px. 0 rotação automática. Alcance: em 1440, o último card de qualquer trilho fica a ≤ 3 cliques de seta; em 390, cada deslize avança ≥ 1 card inteiro (snap) e End leva ao último card em 1 tecla. | Playwright: `getBoundingClientRect` do 2º card contra `innerWidth`, visibilidade, estado e `boundingBox` das setas, cliques até `scrollLeft + clientWidth ≥ scrollWidth - 1`, e um `setTimeout` de 6s para provar que nada rola sozinho. | Não |
| M8-CAR-07 | Largura do site nos trilhos | Os trilhos saem da coluna estreita do `LeituraShell` e seguem a largura do site, como na home: o `x` do 1º card é igual ao da home ±1px em 390 (18px), 768 (20px) e 1440, e o trilho sangra até a borda direita do viewport abaixo de 992px. O cabeçalho do bloco (`h2`) alinha com o 1º card ±1px. O texto corrido (lede e regras) continua na coluna de leitura. | `getBoundingClientRect().left` do 1º card e do `h2` em 390/768/1440 contra `base/card-home.json`, e `right` do trilho contra `innerWidth`. | Não |
| M8-REG-01 | Regras preservadas | As 13 regras continuam com o comportamento da R7: anatomia igual, número e título à vista, `<details>` fechado por padrão, âncoras `#regra-01`…`#regra-13` com o detalhe aberto ao chegar. Os testes `CRE-01/A11Y-02`, `CRE-02` e `CRE-03` de `tests/e2e/mundo/r7-cards.spec.ts` passam sem mudar asserção de comportamento. | Execução dos testes nos 2 projetos, saída salva. | Não |

### 5.3 Responsividade e acessibilidade (lente `a11y_responsivo`)

| ID | Critério | Condição para 9/10 | Como medir | Bloq. |
|---|---|---|---|---|
| M8-RES-01 | Sem rolagem horizontal da página | Em 320, 390, 768, 1024 e 1440: `documentElement.scrollWidth ≤ clientWidth` (0px de rolagem lateral da página). A rolagem horizontal existe só dentro dos `ul` dos trilhos. 0 sobreposição entre cards, setas e títulos. 0 texto cortado ou fora da caixa (nome e rótulo inteiros). | Playwright nas 5 larguras: `scrollWidth`, interseção de retângulos entre irmãos e `scrollWidth > clientWidth` em cada nó de texto dos cards. Teste `sem rolagem lateral` de `mundo.spec.ts` passando. | Sim |
| M8-RES-02 | Colunas, reflow e movimento | Cards por tela iguais aos da home: cerca de 1,28 abaixo de 576px, 2 a partir de 576, 3 a partir de 768 e 4 a partir de 992 (largura do card ±1px da home em 576, 768, 992 e 1200). Zoom de 200% (1280 → 640 CSS px) sem perda de conteúdo nem de função. Com `prefers-reduced-motion: reduce`, setas e foco rolam sem `smooth` e 0 transform animado em hover. | Largura do card em 6 larguras comparada com a home, captura a 640px e `reducedMotion: "reduce"` com `scroll-behavior` e `transition-property` computados. | Não |
| M8-A11Y-01 | Verificação automática | axe-core com 0 violações `serious` ou `critical` na /mundo em 390 e 1440, com os `<details>` fechados **e** abertos, e com o foco dentro de um trilho. | `@axe-core/playwright` com o JSON salvo na evidência. | Sim |
| M8-A11Y-02 | Teclado nos carrosséis | Cada trilho é exatamente 1 parada de Tab. Dentro dele, ← → movem 1 card, Home vai ao primeiro e End ao último, e Enter abre o destino. O card focado fica 100% dentro do viewport depois de cada tecla (sem ficar meio escondido pelo snap). ← e → não agem fora do trilho. Foco visível no card inteiro, com contorno ≥ 2px e contraste ≥ 3:1 sobre o papel. Ordem de foco = ordem visual. T1–T8 concluídas só com teclado. | Script de teclado por trilho: `document.activeElement`, `boundingBox` do card focado contra o viewport após cada tecla, captura de cada foco, medida do `outline` e contraste. | Sim |
| M8-A11Y-03 | Leitor de tela nos carrosséis | Cada trilho é uma `section` com `aria-labelledby` apontando para o `h2` do bloco. Os cards são `ul > li`, e o leitor anuncia "lista, N itens" com N igual ao número de cards. Títulos de card em `h3`, sem pular nível (h1 → h2 → h3). Nome acessível de cada link começa pelo nome da obra, tem ≤ 80 caracteres e não repete o nome duas vezes (imagem decorativa com `alt=""` ou `alt` diferente do nome). Setas ocultas do leitor (`aria-hidden`) ou com nome ("Próximas partes da Bíblia"). 0 `id` duplicado na página, inclusive os `idTitulo` dos três trilhos. | `page.accessibility.snapshot()`, contagem de `listitem` por lista, ordem dos headings, `accessibleName` de cada link e varredura de `id` duplicado. | Não |
| M8-A11Y-04 | Alvo e contraste | 100% dos interativos da /mundo com alvo ≥ 44×44px (cards, setas visíveis, busca, `summary`). Nome e rótulo dos cards com contraste ≥ 4,5:1 sobre o papel. Bolinha e indicador de foco ≥ 3:1 sobre o fundo adjacente, ou acompanhados de texto (o rótulo). Nada depende só de cor. | `boundingBox` de todos os focáveis e script de contraste WCAG sobre as cores computadas. | Não |

### 5.4 UI, texto, heurísticas e boas práticas (lentes `ui_heuristicas` e `boas_praticas`)

| ID | Critério | Condição para 9/10 | Como medir | Bloq. |
|---|---|---|---|---|
| M8-UI-01 | Design system | 0 cor literal (`#`, `rgb(`, `hsl(`, `oklch(`) fora de `app/globals.css` nos arquivos tocados. Cores da bolinha vindas de `corDaBolinha` e `CORES_PERSONAGEM`. Tipografia e espaçamentos só de tokens (`--text-*`, escala de espaço, `gap-2.5` = 10px do grid), 0 `text-[..px]` arbitrário. 0 sombra, gradiente ou ícone decorativo novo nos cards (o grafismo da obra é o único visual). 0 imagem gerada por IA. 0 modo escuro. | `grep` no diff por cores literais e valores arbitrários, `box-shadow` computado nos cards e lista de arquivos de imagem novos no `git status` (deve ser 0). | Sim |
| M8-UI-02 | Regras de texto | 0 viúvas ou órfãs (última linha com 1 palavra só ou com menos de 10 caracteres) no lede, nos `h2`, nos nomes e rótulos dos cards e nas regras, em 320, 390, 768, 1024 e 1440. 0 ponto final em `h1`, `h2`, `h3` e rótulos. Descrições e lede com ponto final. Todo texto em pt-BR com acento correto. | `Range.getClientRects` por linha em cada nó de texto nas 5 larguras e regex de pontuação por tipo de elemento. | Não |
| M8-HEU-01 | Heurísticas de Nielsen | Pelo menos 9 das 10 heurísticas aprovadas por 2 revisores independentes, com nota e captura por item. Pontos obrigatórios: consistência (card da /mundo idêntico ao da home), reconhecer em vez de lembrar (nome e rótulo sempre visíveis, sem `line-clamp`), visibilidade de estado (setas desabilitadas nas pontas, "Comece aqui"), estética minimalista (M8-PAR-04) e correspondência com o mundo (rótulos na linguagem da Bíblia). Estado vazio (`heu02-vazio`) e manutenção continuam funcionando. | Checklist das 10 heurísticas e `tests/e2e/mundo/heu02-*.spec.ts` passando. | Não |
| M8-PERF-01 | Estabilidade e imagens | CLS ≤ 0,02 na /mundo em 390 e 1440, do carregamento até rolar até o fim e voltar. Setas montadas desde o servidor (sem empurrar o cabeçalho na hidratação). 100% das imagens dos cards com `sizes` e área reservada (`aspect-square`). Imagens fora do 1º viewport com `loading="lazy"`. No máximo 1 imagem com prioridade (a do 1º card, se for LCP). | `PerformanceObserver` de `layout-shift` com `buffered: true`, varredura dos `img` (`sizes`, `loading`, `fetchpriority`). | Não |
| M8-BP-01 | Qualidade e console | `npx tsc --noEmit` com 0 erros. `npx eslint app components lib` com 0 erros. 0 `console.error`, 0 `pageerror` e 0 aviso de hidratação na /mundo, na home e na navegação /mundo → card → voltar, em 390 e 1440. Nenhuma função de arquivo `"use client"` chamada no servidor (o erro corrigido em `c9ad642`). | Saída dos 2 comandos salva e listeners `console` e `pageerror` do Playwright, com o JSON de mensagens (meta: lista vazia). | Sim |
| M8-BP-02 | Testes e2e verdes | 100% de `tests/e2e/mundo/*.spec.ts` e `tests/e2e/home/*.spec.ts` passando nos 2 projetos (390 e 1440). Seletores só mudam onde o teste validava a forma antiga (cards de areia e pílulas), sem remover asserção de comportamento. Os testes de `r7-cards.spec.ts` sobre `BibliaCards` são substituídos por um `r8-carrosseis.spec.ts` que cobre M8-PAR-01, M8-PAR-02, M8-CAR-01 e M8-A11Y-02. Testes que já falhavam na base E0 ficam listados e não contam como regressão. | Saída do Playwright nos 2 projetos comparada com `base/e2e.txt`. | Sim |
| M8-REG-02 | Home e admin ao vivo intactos | A home (`/`) em 390 e 1440 com diff de pixels ≤ 0,5% contra a base E0 (fora de áreas com conteúdo dinâmico declarado), e o card de Personagens da home com geometria idêntica à base. A assinatura de `SecoesDaHome` continua compatível: `app/admin/(protected)/arquivo/ao-vivo` compila sem mudança e mostra as 4 seções (Bíblia, Contos, Personagens, Livro) na ordem atual. Se a sessão de admin não estiver disponível, valem o `tsc`, o e2e de `tests/e2e/admin` e a renderização de `SecoesDaHome` com `editor` num teste de componente. | `pixelmatch` (ou `toHaveScreenshot`) contra `base/home-*.png`, diff de `components/home/*` revisado (só extração de marcação, sem mudança visual) e saída do e2e do admin. | Sim |

## 6. Telas e estados a revisar

`/mundo` em 320, 390, 768, 1024 e 1440 nos estados: padrão, `<details>` das regras abertos, foco de teclado em cada trilho (primeiro, meio e último card), trilhos rolados até o fim, hover em card e em seta (desktop), `prefers-reduced-motion`, zoom 200%, `localStorage` vazio, simulado e bloqueado, estado vazio (`KORU_MOCK_MUNDO_VAZIO=1`) e manutenção. Também `/` em 390 e 1440 e o editor ao vivo do admin.

## 7. Observações para a execução

- O benchmark (Medium, Substack, Readwise, Audible, Pocket) põe o áudio na página de leitura: um único "Ouvir" no topo, velocidade só depois do play e mini player persistente no layout. Nada disso entra na /mundo. O hub só escolhe o que ler (M8-PAR-04).
- A Bíblia tem 12 partes. Em 390, isso dá cerca de 11 deslizes até o último card, acima dos 3–4 que a NN/g recomenda. A autora decidiu por um trilho só por bloco, então M8-CAR-06 mede o alcance por snap e por End e não por número de deslizes. Dividir a Bíblia em sub-trilhos por grupo só com aprovação dela.
- Os trilhos sangram para a largura do site e o texto corrido fica na coluna de leitura. Decidir a implementação (sair do `LeituraShell` para os blocos de carrossel ou estender a área) com base na medição de M8-CAR-07 e M8-RES-01, sem rolagem lateral da página.
- `idTitulo` do `Carrossel` precisa ser único por trilho na /mundo e não pode colidir com os `id` do sumário (`partes-da-biblia`, `as-13-regras`, `personagens`).
- Não fazer commit nem push. Não reiniciar nem matar o servidor da porta 3210. Não apagar `biblia-cards.tsx`.
