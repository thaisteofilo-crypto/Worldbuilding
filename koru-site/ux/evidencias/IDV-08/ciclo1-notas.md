# IDV-08 · ciclo 1 (visual-home, 2026-10-28)

Build de produção (`.next/visual-home`, porta 3470), `identidade.spec.ts -g IDV-08`, chromium-390 e chromium-1440: **4/4 verdes em cada**
(logs `ciclo1-e2e-chromium-*.txt`).

- Referência gravada a partir de `/` (a antiga tinha o selo "N" do `next dev` dentro do recorte); `/mundo` e `/personagens` comparados contra ela com `maxDiffPixelRatio 0.001` (< 0,1%).
- HTML do rodapé idêntico nas 3 telas (`rodape-html-chromium-*.txt`, comparado no teste).
- Causa da diferença antiga: (1) topo do rodapé em fração de pixel diferente por página (3755,97px na home, 8260,08px no /mundo) e (2) camadas de fixos da leitura mudando o antisserrilhado do texto. Correções: `SiteFooter` com `isolate` + `contain:paint` (componente pinta igual em toda rota); o teste alinha o topo ao pixel inteiro e recorta 1px das bordas (a última linha mistura o que vem depois do rodapé).
- Fonte única de cor: `scripts/gerar-cores.mjs --check` "em dia" (mesmo spec).
