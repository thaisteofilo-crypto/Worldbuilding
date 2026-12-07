# Critérios de sucesso · Rodada 7 · página /mundo (2026-12-05)

Escopo: só a rota `/mundo` (`koru-viewer/app/(viewer)/mundo/page.tsx`). Pedido da autora: "da forma que está, estão péssimos". As partes da Bíblia e as 13 regras passam a ser **cards**. Hoje incomodam três coisas: as regras em texto corrido, a página longa demais e a lista de links crua. Os personagens continuam em pílulas e só podem mudar de posição.

Lei da parcimônia: menos toques, só a informação útil a cada momento, nenhum botão, número ou dado que não sirva ao fluxo.

Identidade (não reabrir): `.claude/skills/koru-design/SKILL.md` e `app/globals.css`. Papel `--color-paper` #F6F0E4, tinta `--color-ink` #2A2420, areia `--color-mist-100` #EADFD0 nos cards, Inter Tight 300 nos títulos, Hanken Grotesk no texto, botões em pílula, só modo claro, cor literal só em `globals.css`. Card existente: `components/ui/card.tsx`, com raio 12, fio tinta e sem sombra. Hoje o fundo dele é `bg-paper`; a areia entra por `className` ou por uma variante do próprio componente, nunca por um componente paralelo.

Esta matriz complementa `CRITERIOS-RODADA-6.md`. Quando as duas divergem sobre a /mundo, vale esta. A rubrica é a da R6.

## 1. Regra de aprovação

1. São 26 critérios. A página está aprovada quando **pelo menos 24 (≥ 90%) tiverem nota ≥ 9**.
2. Nenhum critério pode ficar abaixo de 7.
3. Os bloqueantes precisam de nota ≥ 9: M7-PAR-01, M7-PAR-02, M7-PAR-03, M7-CBI-02, M7-CRE-01, M7-A11Y-01, M7-UI-01, M7-BP-01.
4. Nota sem evidência vale no máximo 5. A evidência fica em `koru-site/ux/evidencias/R7-mundo/<ID>/` (script, saída JSON, captura e medidas), com data e número da rodada de revisão.
5. Ambiente: `next dev` já em execução em http://localhost:3210. Larguras 390×844 e 1440×900, salvo quando o critério pede outras (320, 768, 1024). Dados reais, sem mock.
6. Os limiares valem como estão escritos. "100%" não arredonda: um único caso fora limita a nota a 8.

## 2. Rubrica 0–10 (igual à R6)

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

## 3. Medidas de base (hoje, commit `26b3de8`)

### 3.1 Medição ao vivo: bloqueada

| Tentativa | Resultado |
|---|---|
| `http://localhost:3210/mundo` (Playwright, 320/390/768/1024/1440) | **HTTP 500** em todas as rotas de leitura (`/biblia/parte-00` também). Erro de compilação do Turbopack em `components/leitura/controles-leitura.module.css`: `Selector "*" is not pure`. A causa provável é o `@starting-style` aninhado dentro de `.popover`. O arquivo não mudou desde 04/12. |
| `https://koru-site.vercel.app/mundo` | 307 para `/acesso`, o portão de senha. A senha não está em `.env.local` e por isso não houve acesso. |

**Ação obrigatória antes da 1ª execução (R7-E0):** o executor corrige o erro de CSS acima (ou confirma que outra frente o corrigiu) e roda `ux/evidencias/R7-mundo/base/medir-base.cjs` **no estado de `26b3de8`, antes de qualquer mudança na /mundo**. O script registra `scrollHeight`, número de telas, y de cada seção e focáveis no `<main>`, em 320/390/768/1024/1440. Esses números substituem as estimativas da tabela 3.3 e passam a ser a base de M7-PAR-03.

### 3.2 Base estrutural (medida no código e no conteúdo)

