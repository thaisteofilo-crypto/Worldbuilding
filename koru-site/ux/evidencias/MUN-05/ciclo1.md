# MUN-05 · ciclo 1 (2026-10-28)

- medida-chromium-390.json / medida-chromium-1440.json (next start, porta 3460): /conversar → 308 para /perguntas-ao-mundo, 0 dígitos e 0 contadores na lista, 0 chats flutuantes, 0 conversas de teste públicas. Em produção offline a lista sai vazia (nenhuma aprovada).
- ciclo1-testes.txt (next dev próprio, porta 3461, admin offline liberado): tests/e2e/mundo/mundo.spec.ts 172-261 verdes em 390 e 1440, inclusive "conversa nova: guardada oculta, fora do público até aprovar; aprovada, aparece" (cria pela UI, confere ausência na lista e na URL direta, aprova no admin, confere presença, oculta de novo e confere ausência) e "acordeão aberto sem violações axe (A11Y-04/05)" com 1 pergunta aprovada.
- Perguntar em 2 toques + digitação: tarefa 13 em HEU-04/orcamento.md (2/2 nos 2 viewports).
