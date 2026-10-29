# Goal — meta 69/70 (nota ≥9)

Prompt completo para a próxima rodada. O `/goal` curto aponta para este arquivo.

## Objetivo

Levar o koru-site a **≥69 dos 70 critérios com nota ≥9**, conforme `koru-site/ux/CRITERIOS-COMPACTO.md` e `CRITERIOS-DE-SUCESSO.md`. Cada nota precisa de evidência reproduzível em `koru-site/ux/evidencias/<ID>/` (teste, medição ou captura), avaliada por um revisor independente que não fez a correção.

## Ponto de partida (2026-10-28, commit `06cd92b` no `stage`)

Última nota de cada critério na rodada `wf_947c85b0-ca7`: **20/70 ≥9**. Várias correções foram feitas depois da última revisão (commit `fd12ac3`, "wip(meta-69)"), então a primeira tarefa é **reavaliar tudo** antes de corrigir.

Abaixo de 9 na última revisão:

| Frente | Critérios (nota) |
|---|---|
| Desempenho | PERF-01 6 · PERF-02 4 · PERF-03 4 · PERF-04 5 |
| Leitura e áudio | AUD-03 6 · AUD-04 6,5 · AUD-01 7,5 · AUD-05 8 · LEI-06 8 · AUD-02 8,5 · LEI-03/04/05 8,5 |
| Grafismo e social | IDV-09 6 · SOC-01 7 · IDV-05 7,5 · SOC-02 8 |
| Admin | ADM-06 5,5 · ADM-01 8 · ADM-02/03/04 8,5 · ANL-03 8,5 |
| Visual e home | HOME-02 7 · IDV-03 8 · IDV-01/02/04/06/08 8,5 · HOME-01 8,5 · MOB-02 8,5 |
| Mundo e heurísticas | MUN-03 7 · HEU-04 7,5 · MUN-04/05 8 · MUN-06/NAV-01/HEU-01/02/03 8,5 |
| Acessibilidade | A11Y-10 7,5 · A11Y-01/02/04/05/09 8 · A11Y-03/08 8,5 |
| Supabase e segurança | SUP-01 8 · SEG-01 8,5 (falta `KORU_DEMO_SEM_AUDIO=` no `.env.example`) |

Os pareceres completos (evidência, problema e correção pedida por critério) estão no journal da rodada anterior, em `~/.claude/projects/C--Users-THAIS-TEOFILO-Desktop-Worldbuilding---Kor-/f1c7452c-c597-4310-99a1-94fb5f9e208f/subagents/workflows/wf_947c85b0-ca7/journal.jsonl`. Ler esse arquivo antes de começar.

## Decisões travadas (nenhum agente muda)

- Home = Figma "Home · Carrossel por obra (nav nova)", arquivo `NIqrlNgrPYfFQeNfPvuDJO`, node `55:150`. Hero "Korú" à esquerda; Mundo é o primeiro slide.
- Nav "Bíblia · Contos · Livro"; Bíblia aponta para `/mundo`. O percurso começa sempre pelo Mundo, com as 13 regras.
- Bíblia no layout dos contos (`LeituraShell`).
- Grafismo série **Faixas** (`lib/grafismo/faixas.ts`, 6 estilos); nada de Doppler.
- Fontes, caixa tipográfica e cores da marca não mudam. Ícones só Phosphor. Sem itálico. Contraste ≥7:1. Todo texto alinhado à esquerda. Mobile primeiro.
- Admin sem jargão; editor estilo Google Docs. Galeria fica fora.
- Nenhuma obra tem narração real: em produção aparece "Áudio em breve". Não inventar áudio.

## Como trabalhar

1. **Rebase de nota:** um revisor por frente (modelo barato, esforço baixo) dá a nota atual dos critérios da frente pela definição de 9/10, com evidência nova.
2. **Correção:** para cada critério <9, um agente corrige e grava a evidência ou o teste. Commit por frente: `fix(<frente>): ciclo N`.
3. **Revisão independente:** outro agente reavalia. São até 3 ciclos por frente.
4. **Regressão final:** todos os 70 critérios são reavaliados juntos, para pegar o que uma frente quebrou em outra.
5. **Critérios que dependem de algo externo** (narração real, Advisors do Supabase vivo, Observatory em produção, Docker): marcar como bloqueados, com o que falta, e não inflar a nota.

Prioridades: desempenho (o maior buraco) → áudio/leitura → admin (ADM-06) → grafismo/social → o resto.

### Desempenho (pista)

- LCP simulado ~4 s causado por ~258 KB gzip de JS inicial; CLS 0; A11y 100.
- Medir com `scripts/medir-perf.mjs` (distDir `.next/perf`, porta 3300, mediana de 3, Lighthouse mobile).
- Caminhos: tirar do bundle inicial o que é cliente desnecessário (carrossel, chat, player via `next/dynamic`), Server Components onde der, fontes com `preload` certo, imagens do hero com prioridade.
- Resultado anterior em `ux/evidencias/PERF/resultado-2026-10-28.md`.

## Regras operacionais (incidentes já vividos)

