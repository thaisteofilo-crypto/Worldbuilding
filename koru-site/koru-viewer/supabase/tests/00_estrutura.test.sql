-- SUP-01, SUP-02 (estrutura), SUP-04 · `npx supabase test db`
begin;
create extension if not exists pgtap with schema extensions;
select * from no_plan();

-- SUP-02 check 1: toda tabela de public tem RLS.
select is(
  (select count(*)::int from pg_tables where schemaname = 'public' and not rowsecurity),
  0, 'todas as tabelas de public têm RLS ativa');

-- SUP-01 check 3 e tabelas que não voltam.
select is((select count(*)::int from pg_proc where proname = 'exec_sql'), 0, 'exec_sql não existe');
select is(
  (select count(*)::int from pg_tables where schemaname = 'public' and tablename in ('documents', 'images', 'gallery_metadata')),
  0, 'documents, images e gallery_metadata não foram recriadas');

-- Tabelas esperadas.
select is(
  (select count(*)::int from pg_tables where schemaname = 'public' and tablename in (
    'profiles', 'documents_catalog', 'site_content', 'admin_settings', 'characters', 'image_positions', 'tasks',
    'koru_chat_conversations', 'reading_progress', 'audio_tracks', 'sessions', 'events')),
  12, 'as 12 tabelas do site existem em public');

-- Policies: auth.uid() sempre dentro de (select ...) e to anon/authenticated explícito.
select is(
  (select count(*)::int from pg_policies
   where schemaname in ('public', 'storage')
     and (coalesce(qual, '') || coalesce(with_check, '')) ~ 'auth\.uid\(\)'
     and (coalesce(qual, '') || coalesce(with_check, '')) !~* 'select auth\.uid\(\)'),
  0, 'policies usam (select auth.uid())');
select is(
  (select count(*)::int from pg_policies
   where schemaname = 'public' and roles @> array['public']::name[]),
  0, 'nenhuma policy de public vale para o papel public (sempre to anon/authenticated)');

-- SUP-02 check 4: using (true) só em conteúdo público de leitura.
select is(
  (select array_agg(tablename::text order by tablename) from pg_policies
   where schemaname = 'public' and qual = 'true'),
  array['characters', 'image_positions', 'site_content'],
  'using (true) só em characters, image_positions e site_content');

-- SUP-04: enum editorial e chaves estrangeiras para o catálogo.
select is(
  (select array_agg(e.enumlabel::text order by e.enumsortorder) from pg_enum e
   join pg_type t on t.oid = e.enumtypid where t.typname = 'doc_estado'),
  array['rascunho', 'agendado', 'no_ar', 'arquivado'], 'enum doc_estado');
select is(
  (select array_agg(conrelid::regclass::text order by conrelid::regclass::text) from pg_constraint
   where contype = 'f' and confrelid = 'public.documents_catalog'::regclass and conparentid = 0),
  array['audio_tracks', 'events', 'reading_progress'],
  'progresso, áudio e eventos referenciam o catálogo');
select throws_ok(
  $$insert into public.site_content (key, value) values ('publish.contos/conto-amara.md', '{}')$$,
  '23514', null, 'site_content recusa chave legada publish.*');
select throws_ok(
  $$insert into public.site_content (key, value) values ('livro.01.title', 'x')$$,
  '23514', null, 'site_content recusa título de obra');
select is(
  (select count(*)::int from public.site_content where key like 'publish.%' or key like 'status.%' or key like '%.title'),
  0, 'site_content sem chaves legadas');
select throws_ok(
  $$update public.documents_catalog set estado = 'agendado', publish_at = null where slug = 'livro/01'$$,
  '23514', null, 'agendado exige publish_at');

-- Catálogo semeado 1:1 com content/ (34 arquivos publicáveis).
select is((select count(*)::int from public.documents_catalog), 34, 'catálogo com 34 obras');
select is((select count(distinct caminho)::int from public.documents_catalog), 34, 'um caminho por obra');

-- Buckets (SUP-02) e áudio privado (AUD-03).
select is(
  (select array_agg(id || ':' || public::text order by id) from storage.buckets
   where id in ('audio', 'banners', 'card-images', 'characters', 'gallery')),
  array['audio:false', 'banners:true', 'card-images:true', 'characters:true', 'gallery:true'],
  '5 buckets, só audio privado');

-- pg_cron (ANL-02 check 3).
select is(
  (select array_agg(jobname::text order by jobname) from cron.job where jobname like 'koru-%'),
  array['koru-agendados', 'koru-paineis', 'koru-particoes', 'koru-retencao', 'koru-salt'],
  'jobs de refresh, partição, retenção, salt e agendados');

-- Schema privado fora do alcance da API.
select is(
  (select count(*)::int from information_schema.role_table_grants
   where table_schema = 'private' and grantee in ('anon', 'authenticated')
     and not (table_name = 'keepalive' and privilege_type = 'SELECT')),
  0, 'nenhum grant de tabela em private para anon/authenticated (exceto ler o keep-alive)');
select is(
  (select string_agg(distinct column_name || ':' || privilege_type, ',') from information_schema.column_privileges
   where table_schema = 'private' and grantee = 'anon' and privilege_type <> 'SELECT'),
  'em:UPDATE', 'anon só atualiza a coluna em de private.keepalive');

-- ingest_events é security definer com search_path fixo e só para service_role.
select ok(
  (select prosecdef and proconfig @> array['search_path=""'] from pg_proc where proname = 'ingest_events'),
  'ingest_events: security definer com search_path');
select ok(not has_function_privilege('anon', 'public.ingest_events(jsonb, jsonb)', 'execute'), 'anon não chama ingest_events');
select ok(not has_function_privilege('authenticated', 'public.ingest_events(jsonb, jsonb)', 'execute'), 'authenticated não chama ingest_events');
select ok(not has_function_privilege('anon', 'public.consumir_limite(text, integer, integer)', 'execute'), 'anon não mexe no limite do chat');

-- Security Advisors 0028/0029: nenhuma SECURITY DEFINER do public executável pela API
select is((select count(*)::int from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.prosecdef
    and (has_function_privilege('anon', p.oid, 'execute') or has_function_privilege('authenticated', p.oid, 'execute'))), 0,
  'nenhuma função SECURITY DEFINER do public é executável por anon/authenticated');

select * from finish();
rollback;
