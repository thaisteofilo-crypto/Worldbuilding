#!/usr/bin/env node
/*
 * Roda supabase/migrations + seeds (2 vezes cada, para provar idempotência)
 * + os testes pgTAP de supabase/tests num Postgres em memória (PGlite), sem
 * Docker e sem projeto Supabase. Emula o mínimo do Supabase (papéis anon,
 * authenticated e service_role, auth.uid(), storage, cron) e um pgTAP mínimo
 * (ok, is, isnt, throws_ok, lives_ok).
 *
 *   npm i --no-save @electric-sql/pglite && node scripts/testar-banco-pglite.mjs
 *
 * Não substitui `npx supabase test db` (Postgres real com pg_cron e pgTAP):
 * valida schema, policies e seeds antes de existir um projeto.
 */
import { PGlite } from "@electric-sql/pglite"
import fs from "fs"
import path from "path"
import { fileURLToPath } from "url"

const dir = process.argv[2] ?? path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "supabase")
const db = new PGlite()

const stub = `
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
`

function limpar(sql) {
  return sql
    .split("\n")
    .filter((l) => !/^\s*create extension/i.test(l))
    .join("\n")
}

async function rodar(nome, sql) {
  try {
    const res = await db.exec(limpar(sql)).catch(async (e) => { await db.exec('rollback').catch(() => {}); throw e })
    const linhas = res.flatMap((r) => r.rows.flatMap((row) => Object.values(row))).filter((v) => typeof v === "string")
    const falhas = linhas.filter((l) => l.startsWith("not ok"))
    const oks = linhas.filter((l) => l.startsWith("ok"))
    console.log(`✔ ${nome}${oks.length || falhas.length ? ` · ${oks.length} ok, ${falhas.length} falhas` : ""}`)
    for (const f of falhas) console.log("   ✘ " + f)
    if (process.env.VERBOSE) for (const o of oks) console.log("   · " + o)
    return falhas.length
  } catch (e) {
    console.log(`✘ ${nome}: ${e.message}`)
    return 1
  }
}

let erros = 0
erros += await rodar("stub supabase", stub)
const migs = fs.readdirSync(path.join(dir, "migrations")).filter((f) => f.endsWith(".sql")).sort()
for (const m of migs) erros += await rodar(m, fs.readFileSync(path.join(dir, "migrations", m), "utf8"))
erros += await rodar("seed.sql", fs.readFileSync(path.join(dir, "seed.sql"), "utf8"))
erros += await rodar("seed.sql (2ª vez)", fs.readFileSync(path.join(dir, "seed.sql"), "utf8"))
erros += await rodar("seed-teste.sql", fs.readFileSync(path.join(dir, "seed-teste.sql"), "utf8"))
erros += await rodar("seed-teste.sql (2ª vez)", fs.readFileSync(path.join(dir, "seed-teste.sql"), "utf8"))
const tdir = path.join(dir, "tests")
if (fs.existsSync(tdir)) {
  for (const t of fs.readdirSync(tdir).filter((f) => f.endsWith(".sql")).sort()) {
    erros += await rodar("teste " + t, fs.readFileSync(path.join(tdir, t), "utf8"))
  }
}
if (process.env.SQL) {
  const r = await db.exec(process.env.SQL)
  console.log(JSON.stringify(r.map((x) => x.rows), null, 1))
}
console.log(erros ? `\n${erros} problema(s)` : "\ntudo verde")
process.exit(erros ? 1 : 0)
