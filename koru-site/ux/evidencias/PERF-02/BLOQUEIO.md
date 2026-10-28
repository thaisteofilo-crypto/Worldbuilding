# PERF-02, dados de campo

A meta de campo (p75 de LCP, INP e CLS sobre 28 dias, ≥ 100 amostras por rota) depende de tráfego real em produção. O envio está provado: `tests/e2e/orcamento/primeira-dobra.spec.ts` ("web_vital chega a /api/e") captura o lote do sendBeacon com `web_vital` FCP/TTFB/LCP.

Laboratório no fim do ciclo 1 (ver `../PERF/resultado-desempenho-ciclo1.md`): CLS ≤ 0,006, TBT ≤ 138 ms, 0 fontes externas; LCP simulado 2,2 a 2,9 s na rodada boa e 3,3 a 3,8 s na final, acima da meta de 2,0 s. O que ainda pesa antes do LCP no grafo do Lighthouse é ~170 KB de JS (124 KB de framework) + 52 KB das fontes da marca.
