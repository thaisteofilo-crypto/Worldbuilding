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