| Medida | Hoje |
|---|---|
| Partes da Bíblia listadas | 12 (Manifesto, partes 00–08, 2 glossários) em 4 grupos |
| Forma das partes | 1 botão-pílula "Começar: Manifesto" e 11 links sublinhados, só com título e sem descrição |
| Descrição por parte | 0. O frontmatter só tem `title` e `status` |
| Regras | 13, cada uma com `h3` "Regra NN, título." e de 1 a 3 parágrafos visíveis (28 campos no total) |
| Texto de regras visível por padrão | cerca de 5.400 caracteres (Fundamento, Consequência e Cobertura) |
| Ponto final em título | as 13 regras recebem "." no título (`lerRegras`), o que fere a regra "títulos sem ponto final" |
| Ordem dos blocos | Bíblia → busca → Personagens → Regras (regras no fundo da página) |
| Focáveis no `<main>` (estimado) | cerca de 22: 12 da Bíblia, 1 da busca, cerca de 8 pílulas e 1 link da parte 06 |
| Âncoras por regra | nenhuma (`#regras` só aponta para a seção) |

### 3.3 Altura estimada (substituir pela medição de R7-E0)

Método: coluna de 354px (390) ou 672px (1440). Corpo de 18/20px com entrelinha 1,5, cerca de 39 ou 70 caracteres por linha, mais títulos, margens, cabeçalho e fim de texto.

| Viewport | Bíblia + busca | Personagens | Regras | Total estimado | Telas |
|---|---|---|---|---|---|
| 390×844 | ~1.100px | ~400px | ~5.500px | **~7.900px** | ~9,4 |
| 1440×900 | ~1.100px | ~300px | ~4.100px | **~6.400px** | ~7,1 |

## 4. Tarefas-chave da /mundo e limite de toques

Toque é clique, tap ou tecla de ação (Enter, Espaço ou Esc). Digitar e rolar não contam. A partida é `/mundo` recém-carregada, em 390 e em 1440.

| ID | Tarefa | Limite | Hoje |
|---|---|---|---|
| TM1 | Abrir o Manifesto (primeira leitura) | 1, sem rolar | 1 |
| TM2 | Abrir qualquer outra parte da Bíblia | 1 | 1 (lista crua) |
| TM3 | Ver número e título das 13 regras | 0 | 0, mas exige cerca de 5.500px de rolagem |
| TM4 | Ler o resumo ou a consequência de uma regra | 0 ou 1 | 0 |
| TM5 | Ler o Fundamento e a Cobertura de uma regra | 1 | 0 (sempre aberto) |
| TM6 | Abrir a regra completa na parte 06 | 2 | 1 (link único no fim) |
| TM7 | Chegar a uma regra por link direto (`/mundo#regra-07`) | 0 | impossível |
| TM8 | Abrir a ficha de uma personagem | 1 | 1 |
| TM9 | Buscar um termo no Mundo | 1 até o campo | 1 |

## 5. Matriz (26 critérios)

### 5.1 Parcimônia e fluxo (lente `parcimonia_fluxo`)

