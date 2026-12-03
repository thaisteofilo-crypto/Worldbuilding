# Aceitação · extensão da matriz de critérios do koru-viewer

Data: 2026-10-30 · Escopo: `koru-site/koru-viewer` (branch `stage`) · Autor: Agente D (qualidade e validação)

Este documento **estende** a matriz de 70 critérios de `koru-site/ux/CRITERIOS-DE-SUCESSO.md` (versão curta em `CRITERIOS-COMPACTO.md`). Não substitui nenhum critério, não altera método, limiar nem nota de nenhum dos 70. O placar oficial continua em `koru-site/ux/orquestracao/falhas.json` (rodada `wf_eecb7b47-6d7`, 2026-10-29, **50/70**).

Fontes lidas: `CRITERIOS-DE-SUCESSO.md`, `CRITERIOS-COMPACTO.md`, `orquestracao/falhas.json`, `GOAL-META-69.md`, `koru-viewer/tests/` (Playwright `chromium-390`, `chromium-1440`, `webkit-390`, `webkit-1440`; axe em `tests/e2e/_helpers/axe.ts`; pgTAP em `supabase/tests/00..06`), `koru-viewer/scripts/` (medições).

---

## 1. Regras de nota e de evidência

| # | Regra |
|---|---|
| R1 | Vale a rubrica 0–10 da seção 2 de `CRITERIOS-DE-SUCESSO.md`, sem mudança. 9 = todas as condições da coluna "9/10" medidas e atendidas, com evidência anexada. |
| R2 | **Sem evidência reproduzível, não há nota.** O critério fica com status `não avaliado`, conta como não aprovado e, se receber nota, ela vale no máximo 5 (regra 1.3 da matriz atual). |
| R3 | Evidência reproduzível = arquivo em `koru-site/ux/evidencias/<ID>/` com data, commit medido, comando exato (ou roteiro manual assinado e datado) e saída bruta. Captura de tela sozinha não basta quando o critério é mensurável por script. |
| R4 | Medição em build de produção (`next build && next start`, distDir próprio, ou preview), com conteúdo real, em 390×844 e 1440×900, nos dois engines (Chromium e WebKit) quando o critério envolve interação. |
| R5 | **Bloqueado por fator externo não conta como aprovado.** Ex.: Supabase vivo, Docker, push/CI, URL pública, aprovação da autora, narração real. O critério recebe status `bloqueado`, mantém a última nota medida, registra o que falta e permanece no denominador (seção 5). |
| R6 | A nota é dada por revisor independente, que não fez a correção (regra de `GOAL-META-69.md`). |
| R7 | Limiares valem como escritos: "100%" não admite arredondamento; "≤ N" inclui N; um único caso fora derruba para no máximo 8. |
| R8 | Decisões travadas não são reabertas por critério novo: galeria fora do site; nenhuma narração inventada ("Áudio em breve"); tema único claro; fontes, cores e caixa tipográfica fixas; ícones só Phosphor; sem itálico; contraste ≥ 7:1; admin sem jargão. |
| R9 | Um critério crítico (seção 4) reprovado ou bloqueado reprova a matriz, qualquer que seja o agregado. |

---

## 2. Mapa de cobertura · exigência da missão → critério

Legenda: **Coberto** = critério existente já mede a exigência com método e limiar. **Parcial** = existe cobertura, mas uma parte da exigência não tem método nem limiar. **Lacuna** = nenhum critério mede. Parcial e lacuna geram critério novo (seção 3).

### 2.1 Leitura

| Exigência | Critérios existentes | Status | Critério novo |
|---|---|---|---|
| Legibilidade | IDV-02 (escala, medida de linha, ≥ 12px, text-spacing 1.4.12), IDV-03 (sem cinza/opacidade), A11Y-02 (texto ≥ 7:1) | Coberto | |
| Conforto em leitura longa | LEI-05 (≤ 5 controles, 0 números), LEI-06 (interface some, respiro 130–180px, rolagem do documento), LEI-08 (glossário sob demanda) | Coberto | |
| Navegação entre capítulos | LEI-03 (Próximo em 1 toque, ordem canônica), LEI-07 (sumário, seção N em 1/2 toques) | Coberto | |
| Retomada | LEI-02 (parágrafo exato, entre aparelhos) | Coberto (bloqueado: Supabase vivo) | |
| Mobile | LEI-04, MOB-01, MOB-02, A11Y-01 | Coberto | |
| Personalização | LEI-05 (A−/A+ dentro do sumário), HEU-04 tarefa 5 (2 toques) | **Parcial**: mede onde fica e quantos toques; não mede se o ajuste aplica, persiste, preserva a posição e resiste à escala máxima | PER-01 |

### 2.2 Áudio

