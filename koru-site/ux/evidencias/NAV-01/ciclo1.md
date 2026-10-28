# NAV-01 · ciclo 1 (2026-10-28)

- medida-chromium-390/1440.json (next start, porta 3460): GET sem redirecionar em /workflow 404, /briefing 404, /site-login 404, /conversar 308 → /perguntas-ao-mundo. aria-current="page" em 10/10 rotas do leitor (/, /mundo, /livro/01, /livro/epilogo, /contos/amara, /contos/temi, /biblia/parte-01, /personagens/temiku, /perguntas-ao-mundo, /entrar), 0 itálico no item ativo.
- Correção: /perguntas-ao-mundo não marcava porta nenhuma; agora entra na porta Bíblia (Mundo), no cabeçalho e no menu (components/nav/site-header.tsx, components/nav/menu-sheet.tsx).
- Menu 390: ciclo1-menu-390.png. Conferência contra ux/switch-lit-shots/nav-mobile-open.png: sheet sobe da base, fundo rgb(28,28,28) = #1C1C1C, raio 24px, busca no topo, 2 grupos (Ler; Conta), 4 itens (≤ 9), item atual em negrito com ponto, sem itálico. A referência switch-lit não foi sobrescrita (é a fonte externa); a captura do Korú fica aqui.
- tests/e2e/navegacao/navegacao.spec.ts (NAV-01) verde em 390 e 1440 contra o mesmo build.
