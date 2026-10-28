# MUN-01 · ciclo 1 (2026-10-28)

medida-chromium-390.json e medida-chromium-1440.json (tests/e2e/mundo/evidencias-mundo.spec.ts, next start porta 3460): 3 textos (/contos/amara, /contos/temi, /livro/01) → painel "Neste conto/capítulo" → ficha → voltar. Guarda scrollY e parágrafo no topo no instante do toque (antes) e depois de voltar; aprova com desvio ≤ 1 parágrafo e ≤ 2 toques.

Correções deste ciclo:
- Capítulos do livro ganharam o painel "Neste capítulo" (app/(viewer)/livro/[capitulo]/page.tsx); antes só os contos levavam à ficha.
- "Voltar" não usava o ponto de volta: o popstate do roteador do Next monta a página antes do listener do módulo, então chegouPeloHistorico() dava falso e a página caía na retomada por progresso (no /livro/01 a 1440, 3 parágrafos de desvio). lib/reading/progresso-local.ts agora também reconhece o popstate em curso; components/leitura/retomada.tsx não deixa a rolagem da troca de página sobrescrever o ponto gravado no clique.
- Tarefas 9/10/11 em HEU-04/orcamento.md: 2/2, 1/2, 1/1 (390) e 1/2, 1/2, 1/1 (1440).