| ID | Critério | Condição para 9/10 | Como medir | Bloq. |
|---|---|---|---|---|
| M7-PAR-01 | Toques até abrir uma parte | TM1 = 1 toque, com o card do Manifesto **inteiro no 1º viewport** (sem rolar) em 390 e 1440. TM2 = 1 toque para 100% das partes publicadas. | Script Playwright que conta toques por tarefa e confere o `boundingBox` do card do Manifesto ≤ altura do viewport. | Sim |
| M7-PAR-02 | Toques até ler uma regra | TM3 = 0, TM4 ≤ 1, TM5 = 1, TM6 ≤ 2, TM7 = 0: as 13 regras com número e título visíveis sem nenhum toque, e Fundamento e Cobertura a exatamente 1 toque sem trocar de página. Topo da seção de regras a ≤ 2,5 telas do topo da página em 390 e ≤ 1,5 tela em 1440. | Script de toques mais o `y` da seção `#regras` dividido por `innerHeight`. | Sim |
| M7-PAR-03 | Altura total da página | 390: `scrollHeight` ≤ **4.650px** (≤ 5,5 telas) **e** ≥ 40% menor que a base de R7-E0. 1440: ≤ **3.300px** (≤ 3,7 telas) **e** ≥ 45% menor que a base. Com todos os `<details>` fechados (estado padrão). | `document.documentElement.scrollHeight` em 390×844 e 1440×900, comparado com o JSON de base. | Sim |
| M7-PAR-04 | Um destino, um caminho | 0 destinos repetidos entre elementos visíveis ao mesmo tempo no `<main>`. O botão "Começar: Manifesto" sai e o card de destaque é o único caminho. O `FimDeTexto` fica fora da contagem por não ser visível junto. 0 botões "Ler", "Abrir" ou "Ver mais" dentro dos cards. | Varredura de `href` dos `a` no `<main>` (fora de `FimDeTexto`), agrupando por destino e cruzando com visibilidade simultânea no viewport. | Não |
| M7-PAR-05 | Densidade e paradas de foco | Card de parte com no máximo título e 1 frase. Card de regra fechado com no máximo número, título e 1 frase de resumo. 0 metadados sem uso: contagem de palavras, minutos, datas, "Parte NN de", contador "13 regras", selos, percentuais. Paradas de Tab no `<main>` ≤ 36, com exatamente 1 por card de parte e no máximo 1 por card de regra. | Varredura do DOM com contagem de nós de texto por card, regex de metadados (`\d+\s*(min\|palavras\|%)`, `de \d+`) e contagem de focáveis no `<main>`. | Não |
| M7-HIE-01 | Ordem e primeiro viewport | Ordem dos blocos: Bíblia (porta de entrada) → Regras → Personagens. Outra ordem só com justificativa escrita na evidência. Teste dos 5 segundos no 1º viewport (390 e 1440): o revisor identifica onde está ("Mundo"), o que é (lede de no máximo 2 frases) e o que fazer (card "Comece aqui") sem rolar. O card de destaque é o elemento de maior peso visual abaixo do h1. | Captura do 1º viewport, ordem dos `section` no DOM e checklist de 3 perguntas por 2 revisores. | Não |
| M7-HIE-02 | Grupos e orientação de leitura | Os 4 grupos (Fundamentos, O mundo e quem o habita, Como se vive, Para consultar) viram rótulos acima de cada conjunto de cards, na ordem sugerida. Espaço entre grupos ≥ 2× o espaço entre cards do mesmo grupo. "Para consultar" tem 1 frase que deixa claro que é referência. A frase "depois do Manifesto, leia em qualquer ordem" aparece **exatamente 1 vez**. Com os dados reais, o grupo "Outras partes" não aparece. | Medida de `gap` e `margin` computados, contagem textual da frase de orientação e captura. | Não |
| M7-BUS-01 | Busca no lugar certo | Um único campo ou gatilho de busca, alcançável em ≤ 1 toque, posicionado antes dos grupos de cards ou no topo da seção Bíblia e nunca entre dois grupos. Sem botão "Buscar" extra. O comportamento atual da `BuscaTardia` (diálogo, combobox, "Nada encontrado") é preservado. | Posição no DOM relativa aos grupos e contagem de botões de busca. Os testes de busca em `tests/e2e/mundo/mundo.spec.ts` passam. | Não |

### 5.2 Cards da Bíblia (lente `ui_heuristicas`)

