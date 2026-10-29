# LEI-08 · ciclo 1 (frente leitura-audio) · 2026-10-28

Teste: `tests/e2e/leitura/lei08-glossario.spec.ts`, em produção (next start, 3420), chromium-390 e 1440: 8/8 verdes
(`c1-next-start-lei08-chromium-390-1440.log`).
- ≤ 1 marcação por termo em 100% dos textos: 34 textos (livro, contos e bíblia), 32 com termos,
  614 marcações, **0 textos com termo repetido** (`marcacoes-chromium-390.json`, `marcacoes-chromium-1440.json`).
- 5 termos tocados em 3 textos (contos/amara, livro/01, biblia/parte-05), nos 2 viewports:
  **0 navegações** do frame principal e URL igual; sheet do mobile com 20–24% da altura (≤ 40%);
  popover do desktop 18–21%; axe dentro do diálogo: 0 violações (`toques-*.json`).
- As 5 verificações de diálogo da A11Y-05 em cada termo: atributos (aria-expanded, aria-controls,
  aria-modal, aria-labelledby), foco dentro ao abrir, foco preso após 20 Tabs, Esc fecha, foco volta ao termo: 30/30.
