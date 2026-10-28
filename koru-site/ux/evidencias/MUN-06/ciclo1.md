# MUN-06 · ciclo 1 (2026-10-28)

- medida-chromium-390/1440.json (next start, porta 3460) e medida-webkit-390/1440.json (WebKit contra o dev :3200: em next start por http o WebKit aplica o upgrade-insecure-requests da CSP de produção e não carrega CSS/JS em localhost). Cada um: abre a busca, digita "bomi veh", mede o campo contra o visualViewport com o teclado simulado (45% inferiores no 390), roda axe só nas regras de combobox/listbox/ARIA no diálogo, e confere o estado vazio ("xyzzq").
- Resultado: campo visível com teclado nos 4 projetos, 0 violações axe, estado vazio presente.
- p95 /api/search: p95-next-start.json (11,4 ms em 50 consultas).
- Toques: tarefa 12 em HEU-04/orcamento.md (3+campo no 390, 2+campo no 1440).
- navegacao.spec.ts "mobile: campo no topo" agora espera a transição do sheet antes de medir (antes media no meio da animação).
- Limite: teclado simulado; o teclado virtual real do iOS não existe no WebKit do Playwright.
