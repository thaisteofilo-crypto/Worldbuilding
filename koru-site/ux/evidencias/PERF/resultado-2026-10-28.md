# Resultado de performance, 2026-10-28

Build de produção em `.next/perf` (`NEXT_DIST_DIR`), `next start -p 3300` com `KORU_OFFLINE=1`, Lighthouse mobile (4G lento, CPU 4x), mediana de 3 rodadas, `scripts/medir-perf.mjs` (agora aceita `ROTAS=` por variável de ambiente). Dados brutos: `antes.json` e `depois.json`.

## Antes e depois

| Rota | Perf | A11y | BP | LCP (ms) | CLS | TBT (ms) | JS transferido (KB) |
|---|---|---|---|---|---|---|---|
| `/` antes | 87 | 91 | 100 | 3933 | 0 | 107 | 338 |
| `/` depois | 89 | 100 | 100 | 3764 | 0 | 112 | 293 |
| `/mundo` antes | 83 | 100 | 100 | 3919 | 0 | 249 | 342 |
| `/mundo` depois | 87 | 100 | 100 | 4066 | 0 | 67 | 328 |
| `/contos/amara` antes | 86 | 100 | 100 | 4217 | 0 | 86 | 313 |
| `/contos/amara` depois | 87 | 100 | 100 | 4061 | 0 | 70 | 313 |
| `/livro/01` antes | 84 | 100 | 100 | 4216 | 0 | 184 | 313 |
| `/livro/01` depois | 87 | 100 | 100 | 4061 | 0 | 86 | 313 |

## Mudanças

- Hero carrossel: só o slide da vez e os vizinhos montam imagem (antes 6 SVGs de slides fora da vista eram baixados); o espaço segue reservado por aspect-ratio.
- Carrossel: `ul/li role=group` virou `div`, e os pontos passaram de 22 para 24 px de largura (A11y da home 91 para 100: aria-allowed-role, list, target-size).
- Painel de chat (`ChatLeitura`) em `next/dynamic` com `ssr: false`.

## Diagnóstico do que sobra

LCP observado no navegador é de cerca de 0,7 s (FCP = LCP, o elemento é o logo ou o 1º parágrafo). O LCP simulado de ~4 s vem do grafo do Lighthouse: ~258 KB gzip de JS inicial (React/Next ~150 KB) + ~180 KB de fontes + hidratação a 4x CPU. Bloquear imagens, fontes ou prefetch `_rsc` isoladamente não mexeu no LCP. Para chegar a LCP ≤ 2,0 s é preciso cortar o JS do caminho inicial pela metade (shell do leitor, audio-root, analytics e header hidratados mais tarde), mudança estrutural fora desta rodada.

## Nota estimada pela régua

| Critério | Nota | Motivo |
|---|---|---|
| PERF-01 | 6 | Perf 87 a 89 (meta 90, 4 rotas em 95), A11y e BP 100 |
| PERF-02 | 5 | CLS 0 e TBT dentro da meta; LCP simulado ~3,8 a 4,1 s contra 2,0 s |
| PERF-03 | 5 | Sem queda relevante do first-load JS (~293 a 328 KB transferidos no total, 258 KB iniciais) |
| PERF-04 | 6 | Sem mudança; depende de CI verde e proteção de branch |
