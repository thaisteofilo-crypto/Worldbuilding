# ANL-03 — parte bloqueada (2026-10-28, ciclo 1)

Bloqueado por algo externo: **Supabase vivo + sessão de admin em produção**.

- LCP ≤ 2,0 s (Lighthouse mobile 4G) em `/admin/leitoras`: no build de produção a rota exige login (sem sessão → 307 para `/entrar`, ver ADM-04/ciclo1-prod-sem-sessao.txt); `KORU_OFFLINE` só libera o admin em dev, que não serve para medir LCP. Medir exige um usuário admin real no projeto Supabase, que hoje não resolve DNS.
- MVs pela API REST viva (anon/authenticated): mesmo motivo (host não resolve).

Provado sem o banco (ciclo 1):
- `supabase/tests/06_paineis_negados.test.sql` no PGlite (`ciclo1-pglite-mvs-negadas.txt`, 16 ok / 0 falhas): as 4 MVs e `painel_leitoras`/`painel_abandono` dão 42501 para anon, leitora autenticada e até para a admin no navegador; só `service_role` (servidor, depois de `requireAdmin()`) lê.
- `supabase/tests/05_painel.test.sql`: números do painel = queries independentes nos eventos (diferença 0), evento novo aparece em "Hoje" sem esperar refresh.
- e2e 390: 1 toque até a tela, ≤ 4 números, ≤ 2 toques por pergunta, tabela equivalente, axe e scrollWidth 0.
