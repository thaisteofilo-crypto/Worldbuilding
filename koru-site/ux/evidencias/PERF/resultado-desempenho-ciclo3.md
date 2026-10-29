# Desempenho, ciclo 3 (2026-10-28, frente "desempenho")

Build `next build --webpack` em `.next/perf`, `next start -p 3300`, `scripts/medir-perf.mjs` (Lighthouse mobile, 4G lento simulado, CPU 4x, mediana de 3, storage limpo). Bruto: `medicao-2026-10-28-ciclo3.json`. First-load: `first-load-desempenho-ciclo3.txt`. Elemento de LCP e fases: `lcp-elemento-ciclo3.txt`.

## Mudança

| Onde | O quê |
|---|---|
| `app/(viewer)/perguntas-ao-mundo/page.tsx` | Título, subtítulo, campo "Pergunte ao mundo" e "Já perguntaram" saem no 1º flush; só a lista fica em `<Suspense>` (esqueleto de 5 linhas). Antes o `loading.tsx` ocupava a tela inteira até o banco responder ou falhar (~7 s aqui). |
| `tests/e2e/orcamento/streaming-perguntas.spec.ts` | Novo: h1 e "Já perguntaram" visíveis em < 3 s com o banco lento. 9/9 passam junto com `primeira-dobra.spec.ts` (chromium-390, contra 3300). |

## Medição (mediana de 3)

| Rota | Perf | A11y | BP | LCP ms | TBT ms | CLS |
|---|---|---|---|---|---|---|
| `/` | 94 | 100 | 100 | 2948 | 60 | 0 |
| `/contos/amara` | 93 | 100 | 100 | 3184 | 58 | 0 |
| `/livro/01` | 93 | 100 | 100 | 3189 | 56 | 0 |
| `/biblia/parte-01` | 94 | 100 | 100 | 3025 | 108 | 0 |
| `/personagens/amara` | 96 | 100 | 100 | 2730 | 109 | 0 |
| `/mundo` | 92 | 100 | 100 | 3184 | 113 | 0 |
| `/entrar` | 96 | 100 | 100 | 2735 | 59 | 0 |
| `/perguntas-ao-mundo` | 89 (era 87) | 100 | 100 | 3605 | 124 | 0 |

FCP simulado de `/perguntas-ao-mundo`: ~0,9 s (FCP observado 87 ms, o título pinta no 1º flush). O LCP observado ainda é 7 s porque, sem o Supabase (host não responde daqui), a lista termina no estado vazio com grafismo, maior que o título, no fim do streaming. Com o banco vivo o streaming fecha em centenas de ms. **Externo.**

## Experimentos descartados (medidos, sem ganho)

- `experimental.inlineCss` (`experimento-inlinecss-ciclo3.json`): CSS em `<style>` no HTML. LCP igual (±70 ms, ruído), HTML de `/livro/01` de 35 para 66 KB transferidos, `/biblia` com TBT 174 ms (acima de 150). Revertido.
- Build com Turbopack (padrão do Next 16): 213 a 231 KB gz de JS inicial por rota, contra 155 a 174 KB com webpack. Mantido `--webpack`.

## Achado: o elemento de LCP é o grafismo

Em 6 das 8 rotas o LCP é o `<img>` do grafismo Faixas (`span.absolute > picture > img`), não o título nem o 1º parágrafo; só `/biblia/parte-01` tem LCP de texto (`p#p-2`). O LCP observado é igual ao FCP (99 a 175 ms), mas o simulado fica em 2,7 a 3,2 s porque o grafo pessimista do Lantern conta todos os requests iniciados antes dessa pintura: os scripts (`async`, pedidos a ~36 ms) entram inteiros. Mesmo `/entrar` (6 KB de HTML, 155 KB de JS) fica em 2,73 s. Trocar o grafismo por SVG inline (que não concorre ao LCP) é decisão da frente grafismo, e não baixaria o LCP simulado, que é dominado pelo JS.
