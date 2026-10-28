-- Emulação mínima do Supabase (papéis, auth, storage, cron) + pgTAP mínimo
-- para scripts/testar-banco-pglite.mjs. Não roda no projeto real.
create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
create schema auth; create schema storage; create schema extensions; create schema cron;
grant usage on schema public, auth, storage, extensions to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
create table auth.users (id uuid primary key, email text, aud text, role text, raw_user_meta_data jsonb default '{}', created_at timestamptz default now());
create function auth.uid() returns uuid language sql stable as $$
  select nullif(coalesce(nullif(current_setting('request.jwt.claim.sub', true), ''),
    (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')), '')::uuid $$;
grant execute on function auth.uid() to anon, authenticated, service_role;
create table storage.buckets (id text primary key, name text not null, public boolean default false,
  file_size_limit bigint, allowed_mime_types text[], created_at timestamptz default now());
create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets(id),
  name text, owner uuid, metadata jsonb, created_at timestamptz default now(), unique (bucket_id, name));
alter table storage.objects enable row level security;
grant all on storage.objects to anon, authenticated, service_role;
grant select on storage.buckets to anon, authenticated, service_role;
create table cron.job (jobid serial primary key, jobname text unique, schedule text, command text);
create function cron.schedule(n text, s text, c text) returns bigint language sql as $$
  insert into cron.job (jobname, schedule, command) values (n, s, c)
  on conflict (jobname) do update set schedule = excluded.schedule, command = excluded.command returning jobid $$;
grant usage on schema cron to postgres;

-- pgTAP mínimo
create function public.no_plan() returns setof text language sql as $$ select '# no_plan'::text $$;
create function public.plan(int) returns text language sql as $$ select '1..' || $1 $$;
create function public.finish() returns setof text language sql as $$ select '# fim'::text $$;
create function public.ok(boolean, text default '') returns text language sql as $$
  select case when coalesce($1, false) then 'ok' else 'not ok' end || ' - ' || $2 $$;
create function public.is(anyelement, anyelement, text default '') returns text language sql as $$
  select public.ok($1 is not distinct from $2, $3 || case when $1 is distinct from $2
    then ' (veio ' || coalesce($1::text, 'NULL') || ', esperado ' || coalesce($2::text, 'NULL') || ')' else '' end) $$;
create function public.isnt(anyelement, anyelement, text default '') returns text language sql as $$
  select public.ok($1 is distinct from $2, $3) $$;
create function public.throws_ok(text, char(5), text, text) returns text language plpgsql as $$
begin
  execute $1;
  return public.ok(false, $4 || ' (não lançou)');
exception when others then
  return public.ok(($2 is null or sqlstate = $2) and ($3 is null or sqlerrm = $3), $4 || ' [' || sqlstate || ' ' || sqlerrm || ']');
end $$;
create function public.lives_ok(text, text) returns text language plpgsql as $$
begin
  execute $1;
  return public.ok(true, $2);
exception when others then
  return public.ok(false, $2 || ' [' || sqlstate || ' ' || sqlerrm || ']');
end $$;
grant execute on all functions in schema public to anon, authenticated, service_role;