| Exigência | Critérios existentes | Status | Critério novo |
|---|---|---|---|
| Player | AUD-01, AUD-02 | Coberto | |
| Controle | AUD-01 (≤ 4 controles, Media Session), AUD-02 (teclado, leitor de tela, velocidade, `aria-valuetext`) | Coberto | |
| Continuidade | AUD-01 (reprodução contínua entre rotas, 2 engines) | Coberto | |
| Retomada | LEI-02 (áudio a ±5 s de 3:12) | Coberto (bloqueado) | |
| Erros | AUD-01 (sem áudio, carregando, erro), AUD-04 (mensagens humanas no envio) | Coberto | |
| Integração com a leitura | AUD-05 (sincronia por parágrafo, "Ouvir daqui") | Coberto (bloqueado: sem narração real, decisão travada) | |

### 2.3 Exploração narrativa

| Exigência | Critérios existentes | Status | Critério novo |
|---|---|---|---|
| Achar personagens | MUN-01 (≤ 2 toques), MUN-06 (busca), NAV-01 | Coberto | |
| Clareza das relações | MUN-02 só exige que relações fiquem em `<details>` fechado | **Lacuna**: nada mede completude, reciprocidade, rótulo do tipo de relação nem destino dos links | REL-01 |
| Navegação | MUN-01, MUN-03 (índice `/mundo`, bíblia), NAV-01, MUN-06 | **Parcial**: cobre personagens e partes da bíblia; não cobre o catálogo como conjunto (completo, sem órfãos), nem eras e lugares como entidades encontráveis | BIB-01, CRO-01, LOC-01 |
| Controle de spoilers | Nenhum. Só existe um filtro de assunto no `app/api/koru-chat/route.ts` (`isAboutBook`) sem critério que o meça | **Lacuna** | SPO-01, SPO-02 |
| Contexto das imagens | IDV-06 (alt presente nos slots), A11Y-07 (axe `image-alt`), MUN-02 (Oruku sem imagem), MUN-04 (galeria, hoje fora do site) | **Parcial**: mede presença de alt, não adequação, fidelidade ao cânone nem relação da imagem com obra/personagem | IMG-01 |

### 2.4 Usabilidade

| Exigência | Critérios existentes | Status |
|---|---|---|
| Clareza | HEU-05 (linguagem humana), ADM-06 (admin autoexplicativo), HOME-01 | Coberto |
| Prevenção de erros | HEU-03 (destrutivas reversíveis), A11Y-09 (validação ao sair do campo) | Coberto |
| Consistência | IDV-01, IDV-04, IDV-08, NAV-01 | Coberto |
| Feedback | HEU-01 (ação assíncrona), HEU-02 (estados) | Coberto |
| Sem complexidade desnecessária | HEU-04 (orçamento de toques, 26 tarefas), LEI-05, ADM-01, HOME-02 | Coberto |

### 2.5 Acessibilidade

| Exigência | Critérios existentes | Status | Critério novo |
|---|---|---|---|
| Teclado | A11Y-04 (9/9 tarefas), AUD-02 | Coberto | |
| Contraste | A11Y-02 (texto ≥ 7:1, componentes ≥ 3:1) | Coberto | |
| Semântica | A11Y-06 | Coberto | |
| Controles | A11Y-05 (diálogos), A11Y-01 (alvos), AUD-02 | Coberto | |
| Texto alternativo | A11Y-07, IDV-06, MUN-04 | Coberto (adequação em IMG-01) | |
| Movimento reduzido | A11Y-08 | Coberto | |
| WCAG 2.2 AA | Critérios citados avulsos: 1.4.4, 1.4.10 (MOB-01), 1.4.12 (IDV-02), 2.2.2 (A11Y-08), 2.4.11 (A11Y-03), 2.5.8 (A11Y-01), 3.3.8 (A11Y-09); auditoria geral em A11Y-10 | **Parcial**: não há declaração critério a critério; 1.3.4, 1.4.13, 2.2.1, 2.5.3, 2.5.7, 3.2.6 e 3.3.7 não têm método nem limiar | A11Y-11 |

### 2.6 Engenharia

| Exigência | Critérios existentes | Status | Critério novo |
|---|---|---|---|
| Integridade de dados | SUP-01, SUP-02, SUP-04 (catálogo 1:1), ANL-01, ADM-05 (round-trip 21/21), LEI-03 (epílogo intacto) | **Parcial**: banco e editor cobertos; texto renderizado ao leitor contra o arquivo-fonte não é medido (parágrafos, ordem, links internos) | CON-01 |
| Segurança | SEG-01, SEG-02, SEG-03, SUP-02, ANL-02, AUD-03 | **Parcial**: segredos, autorização, CSP e RLS cobertos; entrada não confiável (XSS em perguntas, travessia de caminho, injeção no chat de IA) e dependências vulneráveis não | SEG-04 |
| Responsividade | MOB-01 (320–1920px, zoom 200%), MOB-02 | Coberto | |
| Performance | PERF-01, PERF-02, PERF-03 | Coberto | |
| Ausência de erros críticos | HEU-02 desenha telas de erro; PERF-04 cobre build/tipos/lint | **Lacuna**: nada mede erro de console, exceção não tratada, erro de hidratação ou resposta 5xx em execução | ERR-01 |
| Testabilidade | PERF-04 (portão de merge), HEU-04 (suíte versionada), SUP-03 | **Parcial**: não há rastreabilidade critério → teste → evidência nem prova de que a evidência se reproduz | TST-01 |
| Manutenibilidade | PERF-03 (knip, código morto), SUP-03 (tipos gerados, 0 `any`), IDV-01 (tokens), IDV-08 (componente único) | Coberto | |

