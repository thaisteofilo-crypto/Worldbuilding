# Critérios de sucesso · Rodada 6 (2026-11-24)

Escopo: `koru-site/koru-viewer`, leitor e admin. Pedido da autora: diagramação e hierarquia tipográfica melhores, leitura padronizada (livro, contos, bíblia, mundo) sem imagem no topo, uma única caixa de controles de leitura, admin com respiro, painel de leitoras legível, conexões (Instagram, Substack e outros) compreensíveis, e **parcimônia**: menos cliques, só a informação relevante em cada momento, nada de botões ou dados que não servem ao fluxo.

Esta matriz é **independente** de `CRITERIOS-DE-SUCESSO.md` (que continua valendo como histórico). Onde as duas divergem nesta rodada, vale esta. Identidade atual (não reabrir): paleta do calendário, Inter Tight 300 nos títulos, Hanken Grotesk no texto, espaçamento da referência Studio Eclectics (texto 0.01em/1.4, títulos -0.03em), botões em pílula, sem itálico, só modo claro. Fonte: `app/globals.css` e `.claude/skills/koru-design/SKILL.md`.

## 1. Regra de aprovação

1. Aprovado quando **≥ 90% dos critérios tiverem nota ≥ 9/10**. São 35 critérios: exige **32 ou mais** com nota ≥ 9.
2. Nenhum critério abaixo de 7. Bloqueantes (precisam de ≥ 9): PAR-01, TIP-05, CTL-01, HIE-01, FLX-01, A11Y-11, BP-01.
3. Nota sem evidência vale no máximo 5. Evidência em `koru-site/ux/evidencias/R6/<ID>/` (script, saída, captura, medidas), com data e rodada.
4. Ambiente: leitor em `next dev` (http://localhost:3000), admin em modo offline sem login (`KORU_OFFLINE=1`, ver `playwright.config.ts`), Storybook em http://localhost:6006. Larguras 390×844 e 1440×900, salvo quando o critério pede outras.
5. Limiares valem como escritos: "100%" não arredonda; um único caso fora derruba para no máximo 8.

## 2. Rubrica 0–10

| Nota | Significado |
|---|---|
| 10 | Atende todas as condições de 9 e tem verificação automatizada (teste ou script versionado) que passa. |
| 9 | Todas as condições "9/10" medidas e atendidas, com evidência nos 2 viewports. |
| 8 | Uma condição falha por até 10% do limiar, sem efeito perceptível; ou falta evidência em 1 viewport. |
| 7 | Uma condição falha por mais de 10%, ou duas dentro de 10%. |
| 6 | Implementado em 75–99% das telas/casos. |
| 5 | 50–74%, ou implementado sem medição. |
| 3–4 | Iniciado, < 50%. |
| 1–2 | Só plano. |
| 0 | Ausente ou regressão. |

## 3. Tarefas-chave e limite de toques

Toque = clique, tap ou tecla de ação (Enter/Espaço/Esc). Digitar texto e rolar não contam. Medir a partir do ponto de partida indicado, em 390 e 1440.

| ID | Tarefa | Partida | Limite |
|---|---|---|---|
| T1 | Começar a ler um conto | home | ≤ 2 |
| T2 | Continuar a leitura de onde parou | home (com progresso salvo) | ≤ 1 |
| T3 | Ir ao próximo capítulo/conto | fim do texto | ≤ 1 |
| T4 | Ouvir o texto (ou ver "Áudio em breve") | página de leitura | ≤ 1 |
| T5 | Aumentar o tamanho da letra | página de leitura | ≤ 2 |
| T6 | Ver o significado de um termo e voltar ao ponto | termo no texto | ≤ 2 |
| T7 | Ir a um capítulo pelo sumário | página de leitura | ≤ 2 |
| T8 | Enviar uma pergunta ao mundo | home | ≤ 3 |
| T9 | Abrir a ficha de uma personagem | home | ≤ 2 |
| A1 | Publicar um texto novo (rascunho pronto) | painel do admin | ≤ 4 |
| A2 | Saber qual obra tem maior taxa de leitura até o fim | painel do admin | ≤ 1 |
| A3 | Gerar e copiar a peça de Instagram de uma obra | painel do admin | ≤ 3 |
| A4 | Trocar um banner da home | painel do admin | ≤ 4 |
| A5 | Ver o estado de todas as conexões (Instagram, Substack…) | painel do admin | ≤ 1 |

## 4. Matriz (35 critérios)

### 4.0 Hierarquia da informação (HIE) — pedido da autora, 2026-11-24

Vale para TODAS as telas do leitor e do admin. Medido pelo revisor HIE com prints do primeiro viewport (390 e 1440), medidas de espaçamento e checklist por tela.

| ID | Requisito | O que é 9/10 |
|---|---|---|
| HIE-01 | Um ponto focal e ordem por importância | Em cada tela, o elemento mais importante para a tarefa do momento é o de maior peso visual (tamanho, contraste ou posição) e o primeiro na ordem de leitura; a ordem visual = ordem de importância = ordem do DOM/foco; no máximo 3 níveis de ênfase visual por tela (ex.: título, subtítulo/ação, texto de apoio); nenhum elemento secundário (metadado, link auxiliar, aviso) compete com o principal. 100% das telas de §5 no checklist, nos 2 viewports. |
| HIE-02 | Agrupamento e proximidade | Itens relacionados ficam juntos e grupos distintos ficam separados: espaço interno de um grupo ≤ metade do espaço entre grupos (razão ≥ 2×) em 100% das seções medidas; cada grupo tem um rótulo ou título que descreve o conteúdo; listas longas (> 7 itens) agrupadas por categoria. |
| HIE-03 | Primeiro viewport responde onde estou, o que é isto, o que faço agora | Teste dos 5 segundos pelo print do primeiro viewport de cada tela (390 e 1440): o revisor identifica sem rolar a seção atual, o conteúdo e a ação principal; metadados secundários (datas, contagens, créditos) ficam visualmente subordinados (menor e/ou cor de apoio) e nunca acima do conteúdo principal; títulos e rótulos são escaneáveis (descrevem o conteúdo, não são genéricos como "Mais" ou "Opções" sem contexto). 100% das telas. |

### 4.0.1 Fluxo editorial (FLX) — estratégia de lançamento da autora, 2026-11-24

A autora lança em etapas: **1º a Bíblia do Mundo** (porta de entrada: engajar as pessoas a entender como o universo funciona), **2º os contos**, **3º o livro**, liberado aos poucos (capítulo a capítulo). O **Substack** é um canal central dessa publicação. O site e o admin precisam refletir essa ordem; hoje as informações estão misturadas, sem hierarquia.

| ID | Requisito | O que é 9/10 |
|---|---|---|
| FLX-01 | O site conduz pela ordem Bíblia → contos → livro | Home: a ação primária leva à Bíblia do Mundo (o primeiro passo para quem chega), contos aparecem como o passo seguinte e o livro como publicação em andamento (capítulos já liberados + indicação clara do que vem, sem prometer data que não existe no conteúdo/admin). Navegação na mesma ordem. Conteúdo ainda não liberado não aparece como link quebrado nem compete com o que está disponível. Ao terminar uma parte da Bíblia, o próximo passo sugerido é a próxima parte; ao terminar a Bíblia, os contos; ao terminar um conto, o próximo conto ou o livro. Teste: de uma visita nova à home, 100% dos caminhos "próximo passo" seguem a ordem, em 390 e 1440. |
| FLX-02 | Substack integrado ao fluxo | Convite para acompanhar no Substack aparece nos momentos certos (fim de texto, livro em andamento, home em posição secundária), no máximo 1 por tela, com texto claro do que a pessoa recebe; o link vem de configuração (ex.: variável de ambiente ou ajuste do admin) e, sem link configurado, o convite não aparece. No admin, a publicação de um texto mostra o passo "levar para o Substack" (copiar texto pronto + link marcado com utm_source=substack) e o estado de cada obra no plano de lançamento (publicado, agendado, rascunho) fica visível na lista, na ordem Bíblia → contos → livro. |

### 4.1 Parcimônia e eficiência (PAR)

| ID | Requisito | O que é 9/10 |
|---|---|---|
| PAR-01 | Toques por tarefa | 100% das 14 tarefas de §3 dentro do limite, nos 2 viewports, por script Playwright que conta toques. |
| PAR-02 | Densidade de ações na leitura | No viewport inicial de qualquer página de leitura: ≤ 6 elementos interativos visíveis fora do corpo do texto (cabeçalho do site + controles de leitura), sem contar termos de glossário e links dentro do texto. |
| PAR-03 | Densidade de ações no admin | ≤ 12 elementos interativos visíveis por viewport em cada tela do admin; exatamente 1 ação primária (botão `primaria`) por tela. |
| PAR-04 | Sem ação ou informação duplicada | 0 ações repetidas na mesma tela (mesmo destino ou mesmo efeito em 2 lugares visíveis ao mesmo tempo); 0 metadados sem uso para a tarefa do momento (ex.: contagens, IDs, datas técnicas na leitura). Checklist por tela assinado pelo revisor. |
| PAR-05 | Revelação progressiva | Controles secundários (tamanho de letra, preferências, ações raras do admin) ficam a 1 toque, não expostos o tempo todo. Na leitura, o cromo (cabeçalho e controles) se recolhe ao rolar para baixo e volta ao subir ou ao tocar; o texto ocupa ≥ 80% da altura do viewport durante a leitura. |
| PAR-06 | Lei de Hick | Nenhum conjunto de escolhas com > 7 opções sem agrupamento ou busca (menu principal, menu do admin, filtros). |

### 4.2 Tipografia e diagramação (TIP)

| ID | Requisito | O que é 9/10 |
|---|---|---|
| TIP-01 | Escala única e enxuta | Todos os tamanhos de texto vêm de tokens `--text-*`; no leitor, ≤ 7 tamanhos distintos computados (varredura de todos os nós de texto visíveis em todas as rotas, por viewport). 0 tamanhos arbitrários (`text-[…px/rem]`) em `app/` e `components/` fora de exceções comentadas (≤ 2). |
| TIP-02 | Hierarquia legível | Em toda página de leitura: h1 > h2 > h3 > corpo, cada nível ≥ 1,2× o seguinte em tamanho OU com diferença de tamanho ≥ 1,1× somada a mudança de família/peso; nenhum título menor que o corpo. Títulos em Inter Tight 300 com ≥ 24px (peso leve abaixo disso perde legibilidade). |
| TIP-03 | Corpo de leitura | Corpo 18–20px (390) e 20–22px (1440); entrelinha do corpo entre 1,4 e 1,7; parágrafos separados por espaço ≥ 0,75em ou recuo, nunca os dois. Suporta o espaçamento WCAG 1.4.12 sem corte. |
| TIP-04 | Medida da coluna | 45–75 caracteres por linha (390) e 60–75 (≥ 1024) em 100% dos parágrafos medidos (10 por página, via `Range.getClientRects`), nas 4 páginas de leitura. |
| TIP-05 | Leitura padronizada | Livro, contos, bíblia e mundo usam o MESMO componente de página de leitura (cabeçalho, corpo, fim de texto). Valores computados de h1, h2, p, rótulo de capítulo e coluna são idênticos entre os 4 tipos. **Nenhuma imagem, capa ou ilustração acima do título** nas páginas de leitura. |
| TIP-06 | Ritmo vertical | Espaços entre blocos (título→subtítulo, título→corpo, entre seções, antes do fim de texto) vêm de uma escala de tokens (múltiplos de 4px) e são idênticos entre os 4 tipos de leitura e entre telas equivalentes do admin. |

### 4.3 Controles de leitura (CTL)

| ID | Requisito | O que é 9/10 |
|---|---|---|
| CTL-01 | Caixa de controles única | Um só componente de controles em todas as páginas de leitura: mesma posição, mesmos controles na mesma ordem (ouvir, tamanho da letra, sumário e o que mais houver), mesma aparência em 390 e 1440. Onde um recurso não existe (ex.: sem áudio), o controle mostra o estado ("Áudio em breve") em vez de mudar o layout. Diff estrutural do DOM da caixa entre os 4 tipos = 0. |
| CTL-02 | Controles claros e persistentes | Cada controle com rótulo acessível, estado anunciado (tamanho atual, tocando/pausado), alvo ≥ 44px; a preferência de tamanho de letra persiste entre páginas e recarregamentos. |

### 4.4 Admin e conexões (ADM)

| ID | Requisito | O que é 9/10 |
|---|---|---|
| ADM-11 | Respiro e hierarquia no admin | Cada tela tem título de página (Inter Tight 300, token de título), no máximo 1 nível de subtítulo por seção, espaçamento entre seções ≥ 32px (390) e ≥ 48px (1440), linhas de lista/tabela com altura ≥ 48px, nenhum bloco de texto com > 75 caracteres por linha. Nenhuma tela com rolagem horizontal. |
| ADM-12 | Navegação do admin | Menu principal com ≤ 7 itens, agrupados por tarefa (escrever, publicar, leitoras, conexões, configurações); item atual marcado; de qualquer tela se volta ao painel em 1 toque. |
| ADM-13 | Painel de leitoras legível | Mostra, por obra, quantas leitoras abriram e quantas chegaram ao fim, com a **proporção em %** e uma barra comparável; ordenável; período selecionável; a pergunta "qual obra tem maior taxa de leitura até o fim?" é respondida sem cálculo e sem rolar (teste com 3 perguntas, respostas certas lidas na tela). Estados vazio, carregando e erro. Rótulos em linguagem simples, sem siglas. |
| ADM-14 | Conexões compreensíveis | Uma tela "Conexões" lista Instagram, Substack e os demais canais existentes, com: estado (conectado / não conectado / manual), o que a conexão faz, o que a autora precisa ter (ex.: conta profissional do Instagram), passo a passo em linguagem simples e a ação possível hoje (ex.: gerar e copiar peça, copiar link do RSS). 0 termos técnicos sem explicação (API, token, webhook…). Nada promete automação que o código não faz. |

### 4.5 Usabilidade e heurísticas (HEU)

| ID | Requisito | O que é 9/10 |
|---|---|---|
| HEU-11 | Estados completos | 100% das telas com dados têm estado vazio (com próxima ação), carregando (esqueleto nas proporções reais) e erro (com saída); revisão tela a tela. |
| HEU-12 | Feedback e prevenção de erro | Toda ação dá retorno visível ≤ 100ms (estado ocupado ou mudança); ações destrutivas pedem confirmação ou oferecem desfazer; campos validam no blur com mensagem clara ligada ao campo. |
| HEU-13 | Reconhecer em vez de lembrar | A leitora sempre sabe onde está (título da obra/capítulo visível ou a 1 toque, item de navegação atual marcado) e o que vem a seguir (fim de texto indica o próximo). Nenhum ícone sozinho sem rótulo acessível e tooltip/texto quando o significado não é universal. |
| HEU-14 | Linguagem | Todos os textos de interface em português claro, voz ativa, sem jargão; rótulos de botão dizem a ação ("Publicar agora", não "OK"). Revisão de todas as strings visíveis do leitor e do admin. |

### 4.6 Responsividade (RESP)

| ID | Requisito | O que é 9/10 |
|---|---|---|
| RESP-01 | Sem quebra em nenhuma largura | Em 320, 390, 768, 1024 e 1440: 0 rolagem horizontal, 0 sobreposição de elementos, 0 texto cortado ou fora da caixa, em todas as rotas do leitor e do admin. |
| RESP-02 | Layout pensado por largura | Em ≥ 1024 a leitura não estica além da medida (TIP-04) e os controles não ficam soltos longe do texto; em 390 nada essencial exige zoom; alvos ≥ 44px em 100% dos interativos (exceto links inline no texto). |

### 4.7 Acessibilidade (A11Y)

| ID | Requisito | O que é 9/10 |
|---|---|---|
| A11Y-11 | Automático | axe-core (Playwright) com 0 violações `serious` ou `critical` em todas as rotas do leitor e do admin, nos 2 viewports, inclusive com menus, sheets e diálogos abertos. |
| A11Y-12 | Teclado | As 14 tarefas de §3 concluíveis só com teclado; foco sempre visível; ordem de foco segue a leitura; foco preso em overlays e devolvido ao gatilho ao fechar. |
| A11Y-13 | Contraste | Texto de corpo ≥ 7:1; demais textos ≥ 4,5:1; componentes e ícones ≥ 3:1. Medido por script sobre as cores computadas. |
| A11Y-14 | Movimento e preferências | `prefers-reduced-motion` remove deslocamentos; zoom de 200% sem perda de conteúdo; nada depende só de cor. |

### 4.8 UI e boas práticas (UI / BP)

| ID | Requisito | O que é 9/10 |
|---|---|---|
| UI-01 | Alinhamento óptico | Em todos os botões do leitor e do admin, o centro da tinta (ícone + texto) fica a ≤ 1px do centro do botão (medidor de pixels, 2 viewports); ícones assimétricos compensados. |
| UI-02 | Consistência de componentes | 0 `<button>`, `<input>`, `<textarea>`, `<select>` crus fora de `components/ui` (exceto exceções comentadas ≤ 3); 0 cores literais fora de `app/globals.css`; toda variação visual vem de variantes do componente. |
| BP-01 | Qualidade de código | `npx tsc --noEmit` 0 erros; `npx eslint app components lib` 0 erros; testes e2e existentes de navegação/teclado passam; nenhum console.error nas rotas. |
| BP-02 | Storybook em dia | Todo componente alterado na rodada tem story atualizada mostrando os estados; o Storybook abre sem erro. |
| BP-03 | Estabilidade visual | CLS ≤ 0,02 em todas as páginas de leitura e na home (2 viewports); nenhuma fonte ou imagem desloca o texto ao carregar. |

## 5. Telas e fluxos a revisar

Leitor: home, livro (capítulos e epílogo), contos (cada personagem), bíblia (cada parte), mundo, personagens (ficha), perguntas ao mundo (lista e pergunta), busca, entrar, 404, erro, manutenção, menu e sheets (sumário, glossário, chat).
Admin: painel, texto (novo e edição), arquivo (banners, cadastros, configurações, imagens, conversas), leitoras, banners, conexões (nova), e os fluxos A1–A5.
