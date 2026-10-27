-- ════════════════════════════════════════════════════════════════════
-- Korú · seed de TESTE (só banco local: supabase db reset)
-- Nunca aplicar em produção. 3 histórias, 20 leitoras, eventos conhecidos
-- para o painel "Leitoras" (ANL-03). Valores esperados em
-- tests/e2e/dados/seed-esperado.json. Idempotente.
--
-- Leitoras: L01..L20 = 00000000-0000-4000-8000-0000000000NN
--   contos/amara  (há 2 dias):  abriram L01–20 · começaram L01–15 · 25% L01–12 (p-10)
--                               · metade L01–10 (p-20) · 75% L01–08 (p-30)
--                               · terminaram L01–06 · ouviram L01–04
--                               origem: L01–10 utm instagram, L11–20 google.com
--   contos/oruku  (há 5 dias):  abriram L01–12 · começaram L01–08 · metade L01–05 (p-15)
--                               · terminaram L01–03 · origem direto
--   livro/01      (há 20 dias): abriram L13–20 · começaram L13–18 · metade L13–16 (p-25)
--                               · terminaram L13–14 · ouviram L13–14 · origem utm instagram
--   hoje:                       abriram contos/amara L01–03 · origem direto
-- ════════════════════════════════════════════════════════════════════

do $$
declare
  n integer;
  uid uuid;
  sess uuid;
  base timestamptz;
begin
  -- Leitoras de teste (o trigger cria o perfil).
  for n in 1..20 loop
    uid := ('00000000-0000-4000-8000-0000000000' || lpad(n::text, 2, '0'))::uuid;
    insert into auth.users (id, email, aud, role, raw_user_meta_data)
    values (uid, 'leitora' || lpad(n::text, 2, '0') || '@teste.koru', 'authenticated', 'authenticated',
            jsonb_build_object('name', 'Leitora ' || n))
    on conflict (id) do nothing;
  end loop;
end
$$;

create or replace function pg_temp.ev(
  p_story text, p_n integer, p_nome text, p_slug text, p_em timestamptz,
  p_props jsonb default '{}'::jsonb, p_origem text default null
) returns void
language plpgsql
as $$
declare
  v_uid uuid := ('00000000-0000-4000-8000-0000000000' || lpad(p_n::text, 2, '0'))::uuid;
  v_sess uuid := md5('sessao-' || p_story || '-' || p_n)::uuid;
begin
  insert into public.sessions (id, user_id, iniciada_em, vista_em, entrada, referrer_host, utm_source, pais, aparelho, navegador)
  values (v_sess, v_uid, p_em, p_em, '/' || p_slug,
          case when p_origem = 'google.com' then 'google.com' end,
          case when p_origem = 'instagram' then 'instagram' end,
          'BR', 'mobile', 'safari')
  on conflict (id) do nothing;

  insert into private.event_ids (event_id)
  values (md5('ev-' || p_story || '-' || p_n || '-' || p_nome || '-' || coalesce(p_props ->> 'marco', ''))::uuid)
  on conflict do nothing;

  insert into public.events (event_id, em, session_id, user_id, leitora, nome, slug, path, paragrafo, marco, segundos, props)
  values (
    md5('ev-' || p_story || '-' || p_n || '-' || p_nome || '-' || coalesce(p_props ->> 'marco', ''))::uuid,
    p_em, v_sess, v_uid, v_uid::text, p_nome::public.evento_nome, p_slug, '/' || p_slug,
    nullif(substring(p_props ->> 'paragrafo' from '^p-([0-9]+)$'), '')::integer,
    (p_props ->> 'marco')::smallint,
    (p_props ->> 'segundosAtivos')::integer,
    p_props
  )
  on conflict do nothing;
end
$$;

do $$
declare
  n integer;
  a timestamptz := now() - interval '2 days';
  b timestamptz := now() - interval '5 days';
  c timestamptz := now() - interval '20 days';
begin
  -- contos/amara
  for n in 1..20 loop
    perform pg_temp.ev('A', n, 'page_viewed', 'contos/amara', a, '{}', case when n <= 10 then 'instagram' else 'google.com' end);
  end loop;
  for n in 1..15 loop perform pg_temp.ev('A', n, 'reading_started', 'contos/amara', a + interval '1 minute'); end loop;
  for n in 1..12 loop perform pg_temp.ev('A', n, 'reading_progressed', 'contos/amara', a + interval '2 minutes', '{"marco":25,"paragrafo":"p-10"}'); end loop;
  for n in 1..10 loop perform pg_temp.ev('A', n, 'reading_progressed', 'contos/amara', a + interval '3 minutes', '{"marco":50,"paragrafo":"p-20"}'); end loop;
  for n in 1..8 loop perform pg_temp.ev('A', n, 'reading_progressed', 'contos/amara', a + interval '4 minutes', '{"marco":75,"paragrafo":"p-30"}'); end loop;
  for n in 1..6 loop perform pg_temp.ev('A', n, 'reading_completed', 'contos/amara', a + interval '5 minutes', '{"segundosAtivos":900}'); end loop;
  for n in 1..4 loop perform pg_temp.ev('A', n, 'audio_played', 'contos/amara', a + interval '1 minute', '{"faixaId":"teste","t":0}'); end loop;

  -- contos/oruku
  for n in 1..12 loop perform pg_temp.ev('B', n, 'page_viewed', 'contos/oruku', b); end loop;
  for n in 1..8 loop perform pg_temp.ev('B', n, 'reading_started', 'contos/oruku', b + interval '1 minute'); end loop;
  for n in 1..5 loop perform pg_temp.ev('B', n, 'reading_progressed', 'contos/oruku', b + interval '3 minutes', '{"marco":50,"paragrafo":"p-15"}'); end loop;
  for n in 1..3 loop perform pg_temp.ev('B', n, 'reading_completed', 'contos/oruku', b + interval '5 minutes', '{"segundosAtivos":800}'); end loop;

  -- livro/01
  for n in 13..20 loop perform pg_temp.ev('C', n, 'page_viewed', 'livro/01', c, '{}', 'instagram'); end loop;
  for n in 13..18 loop perform pg_temp.ev('C', n, 'reading_started', 'livro/01', c + interval '1 minute'); end loop;
  for n in 13..16 loop perform pg_temp.ev('C', n, 'reading_progressed', 'livro/01', c + interval '3 minutes', '{"marco":50,"paragrafo":"p-25"}'); end loop;
  for n in 13..14 loop perform pg_temp.ev('C', n, 'reading_completed', 'livro/01', c + interval '5 minutes', '{"segundosAtivos":1200}'); end loop;
  for n in 13..14 loop perform pg_temp.ev('C', n, 'audio_played', 'livro/01', c + interval '1 minute', '{"faixaId":"teste","t":0}'); end loop;

  -- hoje
  for n in 1..3 loop perform pg_temp.ev('H', n, 'page_viewed', 'contos/amara', now()); end loop;
end
$$;

refresh materialized view private.mv_resumo;
refresh materialized view private.mv_funil;
refresh materialized view private.mv_origens;
refresh materialized view private.mv_abandono;