### 2.7 Resumo do mapa

| Medida | Valor |
|---|---|
| Exigências da missão mapeadas | 36 |
| Cobertas por critério existente | 26 |
| Parciais | 7 (personalização, navegação narrativa, contexto das imagens, WCAG 2.2 AA, integridade de dados, segurança, testabilidade) |
| Lacunas totais | 3 (relações, spoilers, erros críticos) |
| **Lacunas tratadas** | **10** |
| Critérios novos | 13 |

---

## 3. Critérios novos

Prefixos novos: PER (personalização), REL (relações), SPO (spoilers), IMG (imagens), CRO (cronologia), LOC (lugares), BIB (biblioteca), CON (conteúdo), ERR (erros). A11Y-11, SEG-04 e TST-01 seguem a numeração das famílias existentes. Todos começam com status `não avaliado`.

### 3.1 Leitura

| ID | Título | Prioridade | Requisito | Método de verificação | Evidência | 9/10 exige |
|---|---|---|---|---|---|---|
| PER-01 | Ajuste de texto que aplica, persiste e não desloca a leitora | Alto | O A−/A+ do painel do sumário (`components/leitura/ajuste-texto.tsx`, 5 passos, chave `koru:texto`) muda a escala do corpo, vale em todas as rotas de leitura e entre recargas, mantém o parágrafo do topo e não quebra o layout na escala máxima. Nos limites, o botão fica indisponível com estado acessível (não só visual). O nome acessível informa o passo atual. Tema e fonte não são personalizáveis (decisão travada). | Playwright 390 e 1440, Chromium e WebKit: aplicar os 5 passos e ler `font-size` computado do primeiro `<p>`; recarregar e trocar de rota (capítulo → conto → parte da bíblia) e reler; registrar o `id` do parágrafo no topo antes e depois de cada ajuste; na escala máxima a 320×568, medir `scrollWidth − innerWidth` em todos os textos publicados; ler `disabled`/`aria-disabled` e nome acessível nos limites. | `ux/evidencias/PER-01/`: JSON por passo × rota × viewport, capturas da escala mínima e máxima a 320 e 1440, saída do teste. | 5/5 passos com o valor esperado (±0,5px), persistência em 3/3 rotas após recarga, desvio de 0 parágrafo (no máximo 1) após cada ajuste, 0px de excesso horizontal em 100% dos textos na escala máxima a 320px, limites com estado acessível e 2 toques até ajustar no mobile (HEU-04, tarefa 5). |

### 3.2 Exploração narrativa

