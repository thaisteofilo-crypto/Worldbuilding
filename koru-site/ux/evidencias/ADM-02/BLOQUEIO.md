# ADM-02 — parte bloqueada (2026-10-28, ciclo 1)

Bloqueado por algo externo: **Supabase vivo** (o host do projeto não resolve DNS; ver ANL-03/views-anon-rest-ciclo2.txt).

- Tempo real "Publicado → leitora" em ≤ 10 s: offline o leitor lê só `content/`; o texto do admin vive na memória do processo. Precisa de preview com banco.
- Agendamento cumprido em ≤ 11 min de verdade: precisa do pg_cron `koru-agendados` rodando no projeto.

Provado sem o banco (ciclo 1):
- `tests/e2e/admin/agendamento.spec.ts` (3 passed, `ciclo1-agendamento-revalidacao.txt`): fuso São Paulo → UTC; simulação de 86 400 s com cron */5 + timeout do aviso (5 s) → pior caso 5,07 min ≤ 11 (`ciclo1-agendamento-simulado.json`); publicar invalida `catalogo` e `doc:<slug>` com expire 0 e o cache com tags simulado devolve o texto na 1ª leitura (`ciclo1-revalidacao-simulada.json`).
- `supabase/tests/04_audio_publicacao.test.sql` no PGlite: `publicar_agendados()` publica só o que passou da hora.
- e2e 390: 3 toques, 1 controle por linha, Desfazer, autosave, rascunho 404 para a leitora, 0 bytes de Tiptap no leitor.

Para destravar: reativar o projeto Supabase, rodar `E2E_BASE_URL=<preview> E2E_PRODUCAO=1 npx playwright test tests/e2e/admin/admin.spec.ts -g "≤ 10 s"` com sessão de admin, e agendar um texto para +6 min.
