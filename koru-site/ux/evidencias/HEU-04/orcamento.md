# HEU-04 · orçamento de toques (ciclo 1, 2026-10-28)

Suíte tests/e2e/orcamento/orcamento.spec.ts, helper countTaps/criarContador, 1 medida por tarefa e viewport em chromium-390.jsonl e chromium-1440.jsonl. Tabela gerada por tests/e2e/orcamento/relatorio.mjs.

- Tarefas da leitora (1-5, 8-14): next start de produção (.next/mundo-heuristicas, KORU_OFFLINE=1, porta 3460).
- Tarefas 6-7 (áudio) e 15-26 (admin): next dev próprio (KORU_OFFLINE=1, porta 3461). Em produção não há narração ("Áudio em breve") e o admin exige login; o modo offline usa a faixa de demonstração e libera o admin.
- Tarefa 15 (entrar no admin) medida: 1 toque + 2 campos.
- Galeria fora: tarefa 14 = N/A (/galeria → 404). As linhas "galeria: abrir/fechar" saíram. "trocar imagem: galeria" é o uso de imagem do admin, não a galeria da leitora.

| # | Tarefa | chromium-1440 (medido / limite) | chromium-390 (medido / limite) |
|---|---|---|---|
| 1 | primeira leitura | 1 / 1 | 1 / 1 |
| 2 | retomar | 1 / 1 | 1 / 1 |
| 3 | próximo texto | 1 / 1 | 1 / 1 |
| 4 | seção N | 1 / 1 | 2 / 2 |
| 5 | tamanho do texto | 1 / 2 | 2 / 2 |
| 6 | ouvir | 1 / 1 | 1 / 1 |
| 7 | ouvir daqui | 1 / 2 | 2 / 2 |
| 8 | termo do glossário | 1 / 1 | 1 / 1 |
| 9 | personagem citado | 1 / 2 | 2 / 2 |
| 10 | ficha a partir de / | 1 / 2 | 1 / 2 |
| 11 | conto a partir da ficha | 1 / 1 | 1 / 1 |
| 12 | busca | 2 / 2 (+1 campo) | 3 / 3 (+1 campo) |
| 13 | perguntar ao mundo | 2 / 2 | 2 / 2 |
| 14 | galeria removida (N/A) | 0 / 0 | 0 / 0 |
| 15 | entrar no admin | 1 / 1 (+2 campo) | 1 / 1 (+2 campo) |
| 16 | publicar | 3 / 3 | 3 / 3 |
| 17 | agendar | 4 / 5 | 4 / 5 |
| 18 | desfazer | 1 / 1 | 1 / 1 |
| 19 | áudio | 3 / 3 | 3 / 3 |
| 20 | gerar post: download | 1 / 1 | 1 / 1 |
| 20 | gerar post: prévia | 1 / 2 | 1 / 2 |
| 21 | trocar imagem: capa | 4 / 4 | 4 / 4 |
| 21 | trocar imagem: galeria | 4 / 4 | 4 / 4 |
| 21 | trocar imagem: personagem | 4 / 4 | 4 / 4 |
| 22 | leitoras | 1 / 1 | 1 / 1 |
| 23 | terminaram X | 2 / 2 | 2 / 2 |
| 24 | onde abandonam X | 2 / 2 | 2 / 2 |
| 25 | moderar conversa | 3 / 3 | 3 / 3 |
| 26 | saúde do site | 0 / 0 | 0 / 0 |

Tarefas fora do limite: 0.

CI: job em .github/workflows/ci.yml:160 roda `--project=chromium-390 --project=chromium-1440 tests/e2e/orcamento`. Histórico de execuções verdes na branch não verificável daqui (sem push nesta rodada): ver BLOQUEIO.md.