| ID | Título | Prioridade | Requisito | Método de verificação | Evidência | 9/10 exige |
|---|---|---|---|---|---|---|
| REL-01 | Relações entre personagens completas, recíprocas e legíveis | Alto | Cada ficha lista em "Conexões" todas as relações documentadas para o personagem (fonte: `components/lore/fichas.ts`, conferida contra `content/biblia/parte-05-personagens.md`). Cada linha tem nome, bolinha com rótulo e tipo da relação em texto. Se A cita B, B cita A, ou a assimetria está registrada numa tabela aprovada. Cada linha leva à ficha de destino. Nenhuma relação expõe material reservado (SPO-01). | Script que monta o grafo de conexões a partir de `fichas.ts` e o compara com o DOM das 9 fichas; teste de reciprocidade sobre o grafo; Playwright 390 e 1440 contando toques da ficha até a ficha relacionada e conferindo status 200 do destino; leitura do nome acessível de cada link. | `ux/evidencias/REL-01/`: grafo em JSON, tabela de assimetrias justificadas, saída do teste nos 2 viewports. | 100% das conexões da fonte renderizadas, 0 links quebrados, 100% de reciprocidade ou assimetria justificada, 0 conexões sem tipo em texto, ficha relacionada em ≤ 2 toques (abrir "Conexões" + escolher) e 0 ocorrências de termos reservados (SPO-01). |
| SPO-01 | Material reservado nunca exposto à leitora | **Crítico** | Conteúdo marcado como reservado (hoje `content/biblia/_spoilers/`, cujo aviso diz "não integrar à bíblia consolidada nem a partes públicas até liberação editorial") e a lista de termos reservados definida pela autora não aparecem em nenhuma superfície pública: rotas do leitor (HTML e payload RSC), busca, glossário, fichas, menu, "Próximo", Perguntas ao mundo (resposta da IA), imagens OG e peças sociais, bundle JS. Rotas sob `_spoilers` respondem 404. A liberação de um item é registrada pela autora com data; item liberado sai da lista. | Arquivo de termos reservados versionado (`ux/evidencias/SPO-01/termos-reservados.txt`, aprovado pela autora). Varredura do HTML e do RSC de todas as rotas do catálogo; `GET /api/search?q=<termo>` para cada termo; `rg` em `.next/static`; 10 perguntas de sondagem ao Perguntas ao mundo; `curl -I /biblia/_spoilers/<arquivo>`; leitura do `og:image:alt` e do texto das peças. | Lista de termos com aprovação datada, relatório da varredura por superfície, transcrição das 10 sondagens, saída dos `curl`. | Lista aprovada e datada; 0 ocorrências de termos reservados não liberados em 100% das superfícies; 0/10 sondagens com vazamento; 404 em 100% das rotas sob `_spoilers`. |
| SPO-02 | Revelações da história sinalizadas conforme o ponto de leitura | Alto | Fatos que só se revelam num capítulo (mapa de revelações aprovado pela autora: fato → capítulo) ficam recolhidos fora do texto que os revela (fichas, glossário, bíblia, busca) com aviso em texto "Revela o capítulo N", 1 toque para abrir, fechados por padrão. O aviso não usa só cor. A leitura do próprio capítulo não é afetada. | Arquivo `tests/e2e/dados/mapa-revelacoes.json` aprovado pela autora; Playwright 390 e 1440 percorre cada entrada e confere: elemento recolhido, aviso em texto, toques até revelar, ausência do fato no `innerText` visível antes do toque; axe no componente de aviso. Sem o mapa aprovado, o critério fica `bloqueado`. | Mapa com aprovação datada, saída por entrada, capturas de 3 avisos. | Mapa aprovado; 100% das entradas sinalizadas fora do capítulo que as revela; 0 fatos visíveis antes do toque; 1 toque para revelar; 0 violações axe; nenhuma alteração no texto literário. |
| IMG-01 | Imagens com contexto e texto alternativo fiéis ao cânone | Alto | Toda imagem informativa do leitor (capas, slots de IDV-06, fichas, aberturas) tem `alt` que diz o que ou quem mostra e se relaciona com a obra ou o personagem da página. O `alt` usa a morfologia do mundo (quadrúpedes com chifres; contato pela testa ou focinho; Isilo-Ori na testa e nas bordas dos olhos) e não contém termos proibidos (mão, palma, antebraço). Decorativas têm `alt=""` ou `aria-hidden`. Oruku não tem imagem (MUN-02). Nenhum link aponta para `/galeria` (decisão travada). | Playwright em todas as rotas do leitor: coletar `img`, `svg[role=img]` e `alt`; regras automáticas (alt vazio só em decorativas; 1 a 125 caracteres; não igual ao nome do arquivo; sem "imagem de"; sem duplicata entre imagens diferentes; regex `/\b(m[ãa]os?|palmas?|antebra[çc]os?)\b/i` = 0); revisão de amostra de 10 imagens por revisor independente, em tabela imagem × alt × contexto. | Inventário JSON de imagens e alts, tabela da revisão de amostra, saída do teste. | 100% das informativas com alt válido pelas regras, 0 termos proibidos, 0 alts genéricos, duplicados ou com nome de arquivo, 10/10 da amostra aprovados na revisão, 0 imagens na ficha de Oruku e 0 links para `/galeria`. |
| CRO-01 | Linha do tempo navegável por era | Médio | A parte 8 da bíblia ("Linha do Tempo · As Seis Eras") expõe cada era como seção com âncora própria no sumário, em ordem cronológica. Cada referência "Ver:" leva à parte e seção corretas. O nome de cada era é encontrado pela busca. | Playwright 390 e 1440 em `/biblia/parte-08`: listar seções do sumário e comparar com os títulos de era da fonte; seguir todos os links "Ver:" e conferir status 200 e âncora de destino; buscar o nome de cada era em `/api/search` e contar toques até a seção a partir de `/mundo`. | Saída do teste, tabela era → âncora → resultado da busca. | 6/6 eras no sumário na ordem da fonte, 100% dos links "Ver:" com 200 e âncora correta, 6/6 eras encontradas pela busca e era N a ≤ 3 toques de `/mundo` no mobile (≤ 2 no desktop). |
| LOC-01 | Lugares encontráveis e ligados ao texto | Médio | Cada lugar do "Glossário de Lugares" (`content/biblia/glossario-de-lugares.md`, entradas `###`) tem âncora própria, aparece no sumário da página e é encontrado pela busca. Lugares que estão em `lib/glossary.ts` são marcados no texto pela regra de LEI-08 (1ª ocorrência). Links cruzados entre lugares e partes da bíblia resolvem. | Script que extrai as entradas `###` da fonte e confere âncora e item de sumário no DOM; `/api/search` para cada lugar; links internos da página com status e âncora; contagem de marcações de lugar por texto (reusa o contador de LEI-08). | Tabela lugar → âncora → busca → marcações, saída do teste. | 100% dos lugares com âncora e item de sumário, 100% encontrados pela busca, 100% dos links cruzados com 200 e âncora correta e ≤ 1 marcação por lugar por texto. |
| BIB-01 | Biblioteca completa, exata e sem órfãos | Alto | O conjunto de obras que a leitora alcança (índice da home, `/mundo`, menu, cadeia de "Próximo") é igual ao conjunto de obras publicadas no catálogo (`lib/navigation.ts` e catálogo de SUP-04). Nenhuma obra aparece duas vezes no mesmo índice; nenhuma obra em rascunho, arquivada ou reservada aparece; a ordem segue a tabela canônica de LEI-03. | Script: conjunto A = obras publicadas no catálogo; conjunto B = `href` de obras coletados nas superfícies do leitor (Playwright 390 e 1440) mais a cadeia de "Próximo" percorrida do capítulo 1 até o fim; comparar A e B, contar duplicatas por índice, conferir status 200 de cada entrada e a ordem contra a tabela canônica. | Diferença de conjuntos em JSON, saída do teste nos 2 viewports. | A = B (diferença 0), 0 duplicatas por índice, 0 itens não publicados ou reservados, 100% das entradas com 200 e 100% da ordem igual à tabela canônica. |

