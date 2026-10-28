# PERF, ciclo 1 (2026-10-28)

Build de produção `.next/perf` (sem chaves Supabase, como no CI; o build com `.env.local` trava sem DNS), `next start -p 3300`, `scripts/medir-perf.mjs`, Lighthouse mobile, mediana de 3. Dados: `antes-ciclo1.json`, `depois-ciclo1.json`.

## Mudanças

| Onde | O quê | Efeito medido |
|---|---|---|
| `components/nav/estado-tela.tsx` | Ilustração sem `prioridade` | Some o `<link rel=preload fetchPriority=high>` de `slot-nao-encontrado.svg` que o not-found do leitor injetava no `<head>` de TODAS as páginas, antes do LCP real |
| `lib/fonts.ts` | Newsreader (130 KB) com `preload: false` | 130 KB a menos disputando banda com HTML/CSS/marca; texto pinta no fallback ajustado |
| `lib/analytics/root-tardio.tsx` + `app/(viewer)/layout.tsx` | AnalyticsRoot (web-vitals + track) via `next/dynamic` depois de `requestIdleCallback` | chunk 7419 (4,5 KB gz) fora do JS inicial; web_vital segue (observadores `buffered`) |
| `components/nav/estado-tela-tardio.tsx` + `app/error.tsx` + `app/(viewer)/error.tsx` | EstadoTela dinâmico nos error boundaries | chunk 7245 (4,5 KB) troca por 4727 (3,2 KB) |
| `lighthouserc.json` | `/galeria` (404, removida) fora da lista | lhci com 19 URLs, 3 execuções |
| `.github/workflows/ci.yml` | grep de supressões montado em partes e sem `*.md` | `git diff 73876f2..HEAD -- . ':(exclude)*.md' \| grep -cE '^\+.*(@ts-ignore\|@ts-expect-error\|eslint-disable)'` = 0 |

JS inicial (gzip, sem polyfills nomodule): `/` 174,2 para 169,3 KB; leitura 182,4 para 177,4 KB.

## Limites encontrados (não resolvíveis só nesta área)

- Piso do framework: react-dom 61,4 + runtime Next 59,1 + webpack 2,6 = 123,3 KB gz em toda rota. A meta 9/10 de PERF-03 (≤ 120 KB) é inalcançável no Next 16; ≤ 150 KB (nota 8) exige cortar ~27 KB do shell do leitor (chunk 8218, 12,2 KB: sumário + CATALOGO de lib/navigation; tailwind-merge 8,3 KB via `cn`).
- LCP do leitor = `<img>` do grafismo (SVG com `feTurbulence`): pinta ~1 s depois do pedido mesmo sem JS (bloqueando todo `*.js`, LCP simulado continua 3,0 s). O Lighthouse soma no LCP tudo que começa antes dessa pintura (fase "Render Delay" = 89%). Rasterizar o grão é o gargalo, não o JS: precisa da frente do grafismo (grão pré-rasterizado em PNG pequeno ou o hero sem filtro).
- `.page-fade` (template, opacity 0 para 1) tira o texto de `<main>` da disputa de LCP.
- favicon.ico de 26 KB com prioridade High antes do LCP.
- Medições desta máquina com 3 a 6 agentes em paralelo (CPU 96%): TBT oscila 127 a 3.844 ms na mesma rota; os números absolutos de `depois-ciclo1.json` não são comparáveis aos de `resultado-2026-10-28.md`.

## PERF-04

`gh api .../branches/{main,stage}/protection` = 404 (sem proteção). `gh run list --workflow ci.yml` = workflow inexistente no remoto: `origin/stage` não recebe push desde 12/06, então o CI nunca rodou. Push e proteção de branch dependem da autora (comando pronto no topo de `.github/workflows/ci.yml`).