| ID | Critério | Condição para 9/10 | Como medir | Bloq. |
|---|---|---|---|---|
| M7-CBI-01 | Conteúdo mínimo útil e fonte única | 100% dos cards de parte com título sem ponto final e 1 frase de descrição com ponto final, de 40 a 120 caracteres. A descrição vem de uma fonte única (campo `descricao` no frontmatter de `content/biblia/*.md` ou um dado central em `lib/`) e não de literal no `page.tsx`. O texto da descrição é aprovado pela autora antes da revisão final. | Varredura: comprimento e pontuação de cada descrição, mais `grep` no `page.tsx` por strings de descrição (0 ocorrências). | Não |
| M7-CBI-02 | Alvo único clicável | Cada card tem **exatamente 1** `<a>`. O link fica no título e a área é estendida ao card inteiro (`::after inset:0`). Clicar em 5 pontos do card (4 cantos a 8px da borda e o centro) navega em 100% dos casos. Nome acessível do link = só o título (≤ 60 caracteres). 0 links ou botões aninhados. | Playwright: `locator('a')` por card = 1, clique nos 5 pontos com checagem de URL, `accessibleName` e checagem de aninhamento. | Sim |
| M7-CBI-03 | "Comece aqui" único | Exatamente 1 card de destaque, o Manifesto, em largura total da grade, identificado por um rótulo textual ("Comece aqui" ou equivalente) e não só por cor ou tamanho. Ele substitui o botão atual. Um estado "Continuar: <parte>" só entra se houver dado real de leitura, com `localStorage` em try/catch, e a página renderiza igual sem storage. Sem barra, percentual ou contador de progresso. | Contagem de cards de destaque = 1, largura do card = largura da grade (±1px), captura com storage vazio e bloqueado. | Não |
| M7-CBI-04 | Parece clicável em repouso | Sem hover, o card já sinaliza que é clicável (fio de tinta e título com cara de link ou seta discreta). Hover e foco mudam o fio ou o fundo (`mist-100` → `mist-50`/`mist-200`) sem sombra, sem gradiente e sem deslocar o layout. Mudança de borda/fundo entre repouso e hover ≥ 3:1 **ou** reforço de fio ≥ 1px. | Captura em repouso, hover e foco. `box-shadow` computado = `none` e diff de `getBoundingClientRect` = 0 entre os estados. | Não |

### 5.3 Cards das regras (lente `ui_heuristicas`)

| ID | Critério | Condição para 9/10 | Como medir | Bloq. |
|---|---|---|---|---|
| M7-CRE-01 | Escaneabilidade | 13 cards com anatomia idêntica. Número 01–13 sempre no mesmo canto, em `tabular-nums` e menor que o título. Título sempre visível (sem ponto final) e no máximo 1 frase de resumo ou consequência visível, ≤ 140 caracteres, com ponto final, vinda da parte 06. Diferença de posição do título em relação ao topo do card ≤ 1px entre os 13. Card fechado ≤ 168px de altura em 390 e ≤ 150px em 1440. Sem `line-clamp` nem reticências. | Varredura: `offsetTop` do título em cada card, altura de cada card, tamanho de fonte número < título, comprimento do resumo e regex de ponto final. | Sim |
| M7-CRE-02 | Detalhe sob demanda | Fundamento e Cobertura (e a Consequência, se não for o resumo) ficam fechados por padrão num `<details>`/`<summary>` nativo dentro do card, com rótulo de no máximo 3 palavras. Abrem com 1 toque, Enter ou Espaço. 0 accordions aninhados e 0 mistura com tabs. O texto aberto é idêntico ao de `parte-06-regras.md` (0 texto novo). Se as regras não usarem `<details>`, o card leva à âncora da regra na parte 06 com 1 link e respeita M7-PAR-05. | Playwright: estado inicial `open=false` nos 13, abertura por teclado e comparação do texto renderizado com o parse do markdown (diff vazio). | Não |
| M7-CRE-03 | Âncoras e nome acessível | `id="regra-01"` … `id="regra-13"` estáveis. `/mundo#regra-07` rola até o card com o topo visível abaixo do cabeçalho (`scroll-margin`) e o detalhe aberto. O leitor de tela anuncia o número ("Regra 7, …"), não só "07". | Navegar direto por hash nas 13 âncoras, checar `getBoundingClientRect().top` ≥ altura do header e `open=true`, e conferir o nome acessível ou o `sr-only` do número. | Não |