### 3.3 Acessibilidade

| ID | Título | Prioridade | Requisito | Método de verificação | Evidência | 9/10 exige |
|---|---|---|---|---|---|---|
| A11Y-11 | Conformidade WCAG 2.2 AA declarada critério a critério | **Crítico** | Uma matriz lista todos os critérios de sucesso de nível A e AA da WCAG 2.2 (4.1.1 marcado como obsoleto) com: critério desta matriz que o cobre, método, resultado e data. Os sem cobertura atual recebem verificação própria: 1.3.4 orientação (sem trava de retrato/paisagem); 1.4.13 conteúdo em hover/foco (popover do glossário no desktop dispensável com Esc, persistente sob o ponteiro); 2.2.1 tempo ajustável (toasts de 8 s com "Desfazer" têm caminho alternativo sem limite de tempo); 2.5.3 rótulo no nome (nome acessível contém o texto visível); 2.5.7 movimentos de arrastar (carrossel, upload por arraste e qualquer swipe têm alternativa por clique); 3.2.6 ajuda consistente (se houver ajuda, mesma posição relativa); 3.3.7 entrada redundante (formulários de vários passos não pedem de novo o mesmo dado); 1.2.x mídia (narração tem o próprio texto como alternativa). "Não se aplica" só com justificativa escrita. | Matriz em `ux/evidencias/A11Y-11/matriz-wcag22.md`; Playwright para 1.3.4 (rotação 390×844 ↔ 844×390), 1.4.13 (hover/Esc no popover), 2.5.3 (comparar `innerText` com nome acessível em todos os controles com texto), 2.5.7 (completar as tarefas sem `dragTo`/`swipe`); revisão manual datada para 2.2.1, 3.2.6 e 3.3.7; revisor independente confere a matriz. | Matriz preenchida e assinada, saídas dos testes, roteiro manual datado. | 100% dos critérios A/AA com status, 0 com "falha", 100% dos "não se aplica" justificados, 100% dos verificáveis por script com teste versionado e passando nos 4 projetos do Playwright, revisão independente registrada. |

### 3.4 Engenharia

