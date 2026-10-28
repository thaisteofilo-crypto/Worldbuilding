# Desempenho, ciclo 1 (2026-10-28, frente "desempenho")

Build `next build --webpack` em `.next/perf` sem chaves do Supabase (KORU_OFFLINE=1), `next start -p 3300`, `scripts/medir-perf.mjs` (Lighthouse 12 mobile, 4G lento simulado, CPU 4x, mediana de 3). A máquina rodava outras 7 frentes em paralelo; a mesma build oscilou entre os dois modos abaixo (FCP simulado ~1,5 s ou ~2,4 s).

## Causa do LCP alto (achada nesta rodada)

O React 19.2 (Fizz) "terceiriza" um boundary de Suspense pronto quando o shell + o boundary passam de 12.800 bytes (`progressiveChunkSize`): manda o esqueleto do `loading.tsx` e o conteúdo num `<div hidden id="S:0">`, revelado por script depois. Com o capítulo inteiro (140 KB) dentro do boundary da rota, a capa e o título só apareciam depois de baixar e parsear o texto todo. Na build de base, `<h1>` de `/livro/01` estava no byte 12.346, depois do `S:0` (10.379).

## Mudanças

| Onde | O quê |
|---|---|
| `components/ui/corpo-adiado.tsx` (novo) | Boundary próprio para a parte pesada, com fallback de 1 bloco |
| `components/leitura/leitura-shell.tsx` | Corpo, painel, fim e flutuantes dentro de `CorpoAdiado`; capa e título ficam no shell |
| `app/(viewer)/(home)/page.tsx`, `components/lore/ficha.tsx` | Seções abaixo da dobra em `CorpoAdiado fallback={null}` |
| `components/ui/skeletons.tsx` + `skeletons.module.css` | Parágrafo do esqueleto de leitura num elemento só (mesmo desenho, ~1/4 dos bytes): o fallback do `loading.tsx` conta no shell |
| `components/ui/imagem.tsx` (novo) + `capa-leitura`, `ilustracao`, `mdx-components`, `secoes`, `ficha` | `<img>` com srcset de `/_next/image` renderizado no servidor no lugar de `next/image`: sai o chunk cliente de 5,4 KB gz |
| `next.config.mjs` | cacheGroup `koru-base`: Button, Slot, cva, cn/tailwind-merge, next/link e o carregador de next/dynamic estavam copiados em 3 a 4 chunks iniciais (minSize 20 KB do Next) |
| `lib/fonts.ts`, `app/layout.tsx`, `components/ui/fonte-leitura-tardia.tsx` | Newsreader (130 KB) fora do caminho do LCP: o HTML nasce com `--font-newsreader` no fallback ajustado; o woff2 só é pedido depois do load (a frente visual-home ampliou isso no commit e2353b4) |
| `components/koru/grafismo-doppler.tsx` | Camada do LCP sem `decoding="async"` |

Resultado no HTML (`node mapa`): `/livro/01`, `/contos/amara`, `/biblia/parte-01`, `/mundo`, `/personagens/amara` com `<h1>` e capa antes de qualquer `<div hidden id="S:…">`. A home ainda terceiriza o hero (12,7 KB de carrossel).

## Medição (mediana de 3, Lighthouse mobile)

Rodada boa (FCP ~1,5 s), mesma lógica, antes de mudanças de outras frentes no `<head>`:

| Rota | Perf | A11y | BP | LCP | CLS | TBT |
|---|---|---|---|---|---|---|
| `/` | 95 | 100 | 100 | 2795 | 0,003 | 75 |
| `/contos/amara` | 94 | 100 | 100 | 2866 | 0 | 62 |
| `/livro/01` | 95 | 100 | 100 | 2864 | 0 | 63 |
| `/biblia/parte-01` | 94 | 100 | 100 | 2932 | 0 | 123 |
| `/personagens/amara` | 84 → 99* | 100 | 100 | 4366 → 1515* | 0 | 124 |
| `/mundo` | 85 → 92* | 100 | 100 | 3434 → 3197* | 0,006 | 138 |
| `/entrar` | 98 | 100 | 100 | 2219 | 0 | 76 |
| `/perguntas-ao-mundo` | 94 | 100 | 100 | 2837 | 0,001 | 117 |

\* depois de `ficha.tsx` e da repetição isolada de `/mundo`.

Rodada final (build final, FCP simulado ~2,4 s em todas as rotas, `medicao-2026-10-28-ciclo1.json`): Perf 85 a 90, LCP 3,3 a 3,8 s, CLS ≤ 0,003, TBT 62 a 124 ms, A11y e BP 100. Bloquear as fontes da marca não tirou o FCP desse modo; a diferença entre os dois modos não foi isolada nesta rodada (candidatos: o `<script>` inline no `<head>` e `display: optional` das fontes da marca, da frente visual-home, e a carga da máquina).

Antes (base desta rodada): Perf 80 a 87, LCP 3,7 a 5,1 s.

## First-load JS (gzip -9, scripts do HTML inicial sem polyfills)

| Rota | Antes | Depois |
|---|---|---|
| `/` | 170,3 | 166 |
| `/livro/01` | 182,0 | 172 |
| `/contos/amara` | 181,5 | 172 |
| `/biblia/parte-01` | 181,0 | 171 |
| `/personagens/amara` | 166,5 | 159 |
| `/mundo` | 168,1 | 175 |
| `/entrar` | 158,2 | 155 |
| `/perguntas-ao-mundo` | — | 166 |

Piso do framework nesta build: react-dom 62,6 + runtime do Next 58,8 + webpack 2,7 = 124 KB. Ver `../PERF-03/BLOQUEIO.md`.

## Teste

`tests/e2e/orcamento/primeira-dobra.spec.ts` (4 casos, `E2E_BASE_URL=http://localhost:3300`, chromium-390): capa e título antes do conteúdo terceirizado em `/livro/01` e `/contos/amara`; nenhum `data-nimg`; o woff2 da Newsreader só é pedido depois do load; `web_vital` (FCP/TTFB/LCP) sai para `/api/e`. 4 passed.
