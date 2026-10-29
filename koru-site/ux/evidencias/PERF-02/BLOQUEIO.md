# PERF-02, o que falta e por quê (ciclo 2)

Laboratório (`../PERF/resultado-desempenho-ciclo2.md`): CLS 0 em todas as rotas, TBT 55 a 116 ms, 0 fontes externas, 0 woff2 itálico, FCP 0,9 a 1,4 s. LCP simulado de 2,7 a 3,2 s (meta: 2,0 s).

- **LCP ≤ 2,0 s.** O grafo pessimista do Lighthouse conta todo request iniciado antes do LCP observado, e o HTML pede os scripts (~60 ms) antes da primeira pintura (150 a 250 ms). Só o piso do framework (react-dom 61 KB + runtime do Next 57 KB) já custa ~0,6 s em 4G lento. Para ficar abaixo disso, as páginas de leitura teriam de rodar sem React no cliente, o que está fora do escopo e das decisões travadas.
- **Campo p75 (28 dias, ≥ 100 amostras por rota).** Depende de tráfego real em produção. O envio está provado em `tests/e2e/orcamento/primeira-dobra.spec.ts` ("web_vital chega a /api/e"). **Externo.**