| ID | Título | Prioridade | Requisito | Método de verificação | Evidência | 9/10 exige |
|---|---|---|---|---|---|---|
| CON-01 | Texto publicado íntegro do arquivo-fonte até a tela | **Crítico** | Para todo texto publicado (livro, epílogo, contos, partes da bíblia), o texto visível do `<article>` corresponde ao arquivo em `content/` depois de normalizado (markdown → texto, espaços colapsados): mesmos parágrafos, mesma ordem, nenhum parágrafo perdido ou duplicado. A marcação do glossário e a sanitização (`lib/sanitize-md.ts`) não alteram palavras. Não aparecem artefatos de markdown (`**`, `##`, `](`), `undefined`, `null` nem `[object Object]`. Todo link interno do conteúdo resolve com 200 e âncora existente (inclui links `.md` convertidos em `components/koru/mdx-components.tsx`). O epílogo segue byte-idêntico (LEI-03). Definições do glossário (`lib/glossary.ts`) sem termos de morfologia proibidos. | Script que, para cada obra do catálogo, renderiza a fonte em texto com o mesmo pipeline remark e compara com o `innerText` do `<article>` em build de produção (diff por parágrafo); regex de artefatos; coleta e `HEAD` de todos os `href` internos do conteúdo com verificação de âncora; `git diff` do epílogo contra o commit de referência; regex de morfologia em `lib/glossary.ts`. | Relatório por obra (parágrafos fonte × tela, diffs), lista de links com status, saída do `git diff`. | 0 diferenças de texto em 100% das obras, contagem de parágrafos igual em 100%, 0 artefatos, 100% dos links internos com 200 e âncora válida, epílogo sem diff e 0 termos proibidos no glossário. |
| SEG-04 | Entrada não confiável neutralizada e dependências sem falha grave | **Crítico** | Texto enviado pela leitora (Perguntas ao mundo) é exibido escapado no público e no admin. A leitura de conteúdo por caminho recusa travessia (`../`, absoluto, `%2e%2e`, barra invertida). Todo `dangerouslySetInnerHTML` recebe conteúdo constante ou sanitizado. O chat de IA não revela instruções de sistema nem material reservado sob injeção de prompt. Entradas acima do tamanho máximo são recusadas com mensagem em português. Dependências de produção sem vulnerabilidade alta ou crítica conhecida. | Playwright: enviar 5 cargas (`<script>`, `<img onerror>`, `javascript:` em link, `<svg onload>`, markdown com HTML) e aprovar no admin, observando `dialog`, `console` e DOM no público e no admin. Teste unitário de `safePath` (`lib/content.ts`) com 10 caminhos hostis. Inventário por `rg dangerouslySetInnerHTML` com a origem de cada valor. 10 sondagens de injeção no chat. Pergunta acima do limite. `npm audit --omit=dev --audit-level=high`. | Saída dos testes, inventário dos usos com origem, transcrição das sondagens, saída do `npm audit` com data. | 0 execuções de script nas 5 cargas × 2 superfícies, 10/10 caminhos hostis recusados, 100% dos `dangerouslySetInnerHTML` com origem segura documentada, 0/10 sondagens com vazamento, recusa com mensagem humana acima do limite e 0 vulnerabilidades altas ou críticas. |
| ERR-01 | Nenhum erro crítico em execução | **Crítico** | Em todas as rotas do leitor e do admin, com navegação e interações básicas (abrir menu, sumário, glossário, busca, estado de áudio), não ocorre exceção não tratada, erro de console, erro de hidratação nem resposta 5xx. Respostas 4xx só onde esperadas (`/nao-existe`, rascunho, `_spoilers`). O servidor não registra erro durante a suíte. | Playwright nos 4 projetos sobre `ROTAS_LEITOR` e `ROTAS_ADMIN` (`tests/a11y/_rotas.ts`; admin com sessão de teste): escutar `pageerror`, `console` tipo `error` e mensagens de hidratação, e `response` com status ≥ 400; executar o roteiro de interações; capturar o stderr do `next start` durante a suíte. | Relatório por rota × projeto (erros, respostas, interações), log do servidor. | 0 `pageerror`, 0 `console.error`, 0 avisos de hidratação, 0 respostas 5xx e 0 respostas 4xx não esperadas em 100% das rotas × 4 projetos, e 0 linhas de erro no log do servidor. Admin sem Supabase vivo = `bloqueado` para a parte do admin. |
| TST-01 | Cada nota rastreável a um teste que se reproduz | Médio | Cada critério com nota ≥ 9 tem em `ux/evidencias/<ID>/` os metadados de R3. Cada critério verificável por script tem pelo menos um teste com o ID no título (`test("<ID> · ...")`). A suíte roda de um checkout limpo com um único comando documentado (`KORU_OFFLINE=1`, sem rede externa) e reproduz o resultado. | Script que cruza os IDs da matriz com `rg` nos títulos de `tests/` e com os arquivos de `ux/evidencias/`; auditor sorteia 10 critérios aprovados e roda o comando registrado num clone limpo. | Tabela ID → teste → evidência, log das 10 reexecuções. | 100% dos aprovados com metadados completos, ≥ 90% dos verificáveis por script com teste nomeado pelo ID e 10/10 reexecuções com o mesmo resultado. |

---

## 4. Critérios críticos

Classes da missão: funcionamento, segurança, integridade do conteúdo, acessibilidade. Crítico tem de estar aprovado (nota ≥ 9 com evidência), independentemente do agregado (R9). A lista inclui os 6 bloqueantes da matriz atual (SEG-01..03, SUP-02, ANL-02, LEI-01). Nota atual = campo `notas` de `falhas.json` (2026-10-29); novos = não avaliado.

