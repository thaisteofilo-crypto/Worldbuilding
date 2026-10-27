-- ANL-02 (5 checks de LGPD) e ANL-01 (deduplicação e validação da ingestão).
begin;
create extension if not exists pgtap with schema extensions;
select * from no_plan();

insert into auth.users (id, email, aud, role, raw_user_meta_data) values
  ('aaaaaaaa-0000-4000-8000-00000000000a', 'a@teste.koru', 'authenticated', 'authenticated', '{}'),
  ('0f0f0f0f-0000-4000-8000-0000000000f0', 'optout@teste.koru', 'authenticated', 'authenticated', '{"analytics_opt_out": true}');

-- 1) Nenhuma coluna de IP nem user agent em eventos e sessões.
select is(
  (select count(*)::int from information_schema.columns
   where table_schema = 'public' and table_name in ('events', 'sessions')
     and (column_name ilike '%ip%' and column_name not ilike '%tip%' or column_name ilike '%agent%' or column_name ilike '%ua')),
  0, 'eventos e sessões sem ip nem user agent');
select is(
  (select count(*)::int from information_schema.columns
   where table_schema = 'public' and table_name = 'koru_chat_conversations' and column_name = 'user_agent'),
  0, 'conversas do chat sem user agent');

-- Ingestão: um lote de 3 eventos, sendo 1 repetido dentro do lote.
select is(
  public.ingest_events(
    '{"id":"5e55e55e-0000-4000-8000-0000000000a1","user_id":"aaaaaaaa-0000-4000-8000-00000000000a","pais":"BR","aparelho":"mobile","navegador":"safari"}',
    '[{"event_id":"e0000000-0000-4000-8000-000000000001","nome":"page_viewed","slug":"contos/amara","em":"2026-10-27T12:00:00Z","props":{"path":"/contos/amara"}},
      {"event_id":"e0000000-0000-4000-8000-000000000002","nome":"reading_progressed","slug":"contos/amara","props":{"marco":25,"paragrafo":"p-7"}},
      {"event_id":"e0000000-0000-4000-8000-000000000002","nome":"reading_progressed","slug":"contos/amara","props":{"marco":25,"paragrafo":"p-7"}}]'
  ), 2, 'ingestão: 2 eventos novos (repetido no lote descartado)');
-- Reenviar o mesmo lote 3 vezes não duplica nada.
select is(
  public.ingest_events(
    '{"id":"5e55e55e-0000-4000-8000-0000000000a1","user_id":"aaaaaaaa-0000-4000-8000-00000000000a"}',
    '[{"event_id":"e0000000-0000-4000-8000-000000000001","nome":"page_viewed","slug":"contos/amara","em":"2026-10-27T12:00:00Z"},
      {"event_id":"e0000000-0000-4000-8000-000000000002","nome":"reading_progressed","slug":"contos/amara"}]'
  ), 0, 'ingestão: reenvio 1 não duplica');
select is(
  public.ingest_events(
    '{"id":"5e55e55e-0000-4000-8000-0000000000a1","user_id":"aaaaaaaa-0000-4000-8000-00000000000a"}',
    '[{"event_id":"e0000000-0000-4000-8000-000000000001","nome":"page_viewed","slug":"contos/amara","em":"2026-10-27T12:00:00Z"}]'
  ), 0, 'ingestão: reenvio 2 não duplica');
select is((select count(*)::int from public.events where user_id = 'aaaaaaaa-0000-4000-8000-00000000000a'), 2, 'ingestão: 0 duplicatas');
select is((select paragrafo from public.events where event_id = 'e0000000-0000-4000-8000-000000000002'), 7, 'ingestão: parágrafo extraído');
select is(
  public.ingest_events('{"id":"5e55e55e-0000-4000-8000-0000000000a2"}',
    '[{"event_id":"nao-e-uuid","nome":"page_viewed"},{"event_id":"e0000000-0000-4000-8000-000000000003","nome":"evento_inventado"}]'),
  0, 'ingestão: descarta event_id inválido e nome fora da taxonomia');
