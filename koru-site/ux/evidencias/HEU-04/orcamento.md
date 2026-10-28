# HEU-04 · Orçamento de toques

Data: 2026-10-28 · Suíte: `koru-viewer/tests/e2e/orcamento/orcamento.spec.ts` · Tabela: `node tests/e2e/orcamento/relatorio.mjs`

Como foi medido:
- Tarefas da leitora (1 a 14): build de produção (`next build && next start -p 3100`, sem Supabase, catálogo estático de `content/`), Chromium 390×844 e 1440×900.
- Tarefas de áudio (6, 7) e do admin (16 a 26): `next dev` com `KORU_OFFLINE=1` (faixa de demonstração e admin sem login, gravando na memória do processo). Em produção sem banco não há faixa publicada nem sessão de admin.
- A tarefa 15 (login no admin) só roda com `E2E_PRODUCAO=1` e uma conta de teste no Supabase novo. Ainda não foi medida.
- Escolher o arquivo no seletor do sistema conta como 1 toque nas tarefas 19 e 21.

Arquivos brutos: `chromium-*.jsonl` (produção) e `dev-offline-chromium-*.jsonl`.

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
| 10 | ficha a partir de / | 2 / 2 | 2 / 2 |
| 11 | conto a partir da ficha | 1 / 1 | 1 / 1 |
| 12 | busca | 2 / 2 (+1 campo) | 3 / 3 (+1 campo) |
| 13 | perguntar ao mundo | 2 / 2 | 2 / 2 |
| 14 | galeria: abrir | 1 / 1 | 1 / 1 |
| 14 | galeria: fechar | 1 / 1 | 1 / 1 |
| 16 | publicar | 3 / 3 | 3 / 3 |
| 17 | agendar | 4 / 5 | 4 / 5 |
| 18 | desfazer | 1 / 1 | 1 / 1 |
| 19 | áudio | 3 / 3 | 3 / 3 |
| 20 | gerar post: download | 1 / 1 | 1 / 1 |
| 20 | gerar post: prévia | 1 / 2 | 1 / 2 |
| 21 | trocar imagem: capa | 4 / 4 | 4 / 4 |
| 21 | trocar imagem: galeria | 4 / 4 | 4 / 4 |
| 21 | trocar imagem: home | 4 / 4 | 4 / 4 |
| 21 | trocar imagem: personagem | 4 / 4 | 4 / 4 |
| 22 | leitoras | 1 / 1 | 1 / 1 |
| 23 | terminaram X | 2 / 2 | 2 / 2 |
| 24 | onde abandonam X | 2 / 2 | 2 / 2 |
| 25 | moderar conversa | 3 / 3 | 3 / 3 |
| 26 | saúde do site | 0 / 0 | 0 / 0 |

Tarefas fora do limite: 0.