### 5.4 Responsividade e acessibilidade (lente `a11y_responsivo`)

| ID | Critério | Condição para 9/10 | Como medir | Bloq. |
|---|---|---|---|---|
| M7-RES-01 | Grade e larguras | 1 coluna abaixo de 576px (320 e 390) e 2 colunas a partir de 768px, nunca 3 ou mais dentro da coluna de leitura. Entre 576 e 767px, 2 colunas só se nenhum título quebrar no meio de palavra. Gap de token (múltiplo de 4px, ou 10px conforme o grid padrão). Ordem visual = ordem do DOM, lida da esquerda para a direita e de cima para baixo, sem masonry. Em 320, 390, 768, 1024 e 1440: 0 rolagem horizontal, 0 sobreposição e 0 texto cortado ou fora da caixa. Cards da mesma linha com a mesma largura (±1px). | Playwright nas 5 larguras: `scrollWidth ≤ clientWidth`, colunas por `offsetLeft` distintos, interseção de retângulos e `scrollWidth > clientWidth` por nó de texto. | Não |
| M7-RES-02 | Reflow e movimento | Zoom de 200% (1280 → 640 CSS px) e 320px sem perda de conteúdo nem de função. `prefers-reduced-motion: reduce` remove qualquer deslocamento ou transição de transform em hover e abertura de `<details>`. Nada depende só de cor (destaque, estado lido, hover). | Emulação de `reducedMotion` com `transition-property` e `transform` computados, captura a 640px e checklist de cor. | Não |
| M7-A11Y-01 | Verificação automática | axe-core com 0 violações `serious` ou `critical` na /mundo, em 390 e 1440, com os `<details>` fechados **e** abertos. | `@axe-core/playwright` com o JSON salvo na evidência. | Sim |
| M7-A11Y-02 | Semântica | Cada bloco é um `<section>` com `h2`, e há um `h2` visível para Bíblia e Regras. Cada grupo de cards é uma `<ul>`/`<li>` (ou `<ol>` nas regras). O título de cada card é `h3`, sem pular nível. O leitor de tela anuncia "lista, 13 itens" nas regras e a contagem correta por grupo da Bíblia. | Árvore de acessibilidade (`page.accessibility.snapshot`), ordem dos headings e `role=list` com contagem de `listitem`. | Não |
| M7-A11Y-03 | Teclado, foco e alvo | Todas as tarefas TM1–TM9 concluíveis só com teclado. Foco visível no card **inteiro** (`:focus-within` ou anel no `::after`), com contorno ≥ 2px e contraste ≥ 3:1 sobre papel e areia. Ordem de foco = ordem visual. Alvo ≥ 44×44px em 100% dos interativos da /mundo (cards, `summary`, pílulas, busca). | Script de Tab com captura de cada parada, medida do outline e `boundingBox` ≥ 44 em todos os focáveis. | Não |
| M7-A11Y-04 | Contraste | Texto de corpo ≥ 7:1. Demais textos, inclusive o número secundário da regra e o rótulo do grupo sobre `mist-100`, ≥ 4,5:1. Fio do card e indicador de foco ≥ 3:1 sobre o fundo adjacente. Atenção: `--color-ink-muted` (#7D6058) dá 5:1 sobre papel, mas sobre `mist-100` precisa ser medido. | Script sobre as cores computadas (fórmula WCAG) em todos os nós de texto e bordas dos cards. | Não |

### 5.5 UI, identidade, heurísticas e boas práticas (lente `ui_heuristicas`)

| ID | Critério | Condição para 9/10 | Como medir | Bloq. |
|---|---|---|---|---|
| M7-UI-01 | Identidade e componente existente | 100% dos cards da /mundo são o `Card` de `components/ui/card.tsx` (`data-slot="card"`), com raio 12, fio tinta, fundo `mist-100` por `className` ou variante e `box-shadow: none`. 0 componente de card paralelo novo. 0 cor literal (`#`, `rgb(`, `oklch(`) fora de `app/globals.css`. 0 gradiente, imagem ou ícone decorativo nos cards. 0 modo escuro. | `grep` no diff por cores literais e por novos arquivos `*card*`, mais CSS computado de cada `[data-slot=card]`. | Sim |
| M7-UI-02 | Tipografia | Títulos de card em Inter Tight 300 com o mesmo token nos dois tipos de card. Texto em Hanken Grotesk. Todos os tamanhos vêm de `--text-*`, com no máximo 4 tamanhos distintos dentro dos cards e 0 `text-[..px]` arbitrários. `text-wrap: balance` nos títulos e `pretty` nas descrições. | `getComputedStyle` em todos os nós de texto dos cards (família, peso, tamanho) e `grep` de valores arbitrários no `page.tsx` e nos componentes novos. | Não |
| M7-UI-03 | Regras de texto | 0 viúvas ou órfãs, ou seja, nenhuma última linha com 1 palavra só ou com menos de 10 caracteres, em títulos, descrições, resumos e na intro, em 320, 390, 768, 1024 e 1440. Títulos sem ponto final (corrige o "." acrescentado em `lerRegras`). Descrições e resumos com ponto final. | `Range.getClientRects` por linha em cada nó de texto dos cards nas 5 larguras e regex de pontuação. | Não |
| M7-HEU-01 | Heurísticas de Nielsen | Pelo menos 9 das 10 heurísticas aprovadas por 2 revisores independentes, com nota por heurística. Pontos obrigatórios: visibilidade de estado (`<details>` aberto ou fechado anunciado), correspondência com o mundo (linguagem da Bíblia, sem jargão técnico), consistência (anatomia igual entre cards), reconhecer em vez de lembrar (número e título sempre visíveis), estética minimalista (M7-PAR-05). O estado vazio (`heu02-vazio`) e a manutenção continuam funcionando. | Checklist das 10 heurísticas com captura por item, mais `tests/e2e/mundo/heu02-*.spec.ts` passando. | Não |
| M7-BP-01 | Qualidade e sem regressão | `npx tsc --noEmit` com 0 erros. `npx eslint app components lib` com 0 erros. 100% dos testes de `tests/e2e/mundo/*.spec.ts` passando nos 2 projetos (390 e 1440). Seletores só podem ser ajustados onde o teste validava a forma antiga, sem remover asserção de comportamento. 0 `console.error` e 0 aviso de hidratação na /mundo. CLS ≤ 0,02. | Saída dos 3 comandos salva na evidência, listener de console no Playwright e `PerformanceObserver` de `layout-shift`. | Sim |

## 6. Telas e estados a revisar

`/mundo` em 320, 390, 768, 1024 e 1440 nos seguintes estados: padrão, todos os `<details>` abertos, hash `#regra-01`/`#regra-07`/`#regra-13`, foco de teclado percorrendo a página, hover em card (desktop), `prefers-reduced-motion`, zoom 200%, `localStorage` bloqueado, estado vazio (`KORU_MOCK_MUNDO_VAZIO=1`) e modo manutenção.

## 7. Observações para a execução

- O erro de CSS em `controles-leitura.module.css` derruba todas as páginas de leitura no dev e precisa ser resolvido antes de qualquer medição (R7-E0).
- As descrições das partes (M7-CBI-01) e, se houver, os resumos das regras ainda não existem como texto. Rascunho, fonte e aprovação da autora antes da revisão final. Nenhum texto novo de mundo sem passar pela bíblia.
- O teto de focáveis subiu de 32 (MUN-03, R5) para 36 por causa dos 13 `summary`. Se as regras dispensarem o `<details>`, o teto volta a 32.
