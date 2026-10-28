# P8 · Planilha final e portão

Data: 2026-10-28 · Branch `stage` · Commits da P8: `6a2b925`, `ce80ff6` e o commit final da P8 (mesma branch).

## Como foi medido

| Bateria | Ambiente | Resultado |
|---|---|---|
| `npx tsc --noEmit` | local | 0 erros |
| `npx eslint . --max-warnings=0` | local | 0 erros, 0 avisos |
| `npx knip` | local | 0 arquivos, exports e dependências sem uso |
| `npx next build` | sem variáveis do Supabase (igual ao CI) | passa; 51 páginas |
| `scripts/test-authz.ts` | estático | todas as rotas de API classificadas |
| `grep service_role .next/static` | build | 0 ocorrências |
| Supressões novas desde `73876f2` (`@ts-ignore`, `@ts-expect-error`, `eslint-disable`) | `git diff` | 0 (as 4 que existiam foram removidas) |
| Playwright, leitor (a11y, orçamento, home, leitura, mundo, navegação, dados, peças) | produção `next start`, Chromium 390 e 1440 | 345 passaram, 0 falharam na última rodada (1 teste de glossário corrigido depois, por espera de hidratação) |
| Playwright, admin, áudio e orçamento do admin | `next dev` + `KORU_OFFLINE=1`, Chromium 390 e 1440 | 112 passaram, 1 instável (ADM-04 em 390, ver pendências) |
| Lighthouse CI (mediana de 3, mobile) | produção | ver `lighthouse-resumo.md` |

Os testes pulados são os que dependem do banco (galeria e perguntas sem dados, admin sem sessão em produção, contagem de eventos) ou do WebKit (não rodado nesta máquina).

## Lighthouse (mobile, mediana de 3, build de produção, sem banco)

Ver `lighthouse-resumo.md`. Accessibility entre 98 e 100 e Best Practices 100 em todas as rotas, com CLS 0. Performance fica entre 72 e 87: o LCP vai de 3,6 a 4,9 s e o JS da primeira carga de 270 a 314 KB gzip. O admin, sem sessão em produção, mede o `/entrar`.

## Notas por critério

Rubrica da matriz: sem evidência, a nota máxima é 5. "Dono" é o pacote que mediu. Quando a nota vem do pacote dono, a evidência está em `ux/evidencias/<ID>/`.

