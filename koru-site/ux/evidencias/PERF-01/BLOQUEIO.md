# PERF-01, admin sem medição

As rotas de admin (`/admin`, `/admin/leitoras`, documento) respondem 307 para `/entrar` na build de medição: ela é feita sem chaves do Supabase (com `.env.local` o build trava sem DNS) e o admin exige sessão real de usuário. A meta do admin (Perf ≥ 80, A11y ≥ 98) só pode ser medida com o Supabase vivo e o cookie de uma conta de teste (`KORU_COOKIE_LEITORA`), no `lhci autorun` do CI (`lighthouserc.json` já lista as 4 URLs de admin). O CI nunca rodou: `origin/stage` não recebe push (decisão da autora).

## Ciclo 2

Medição: `../PERF/resultado-desempenho-ciclo2.md`. No leitor, 7 de 8 rotas têm mediana ≥ 90 (`/personagens/amara` 96, `/entrar` 96, `/` 94, as outras 92 a 93). A11y 100 e BP 100 nas 8.

- `/perguntas-ao-mundo` (87): rota dinâmica que lê o Supabase. Neste ambiente o host não responde e o streaming só fecha em ~7 s. Sem as chaves (ciclo 1), deu 94. **Externo: depende do Supabase vivo.**
- Rotas com ≥ 95: só 2 das 4 exigidas. O que separa 93 de 95 é o LCP simulado (ver `../PERF-02/BLOQUEIO.md`), preso ao piso de JS do framework.
- `lighthouserc.json` agora também limpa o `localStorage` a cada rodada, como `medir-perf.mjs`. As assertions continuam: Perf ≥ 0,9, A11y ≥ 0,98, BP 1 e LCP/CLS/TBT no leitor; Perf ≥ 0,8 e A11y ≥ 0,98 no admin.