select is(
  public.ingest_events(('{"id":"5e55e55e-0000-4000-8000-0000000000a3","visitante":"' || repeat('a', 64) || '"}')::jsonb,
    '[{"event_id":"e0000000-0000-4000-8000-000000000004","nome":"page_viewed","slug":"nao/existe"}]'),
  1, 'ingestão: visitante sem conta entra pelo hash');
select is((select slug from public.events where event_id = 'e0000000-0000-4000-8000-000000000004'), null::text, 'ingestão: slug desconhecido vira null');
select is((select leitora from public.events where event_id = 'e0000000-0000-4000-8000-000000000004'), repeat('a', 64), 'ingestão: leitora anônima = hash diário');

-- 2) Leitora com opt-out lê um conto e a contagem dela não muda.
select is((select analytics_opt_out from public.profiles where id = '0f0f0f0f-0000-4000-8000-0000000000f0'), true, 'opt-out marcado no cadastro');
select is(
  public.ingest_events('{"id":"5e55e55e-0000-4000-8000-0000000000f1","user_id":"0f0f0f0f-0000-4000-8000-0000000000f0"}',
    '[{"event_id":"e0000000-0000-4000-8000-0000000000f1","nome":"page_viewed","slug":"contos/amara"},
      {"event_id":"e0000000-0000-4000-8000-0000000000f2","nome":"reading_started","slug":"contos/amara"}]'),
  0, 'opt-out: nenhum evento gravado');
select is((select count(*)::int from public.events where user_id = '0f0f0f0f-0000-4000-8000-0000000000f0'), 0, 'opt-out: 0 eventos');
select is((select count(*)::int from public.sessions where user_id = '0f0f0f0f-0000-4000-8000-0000000000f0'), 0, 'opt-out: 0 sessões');

-- 3) cron lista refresh, partição e retenção.
select is(
  (select count(*)::int from cron.job where jobname in ('koru-paineis', 'koru-particoes', 'koru-retencao')),
  3, 'pg_cron: refresh, partição e retenção agendados');
select ok(
  (select count(*) >= 3 from pg_inherits where inhparent = 'public.events'::regclass),
  'eventos particionados (mês corrente + 2 à frente + default)');

-- 4) Apagar a conta remove eventos, sessões e progresso em cascata.
insert into public.reading_progress (user_id, slug, paragrafo, atualizado_em)
  values ('aaaaaaaa-0000-4000-8000-00000000000a', 'contos/amara', 'p-7', now());
delete from auth.users where id = 'aaaaaaaa-0000-4000-8000-00000000000a';
select is(
  (select count(*)::int from public.events where user_id = 'aaaaaaaa-0000-4000-8000-00000000000a')
  + (select count(*)::int from public.sessions where user_id = 'aaaaaaaa-0000-4000-8000-00000000000a')
  + (select count(*)::int from public.reading_progress where user_id = 'aaaaaaaa-0000-4000-8000-00000000000a'),
  0, 'apagar a conta zera eventos, sessões e progresso');

-- 5) Salt: nunca linha com mais de 24 h (o job apaga antes).
select ok(public.salt_do_dia() ~ '^[0-9a-f]{64}$', 'salt do dia com 256 bits');
select is(public.salt_do_dia(), public.salt_do_dia(), 'mesmo salt durante o dia');
insert into private.analytics_salts (dia, salt, criado_em) values (current_date - 2, 'velho', now() - interval '2 days');
select lives_ok((select command from cron.job where jobname = 'koru-salt'), 'job do salt roda');
select is((select count(*)::int from private.analytics_salts where criado_em < now() - interval '24 hours'), 0, 'nenhum salt com mais de 24 h');

-- Retenção de 13 meses roda sem erro.
select lives_ok('select private.aplicar_retencao()', 'retenção roda');
select lives_ok('select private.criar_particoes(2)', 'criação de partições é idempotente');

select * from finish();
rollback;