| ID | Nota | Evidência / motivo |
|---|---|---|
| IDV-01 | 8 | Tokens únicos (P0). Sem varredura completa de `var()` nesta rodada. |
| IDV-02 | 8 | Fontes self-hosted, sem itálico. Agora só o subconjunto latin (o latin-ext não cobria nenhum caractere a mais). Escala medida pela P0. |
| IDV-03 | 8 | Primitivos da P0. Revisão lado a lado pendente. |
| IDV-04 | 9 | "Entrar" virou pílula secundária: 1 pílula preta por dobra na home e no leitor. |
| IDV-05 | 3 | **Série Doppler (emenda 3) não implementada.** A capa granulada continua em cards, aberturas, player e OG. Fica para um pacote próprio (gerador procedural + fidelidade aos 16 SVGs). |
| IDV-06 | 8 | Espaços de imagem (`Ilustracao` + `IlustracaoSlot`), placeholder `#EDF0E9`, proporção fixa (CLS 0), 0 SVGs em `public/ilustracoes`, troca em Arquivo · Home do site. Sem imagem real enviada (sem Supabase), então a troca não foi medida ponta a ponta. |
| IDV-07 | 9 | `label` obrigatória no `CharacterDot` (tipo). axe sem violação de imagem em todas as rotas. |
| IDV-08 | 8 | Cor por personagem vem de `lib/characters.ts`. A emenda Doppler muda a fonte da cor. |
| IDV-09 | 5 | Revisão lado a lado com a autora não feita. |
| HOME-01 | 9 | P1 + orçamento (tarefa 1: 1 toque, 0 rolagem, produção). |
| HOME-02 | 9 | P1 (focáveis ≤ 25, carrossel sem clones). |
| LEI-01 | 9 | Tarefa 1 em 1 toque, sem conta. Texto agora no HTML inicial: visível sem JavaScript (`tests/a11y`). |
| LEI-02 | 8 | Tarefa 2 em 1 toque, produção. Retomada entre aparelhos depende do Supabase. |
| LEI-03 | 9 | Tarefa 3 em 1 toque. |
| LEI-04 | 9 | P2. |
| LEI-05 | 9 | Tarefa 5 dentro do limite. |
| LEI-06 | 9 | Corrigido: o cabeçalho não voltava ao tocar no texto (o cromo não avisava o cabeçalho). |
| LEI-07 | 9 | Tarefa 4 em 2/1 toques. |
| LEI-08 | 9 | Tarefa 8 em 1 toque. |
| AUD-01 | 8 | Tarefa 6 em 1 toque, só com a faixa de demonstração (offline). |
| AUD-02 | 7 | P2. Media Session no iOS sem medição. |
| AUD-03 | 5 | Transcodificação (ffmpeg) não existe; só M4A já exportado. |
| AUD-04 | 8 | Tarefa 19 em 3 ações (offline). |
| AUD-05 | 8 | Tarefa 7 em 2/1 toques (offline). |
| MUN-01 | 9 | Tarefas 9, 10 e 11 dentro do limite. |
| MUN-02 | 9 | P3 (fichas conferidas com a bíblia). |
| MUN-03 | 9 | P3. |
| MUN-04 | 8 | Tarefa 14 em 1 + 1 (offline, amostras). Sem banco, a galeria mostra o estado vazio. |
| MUN-05 | 8 | Tarefa 13 em 2 toques. Moderação real depende do banco. |
| MUN-06 | 9 | Tarefa 12 em 3/2 toques. |
| NAV-01 | 9 | P4. |
| MOB-01 | 9 | 0 px de rolagem horizontal em 27 rotas × 7 larguras e com texto a 200% (produção e offline). Corrigidos: título de Perguntas a 320px e coluna de leitura com tabela larga a 200%. |
| MOB-02 | 8 | P2. Sem medição com insets reais de iPhone. |
| A11Y-01 | 9 | 0 alvos < 44px fora do texto corrido em 27 rotas e 2 viewports. Corrigidos: links "Parte NN" das tabelas da bíblia, marca do admin, opt-out de `/entrar` (mede o rótulo). |
| A11Y-02 | 9 | axe sem violação crítica ou séria (incluindo contraste) em 27 rotas, com menu, sumário e player abertos. |
| A11Y-03 | 9 | Contorno ≥ 2px em 100% dos focos e 0 focos cobertos por fixos (25 Tabs por rota em 16 rotas). O foco agora segue do "Ouvir" para o play/pausa. |
| A11Y-04 | 8 | Link de pular é o 1º focável em 100% das rotas (acrescentado em 404, manutenção e no texto novo do admin). Tarefas de teclado passam. Login real e o roteiro manual estão pendentes. |
| A11Y-05 | 9 | P0, P3 e P4 (diálogos), axe com painéis abertos. |
| A11Y-06 | 9 | 1 h1 por página, 1 `main`, `lang="pt-BR"`, títulos únicos "[título] · Korú" (o admin passou a "· Admin · Korú"; a página do documento ganhou h1). |
| A11Y-07 | 9 | Ver IDV-07. |
| A11Y-08 | 9 | Com `reduce`: 0 animações com deslocamento e 0 acima de 150ms (home, menu, leitura, sumário). |
| A11Y-09 | 8 | `autocomplete="email"` no login. Teste manual com gerenciador de senhas e NVDA pendente. |
| A11Y-10 | 6 | Lighthouse Accessibility ≥ 98 em todas as rotas e texto sem JavaScript. Falta a passada manual com NVDA e VoiceOver e o roteiro em aparelho real. |
| HEU-01 | 8 | P0. |
| HEU-02 | 8 | Telas de estado da P4. Os `loading.tsx` das rotas estáticas saíram, para o texto vir no HTML; as dinâmicas mantêm o seu. |
| HEU-03 | 9 | P5 + tarefas 16 e 18. |
| HEU-04 | 9 | 26 tarefas versionadas e 25 medidas nos 2 viewports, todas no limite (`HEU-04/orcamento.md`). A 15 só mede com Supabase. |
| HEU-05 | 9 | 0 termos proibidos na varredura de 27 rotas. Sem hunspell. |
| ADM-01 | 9 | P5 + tarefas 22 e 26. |
| ADM-02 | 9 | Tarefas 16, 17 e 18. |
| ADM-03 | 9 | Tarefa 21 em 4 toques nos 4 usos. |
| ADM-04 | 8 | Tarefa 26 com 0 toques. Teste de falhas simuladas instável em `next dev` paralelo. |
| ANL-01 | 6 | Coleta implementada (P6). Sem banco não há medição real; o `/api/e` agora responde 204 sem banco. |
| ANL-02 | 5 | P6, depende do banco (pgTAP). Bloqueante. |
| ANL-03 | 7 | Tela pronta (P5) com o seed offline; os números reais dependem do banco. |
| SOC-01 | 8 | P7. Validadores externos pedem URL pública. |
| SOC-02 | 9 | Tarefa 20: prévia em 1 toque, download em 1. |
| SUP-01 a SUP-04 | 5 | Migrations e testes existem (P6), mas o projeto novo não tem chaves. Falta rodar `scripts/supabase-setup.mjs`. |
| SEG-01 | 7 | `.env.example` 1 para 1. gitleaks não rodou. Bloqueante. |
| SEG-02 | 7 | `test-authz` estático passa e o admin nunca é pré-renderizado. Teste por HTTP com conta real pendente. Bloqueante. |
| SEG-03 | 8 | Cabeçalhos e CSP (P6), 0 violações de CSP nas rotas do leitor (produção). |
| PERF-01 | 6 | Accessibility ≥ 98 e Best Practices 100 em tudo. Performance entre 72 e 87 no leitor (meta ≥ 90). O admin passa (≥ 80). |
| PERF-02 | 6 | CLS 0 e texto no HTML inicial. LCP de 3,6 a 4,9 s (meta ≤ 2,0) e TBT de 200 a 410 ms (meta ≤ 150). Fontes caíram de 325 para 182 KB. |
| PERF-03 | 6 | knip limpo e 0 pacotes proibidos. O first-load JS fica entre 270 e 314 KB gzip (meta ≤ 150). O cliente do Supabase (≈ 40 KB) e o sonner saíram da primeira carga. |
| PERF-04 | 7 | `ci.yml` com typecheck, lint, knip, supressões, build, authz, E2E, a11y e Lighthouse. Sem execução no GitHub, sem proteção de branch (o comando está no README) e com as assertions de PERF-01 ainda vermelhas. |

Resultado: a meta (≥ 67 de 68 com nota ≥ 9) **não** foi atingida. Os bloqueios estão listados abaixo e em `PENDENCIAS.md`.

## Bloqueios para a aprovação

1. **Supabase novo sem chaves**: SUP-01 a SUP-04, SEG-01 e SEG-02 (bloqueantes), ANL-01, ANL-02 (bloqueante) e ANL-03.
2. **Desempenho**: PERF-01, PERF-02 e PERF-03. O JS base do React 19 + Next 16 já passa de 100 KB gzip. Para chegar a ≤ 150 KB, o cabeçalho, o menu, a busca, o glossário e o painel de leitura precisam carregar sob demanda (import dinâmico no primeiro toque).
3. **Série Doppler** (IDV-05, emenda 3): gerador procedural, teste de fidelidade e troca em cards, aberturas, player e OG.
4. **Verificações manuais e com a autora**: IDV-09 (lado a lado), A11Y-10 (NVDA, VoiceOver, aparelhos), aprovação das imagens dos espaços (IDV-06).
