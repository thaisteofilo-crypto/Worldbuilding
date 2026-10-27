-- ════════════════════════════════════════════════════════════════════
-- Korú · 006 · Rotinas: keep-alive, saúde, publicação agendada e pg_cron
-- ════════════════════════════════════════════════════════════════════

-- ─── Keep-alive ───────────────────────────────────────────────────────
-- A GitHub Action diária chama registrar_keepalive() com a chave anon.
-- Toca o Postgres (evita a pausa do plano gratuito) e deixa rastro para a
-- linha de saúde. Só grava um carimbo de hora numa linha fixa.
create table private.keepalive (
  id integer primary key default 1 check (id = 1),
  em timestamptz not null default now()
);
insert into private.keepalive (id, em) values (1, now()) on conflict (id) do nothing;

create or replace function public.registrar_keepalive()
returns timestamptz
language sql
security definer
set search_path = ''
as $$
  update private.keepalive set em = now()
  where id = 1 and em < now() - interval '1 minute';
  select em from private.keepalive where id = 1;
$$;
revoke all on function public.registrar_keepalive() from public;
grant execute on function public.registrar_keepalive() to anon, authenticated, service_role;

-- ─── Saúde (ADM-04, lido por lib/data/health.ts com service role) ─────
create or replace function public.saude_banco()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'ultimo_keepalive', (select em from private.keepalive where id = 1),
    'ultima_publicacao', (select max(publicado_em) from public.documents_catalog),
    'falhas_ingestao', (select count(*) from private.falhas where tipo = 'ingestao' and em > now() - interval '24 hours'),
    'falhas_audio', (select count(*) from public.audio_tracks where estado = 'falhou' and updated_at > now() - interval '7 days'),
    'violacoes_csp', (select count(*) from private.falhas where tipo = 'csp' and em > now() - interval '24 hours'),
    'falhas_revalidacao', (select count(*) from private.falhas where tipo = 'revalidacao' and em > now() - interval '24 hours'),
    'agora', now()
  )
$$;
revoke all on function public.saude_banco() from public, anon, authenticated;
grant execute on function public.saude_banco() to service_role;

-- ─── Publicação agendada ──────────────────────────────────────────────
-- A cada 5 min: o que passou de publish_at entra no ar e o site é avisado
-- em /api/revalidate. URL e segredo ficam no Vault (scripts/supabase-setup.mjs):
--   koru_site_url          endereço público do site (sem barra no fim)
--   koru_revalidate_secret mesmo valor de REVALIDATE_SECRET na Vercel
create or replace function private.avisar_revalidacao(p_slugs text[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_url text;
  v_segredo text;
begin
  if p_slugs is null or cardinality(p_slugs) = 0 then
    return;
  end if;
  begin
    execute $q$select decrypted_secret from vault.decrypted_secrets where name = 'koru_site_url' limit 1$q$ into v_url;
    execute $q$select decrypted_secret from vault.decrypted_secrets where name = 'koru_revalidate_secret' limit 1$q$ into v_segredo;
  exception when others then
    v_url := null;
  end;
  if v_url is null or v_segredo is null then
    insert into private.falhas (tipo, detalhe)
    values ('revalidacao', 'Vault sem koru_site_url/koru_revalidate_secret; publicados: ' || array_to_string(p_slugs, ', '));
    return;
  end if;
  begin
    execute $q$select net.http_post(url := $1, body := $2, headers := $3, timeout_milliseconds := 5000)$q$
      using rtrim(v_url, '/') || '/api/revalidate',
            jsonb_build_object('slugs', to_jsonb(p_slugs)),
            jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || v_segredo);
  exception when others then
    insert into private.falhas (tipo, detalhe) values ('revalidacao', left(sqlerrm, 1000));
  end;
end
$$;
revoke all on function private.avisar_revalidacao(text[]) from public, anon, authenticated;

create or replace function private.publicar_agendados()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_slugs text[];
begin
  with publicados as (
    update public.documents_catalog
      set estado = 'no_ar'
      where estado = 'agendado' and publish_at <= now()
      returning slug
  )
  select array_agg(slug) into v_slugs from publicados;
  perform private.avisar_revalidacao(v_slugs);
  return coalesce(cardinality(v_slugs), 0);
end
$$;
revoke all on function private.publicar_agendados() from public, anon, authenticated;

-- ─── pg_cron ──────────────────────────────────────────────────────────
-- cron.schedule com o mesmo nome substitui o job (idempotente).
select cron.schedule('koru-paineis', '7 * * * *', 'select private.atualizar_paineis()');
select cron.schedule('koru-particoes', '15 3 * * *', 'select private.criar_particoes(2)');
select cron.schedule('koru-retencao', '30 3 * * *', 'select private.aplicar_retencao()');
-- Salt diário nunca passa de 24 h (ANL-02, check 5).
select cron.schedule('koru-salt', '*/5 * * * *',
  $$delete from private.analytics_salts
    where dia < (now() at time zone 'utc')::date or criado_em < now() - interval '23 hours 50 minutes'$$);
select cron.schedule('koru-agendados', '*/5 * * * *', 'select private.publicar_agendados()');

-- ─── Fechamento: nada do schema privado fica acessível pela API ───────
revoke all on all tables in schema private from public, anon, authenticated;
revoke all on all sequences in schema private from public, anon, authenticated;