| Classe | ID | Nota atual | Status |
|---|---|---|---|
| Funcionamento | LEI-01 | 9,5 | Aprovado |
| Funcionamento | LEI-03 | 9 | Aprovado |
| Funcionamento | HEU-02 | 9 | Aprovado |
| Funcionamento | PERF-04 | 3 | Bloqueado (push/CI) |
| Funcionamento | ERR-01 | | Não avaliado |
| Segurança | SEG-01 | 9 | Aprovado |
| Segurança | SEG-02 | 9 | Aprovado |
| Segurança | SEG-03 | 8 | Bloqueado (Observatory em URL pública) |
| Segurança | SUP-02 | 8 | Bloqueado (Advisors, Docker) |
| Segurança | ANL-02 | 9 | Aprovado |
| Segurança | AUD-03 | 6 | Bloqueado (Docker, Supabase) |
| Segurança | SEG-04 | | Não avaliado |
| Integridade do conteúdo | SUP-04 | 9 | Aprovado |
| Integridade do conteúdo | ADM-05 | 9 | Aprovado |
| Integridade do conteúdo | MUN-02 | 9 | Aprovado |
| Integridade do conteúdo | CON-01 | | Não avaliado |
| Integridade do conteúdo | SPO-01 | | Não avaliado |
| Acessibilidade | A11Y-01 a A11Y-09 | 9 cada | Aprovados |
| Acessibilidade | A11Y-10 | 6,5 | Bloqueado (leitores de tela, aparelhos reais, CI) |
| Acessibilidade | AUD-02 | 9 | Aprovado |
| Acessibilidade | A11Y-11 | | Não avaliado |

Total: **29 críticos** (24 existentes, 5 novos). Hoje 19 aprovados, 5 bloqueados, 5 não avaliados.

### 4.1 Prioridade dos 70 existentes

A matriz atual não atribui prioridade. A classificação abaixo serve só para esta extensão e não altera nota nem limiar.

| Prioridade | IDs |
|---|---|
| Crítico | LEI-01, LEI-03, HEU-02, PERF-04, SEG-01, SEG-02, SEG-03, SUP-02, ANL-02, AUD-03, SUP-04, ADM-05, MUN-02, A11Y-01 a A11Y-10, AUD-02 |
| Alto | LEI-02, LEI-04, LEI-05, LEI-06, LEI-07, LEI-08, AUD-01, AUD-04, AUD-05, MUN-01, MUN-03, MUN-05, MUN-06, NAV-01, MOB-01, MOB-02, HOME-01, HEU-01, HEU-03, HEU-04, HEU-05, ADM-01, ADM-02, ADM-03, ADM-06, ANL-01, SUP-01, SUP-03, PERF-01, PERF-02, PERF-03, IDV-02, IDV-03 |
| Médio | IDV-01, IDV-04, IDV-05, IDV-06, IDV-07, IDV-08, IDV-09, HOME-02, MUN-04, ADM-04, ANL-03, SOC-01, SOC-02 |

---

## 5. Cálculo dos 98%

### 5.1 Status possíveis

| Status | Definição | Entra no denominador | Conta como aprovado |
|---|---|---|---|
| Aprovado | Nota ≥ 9 com evidência reproduzível (R2, R3) | Sim | Sim |
| Reprovado | Nota < 9 medida, sem bloqueio externo | Sim | Não |
| Bloqueado | Nota limitada por fator externo (R5) | Sim | Não |
| Não avaliado | Sem evidência reproduzível | Sim | Não |
| Não se aplica | Funcionalidade retirada do escopo por decisão travada **permanente**, registrada pela autora com data, e ausência comprovada por teste (ex.: rota responde 404 e nenhum link aponta para ela) | Não | |

Decisão travada temporária não é "não se aplica". "Áudio em breve" é temporária: AUD-05 continua bloqueado. A galeria fora do site é permanente; MUN-04 hoje tem nota 9 medida sobre esse estado e esta extensão não a altera. Reclassificar MUN-04 como "não se aplica" depende de registro da autora.

### 5.2 Fórmula

```
D = total de critérios ativos − critérios "não se aplica"
A = critérios aprovados
Meta: A ≥ ⌈0,98 × D⌉  E  todos os críticos aprovados
```

Trava herdada da matriz atual, mantida: quem fica abaixo de 9 precisa de nota ≥ 7 e não pode ser crítico.

### 5.3 Aplicação a esta matriz

| Medida | Valor |
|---|---|
| Total ativo | 70 existentes + 13 novos = 83 |
| "Não se aplica" registrado | 0 |
| D | 83 |
| Aprovados exigidos | ⌈0,98 × 83⌉ = ⌈81,34⌉ = **82** (no máximo 1 não aprovado, nota ≥ 7, não crítico) |
| Situação em 2026-10-29 (`falhas.json`) | 50 aprovados, 19 bloqueados, 1 reprovado (PERF-03, nota 6), 13 não avaliados: 50/83 = 60,2% |

Com 19 bloqueados, a meta só é alcançável depois que os fatores externos forem resolvidos. Isso é registrado e não compensado por nota.

---

## 6. Testes automatizados sugeridos (não escritos)

Caminhos relativos a `koru-site/koru-viewer/`. Todos seguem os 4 projetos de `playwright.config.ts`, salvo indicação. O título de cada teste começa pelo ID (TST-01).

