-- ════════════════════════════════════════════════════════════════════
-- Korú · 001 · Extensões, schema privado, tipos e perfis
-- Projeto novo, recriável do zero (SUP-01). Nada aqui cria exec_sql,
-- documents, images nem gallery_metadata.
-- ════════════════════════════════════════════════════════════════════

-- pg_cron agenda refresh dos painéis, partições, retenção, salt e publicação
-- agendada. pg_net chama /api/revalidate quando um texto agendado entra no ar.
create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;

-- Schema privado: nunca exposto pela API (config.toml → api.schemas).
-- anon/authenticated só recebem USAGE para avaliar policies que chamam
-- private.is_admin(); nenhuma tabela daqui tem GRANT para eles.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated, service_role;
alter default privileges in schema private revoke all on tables from public, anon, authenticated;
alter default privileges in schema private revoke all on functions from public, anon, authenticated;

-- ─── Tipos ────────────────────────────────────────────────────────────
create type public.papel as enum ('leitora', 'admin');
create type public.doc_secao as enum ('livro', 'contos', 'biblia');
create type public.doc_tipo as enum ('capitulo', 'epilogo', 'conto', 'biblia');
-- Estado editorial (contrato EstadoEditorial, SUP-04).
create type public.doc_estado as enum ('rascunho', 'agendado', 'no_ar', 'arquivado');
-- Etapa de escrita (antigo status.* de site_content).
create type public.doc_etapa as enum ('rascunho', 'aprimorar', 'revisar', 'completo', 'arquivar');
create type public.audio_estado as enum ('enviando', 'preparando', 'pronto', 'publicada', 'falhou', 'arquivada');
-- Taxonomia de ANL-01 (contrato NomeEvento).
create type public.evento_nome as enum (
  'page_viewed', 'reading_started', 'reading_progressed', 'reading_completed',
  'audio_played', 'audio_progressed', 'audio_completed',
  'heartbeat', 'next_clicked', 'web_vital'
);

-- ─── updated_at ───────────────────────────────────────────────────────
create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end
$$;

-- ─── Perfis ───────────────────────────────────────────────────────────
-- Uma linha por conta. role decide o admin (SEG-02); analytics_opt_out é o
-- "não medir minha leitura" (ANL-02). Apagar a conta apaga o perfil.
create table public.profiles (
  id                uuid primary key references auth.users (id) on delete cascade,
  nome              text check (char_length(nome) <= 120),
  role              public.papel not null default 'leitora',
  analytics_opt_out boolean not null default false,
  prefs             jsonb not null default '{}'::jsonb check (jsonb_typeof(prefs) = 'object'),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create index profiles_admin_idx on public.profiles (id) where role = 'admin';

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function private.set_updated_at();

-- É admin quem tem profiles.role = 'admin'. security definer para a policy
-- não depender da policy de profiles (evita recursão).
create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  )
$$;
revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to anon, authenticated, service_role;

-- Perfil criado junto com a conta. O opt-out pode vir marcado no cadastro.
create or replace function private.criar_perfil()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, nome, analytics_opt_out)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data ->> 'name', new.raw_user_meta_data ->> 'full_name'), 120),
    coalesce((new.raw_user_meta_data ->> 'analytics_opt_out')::boolean, false)
  )
  on conflict (id) do nothing;
  return new;
end
$$;
revoke all on function private.criar_perfil() from public;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.criar_perfil();

alter table public.profiles enable row level security;

-- Uma policy permissiva por papel e ação (Performance Advisor).
create policy "perfil: dona lê o próprio, admin lê todos"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select private.is_admin()));

create policy "perfil: dona edita o próprio"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- A leitora só altera nome, opt-out e preferências. role nunca.
revoke insert, update, delete on public.profiles from anon, authenticated;
grant update (nome, analytics_opt_out, prefs) on public.profiles to authenticated;
revoke all on public.profiles from anon;
