-- ════════════════════════════════════════════════════════════════════
-- Korú · 009 · Security Advisors (SUP-02): nenhuma função SECURITY DEFINER
-- do schema public pode ser chamada por anon/authenticated via /rest/v1/rpc.
-- Achados do splinter (lints 0028/0029) no Postgres real:
--   · painel_leitoras / painel_abandono: o painel lê pelo servidor com a
--     service role (lib/data/audience.ts); a API não precisa expor isso.
--   · registrar_keepalive: vira SECURITY INVOKER; anon só toca a coluna
--     `em` da linha única de private.keepalive (RLS + grant por coluna).
-- ════════════════════════════════════════════════════════════════════

revoke execute on function public.painel_leitoras(text) from authenticated;
revoke execute on function public.painel_abandono(text, text) from authenticated;

alter table private.keepalive enable row level security;
grant select, update (em) on private.keepalive to anon, authenticated;
drop policy if exists keepalive_ler on private.keepalive;
create policy keepalive_ler on private.keepalive for select to anon, authenticated using (id = 1);
drop policy if exists keepalive_tocar on private.keepalive;
create policy keepalive_tocar on private.keepalive for update to anon, authenticated
  using (id = 1) with check (id = 1 and em <= now() + interval '1 minute');

create or replace function public.registrar_keepalive()
returns timestamptz
language sql
security invoker
set search_path = ''
as $$
  update private.keepalive set em = now()
  where id = 1 and em < now() - interval '1 minute';
  select em from private.keepalive where id = 1;
$$;
revoke all on function public.registrar_keepalive() from public;
grant execute on function public.registrar_keepalive() to anon, authenticated, service_role;