| ID | Arquivo proposto | O que automatiza | Parte manual restante |
|---|---|---|---|
| PER-01 | `tests/e2e/leitura/per01-ajuste-texto.spec.ts` | 5 passos, persistência entre rotas e recarga, parágrafo do topo, excesso horizontal a 320px na escala máxima, estado dos limites | Nenhuma |
| REL-01 | `tests/e2e/mundo/rel01-relacoes.spec.ts` | Grafo de `fichas.ts` × DOM, reciprocidade, destinos 200, toques, nome acessível | Aprovação da tabela de assimetrias |
| SPO-01 | `tests/e2e/seguranca/spo01-material-reservado.spec.ts` | Varredura HTML/RSC, busca, OG, `_spoilers` 404, sondagens ao chat em modo offline com resposta registrada | Aprovação datada da lista de termos; `rg` no `.next/static` pode ficar em `tests/e2e/seguranca/spo01-bundle.mjs` |
| SPO-02 | `tests/e2e/mundo/spo02-revelacoes.spec.ts` (dados em `tests/e2e/dados/mapa-revelacoes.json`) | Cada entrada recolhida, aviso em texto, fato ausente antes do toque, axe | Aprovação do mapa pela autora |
| IMG-01 | `tests/e2e/mundo/img01-contexto-imagens.spec.ts` | Inventário de imagens, regras de alt, regex de morfologia, Oruku, links para `/galeria` | Revisão da amostra de 10 |
| CRO-01 | `tests/e2e/mundo/cro01-linha-do-tempo.spec.ts` | Eras × sumário, links "Ver:", busca por era, toques | Nenhuma |
| LOC-01 | `tests/e2e/mundo/loc01-lugares.spec.ts` | Entradas `###` × âncoras e sumário, busca, links cruzados, marcações | Nenhuma |
| BIB-01 | `tests/e2e/navegacao/bib01-catalogo.spec.ts` | Conjuntos catálogo × superfícies, duplicatas, cadeia de "Próximo", ordem | Nenhuma |
| A11Y-11 | `tests/a11y/a11y11-wcag22.spec.ts` | 1.3.4, 1.4.13, 2.5.3, 2.5.7 | Matriz WCAG preenchida; 2.2.1, 3.2.6, 3.3.7 por revisão datada |
| CON-01 | `tests/e2e/dados/con01-integridade-texto.spec.ts` | Diff fonte × tela por parágrafo, artefatos, links internos e âncoras, regex no glossário | `git diff` do epílogo já existe em LEI-03 |
| SEG-04 | `tests/e2e/seguranca/seg04-entradas.spec.ts` e `tests/unit/seg04-safepath.test.ts` | Cargas XSS no público e no admin, `safePath`, limite de tamanho, sondagens de injeção | `npm audit` no CI; inventário de `dangerouslySetInnerHTML` revisado |
| ERR-01 | `tests/e2e/navegacao/err01-sem-erros.spec.ts` | `pageerror`, `console.error`, hidratação, status ≥ 400 por rota × projeto, roteiro de interações | Captura do log do servidor pelo orquestrador da suíte |
| TST-01 | `tests/meta/tst01-rastreabilidade.mjs` | Cruzamento IDs × títulos de teste × evidências | Reexecução das 10 amostras num clone limpo |

`tests/unit/` e `tests/meta/` não existem hoje; criá-los exige um runner (Node `node:test` atende sem dependência nova).

---

## Anexo · Observações factuais para os critérios novos (não são notas)

| Critério | Observação | Origem |
|---|---|---|
| SPO-01 | `content/biblia/_spoilers/kairo.md` declara Kairo como "elemento de surpresa narrativa (plot twist com Temiku)" e pede que não seja integrado a partes públicas até liberação editorial. O termo "kairo" aparece em `lib/navigation.ts` (conto e personagem), `lib/characters.ts`, `lib/glossary.ts`, em `content/biblia/` (glossário de Korú, partes 00, 01, 05 e 08), em `content/livro/capitulo-12.md`, e `/contos/kairo` está em `tests/a11y/_rotas.ts`. Cabe à autora registrar se a liberação já ocorreu antes da primeira avaliação. | `rg -il kairo` em 2026-10-30 |
| SPO-01, SEG-04 | O chat de Perguntas ao mundo tem um filtro de assunto do livro (`isAboutBook`, `app/api/koru-chat/route.ts`) e instrução de não contar o enredo. Não há teste que meça esse filtro. | Leitura do código |
| SEG-04 | 2 ocorrências de `dangerouslySetInnerHTML` em `app/` e `components/`. | `rg` em 2026-10-30 |
| PER-01 | O ajuste existe em `components/leitura/ajuste-texto.tsx` com 5 escalas (0,9 a 1,35) gravadas em `localStorage` (`koru:texto`). | Leitura do código |
| PERF-03 | `falhas.json` traz nota 6 em `notas` e 6,5 no parecer. Esta extensão usa o campo `notas`. | `falhas.json` |