- Branch `stage`. Sem push. Commits terminam com `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Servidor de revisão: `KORU_OFFLINE=1 npx next dev -p 3200` (http://localhost:3200). Builds de medição usam distDir próprio (`.next/<frente>`) e porta própria; **matar os `next start` ao terminar**.
- `.env.local` tem as chaves do Supabase novo: nunca imprimir nem commitar.
- Worktrees: conferir que a base é o `stage` (não `c02c056`). Antes de remover uma worktree, `cmd /c rmdir` na junção `node_modules`; depois conferir que `node_modules/.bin/tsc` existe.
- Se aparecer um rebase do `stage` sobre a `main` (hook), abortar.
- Rascunhos de agente vão para o scratchpad, não para a raiz do projeto (`*.cjs`, `_*.mjs` e `tests/_*.mjs` estão no `.gitignore`).
- Ao final: `npx tsc --noEmit` limpo, apagar `.next/<frente>` e `test-results`.

## Entrega

- Placar final X/70 com a tabela dos que ficaram <9 e o motivo de cada um.
- Atualizar `ux/orquestracao/falhas.json` e o placar oficial.
- Link http://localhost:3200.
- Respostas curtas.

## Placar oficial — rodada wf_a4195367-1b8 (2026-10-28)

**42/70 com nota ≥9.** 19 dos que faltam estão bloqueados por algo externo; detalhe em `ux/orquestracao/falhas.json`.

| ID | Nota | Bloqueado | Motivo |
|---|---|---|---|
| PERF-01 | 7 | sim | Admin só mede com Supabase vivo e cookie de conta de teste; o CI (lhci) nunca rodou, pois o push está proibido. |
| PERF-02 | 5 | sim | Os dados de campo p75 (28 dias, ≥ 100 amostras por rota) dependem de produção e de tráfego real. O banco vivo também falta para /perguntas-ao-mundo. |
| PERF-03 | 6 | não | O JS inicial está 35 a 54 KB acima de 120 KB. O knip aponta 1 arquivo morto e 3 exports sem uso, e a rubrica pede 0. |
| PERF-04 | 3 | sim | Exige histórico de 10 execuções verdes na Action e proteção de branch no GitHub, e a regra proíbe push, então o CI nunca rodou. |
| LEI-02 | 8,5 | sim | Supabase vivo e narração real indisponíveis. |
| LEI-05 | 8,5 | não | O cabeçalho compacto tem 4 controles (a rubrica pede ≤3 no desktop). Com áudio publicado o mobile passa de 5. |
| LEI-08 | 8,5 | não | A pasta só tem capturas, sem log de teste automatizado nem axe para ≤1 marcação por termo e 0 navegações. Também faltam as 5 verificações de diálogo da A11Y-05. |
| AUD-01 | 8 | não | O teste principal (1 toque, mini-player ≤64px, áudio segue no Próximo) não tem execução verde final em chromium-390 em produção. Só há a faixa de demonstração. |
| AUD-02 | 8 | não | O último log de AUD-02 está vermelho no teste de play() sem gesto. Não há evidência de que passou depois. |
| AUD-03 | 6 | sim | Docker Desktop não inicia e o host do Supabase não resolve. |
| AUD-04 | 7 | sim | Produção, Supabase vivo e aparelho físico indisponíveis. |
| AUD-05 | 7,5 | sim | Nenhuma obra tem narração real (decisão travada: 'Áudio em breve'). |
| ADM-02 | 8,5 | sim | Supabase vivo indisponível (DNS do host não resolve). |
| ANL-03 | 8,5 | sim | Supabase vivo e sessão de admin em produção indisponíveis. |
| IDV-05 | 8,5 | sim | O 9 exige revisão lado a lado aprovada pela autora (pendente; prancha folha-catalogo-ciclo1.png pronta). Esse item é externo e não pode ser simulado. |
| IDV-09 | 8,5 | sim | O 9 exige aprovação da autora registrada com data (BLOQUEIO.md). Ela não pode ser simulada. |
| SOC-01 | 8,5 | sim | O 9 exige validação no Sharing Debugger e no LinkedIn Post Inspector, que pedem URL pública de preview, e aprovação da autora. Os dois são externos. |
| SOC-02 | 8,5 | sim | A origem de ponta a ponta com Supabase real não pôde ser provada. O host de NEXT_PUBLIC_SUPABASE_URL não resolveu no DNS (NXDOMAIN em 28/10 às ~14:45) e a etapa 'De onde vieram' no painel depende do banco vivo. |
| IDV-06 | 8,5 | não | Troca ponta a ponta com Supabase Storage nunca provada; só memória offline. |
| IDV-08 | 8,5 | não | Screenshot de componente leitor x admin não feito (exige sessão admin do Supabase); comparação só de rodapé. |
| MUN-02 | 8,5 | não | A verificação das 9 fichas não foi refeita sobre o código atual da stage. |
| HEU-02 | 8,5 | não | O estado vazio de /mundo não foi capturado. Com /mundo estático o SkeletonMundo não aparece na navegação. A matriz de manutenção das 3 rotas precisa de confirmação. |
| HEU-04 | 8 | sim | Falta uma execução verde do GitHub Actions, que depende de push (proibido nesta rodada). |
| A11Y-10 | 6,5 | sim | Falta fluxo 4/4 em NVDA e VoiceOver, 6/6 em iPhone e Android com registro, e Lighthouse de produção em CI (workflow ainda não está no main). |
| SUP-01 | 8 | sim | Docker Desktop não sobe: 'supabase db reset' e 'db diff --linked' não rodam; keep-alive verde no projeto novo e db push ao projeto vivo não verificáveis. Equivalente local: Postgres 17 real. |
| SUP-02 | 8 | sim | Security e Performance Advisors vivos precisam do projeto Supabase real; 'supabase test db' exige Docker. |
| SUP-03 | 8 | sim | 'supabase gen types --linked' e '10 execuções seguidas do CI' exigem projeto vivo e histórico de Actions. |
| SEG-03 | 8 | sim | Mozilla Observatory precisa de URL pública de preview/produção; indisponível localmente. |
