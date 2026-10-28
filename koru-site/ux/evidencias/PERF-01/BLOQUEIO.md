# PERF-01, admin sem medição

As rotas de admin (`/admin`, `/admin/leitoras`, documento) respondem 307 para `/entrar` na build de medição: ela é feita sem chaves do Supabase (com `.env.local` o build trava sem DNS) e o admin exige sessão real de usuário. A meta do admin (Perf ≥ 80, A11y ≥ 98) só pode ser medida com o Supabase vivo e o cookie de uma conta de teste (`KORU_COOKIE_LEITORA`), no `lhci autorun` do CI (`lighthouserc.json` já lista as 4 URLs de admin). O CI nunca rodou: `origin/stage` não recebe push (decisão da autora).
