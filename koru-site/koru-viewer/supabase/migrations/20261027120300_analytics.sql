-- ════════════════════════════════════════════════════════════════════
-- Korú · 004 · Medição própria e conforme a LGPD (ANL-01, ANL-02, ANL-03)
-- Sem IP, sem user agent: só país, tipo de aparelho e família do navegador.
-- Visitante sem conta = hash diário com salt apagado em menos de 24 h.
-- Eventos brutos particionados por mês, 13 meses de retenção.
-- Painéis em views materializadas no schema privado (nunca pela API).
-- ════════════════════════════════════════════════════════════════════

-- ─── Salt diário ──────────────────────────────────────────────────────
create table private.analytics_salts (
  dia       date primary key,
  salt      text not null,
  criado_em timestamptz not null default now()
);

-- Salt do dia (UTC). Criado na primeira chamada; o cron apaga antes de 24 h.
create or replace function public.salt_do_dia()
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_dia date := (now() at time zone 'utc')::date;
  v_salt text;
begin
  insert into private.analytics_salts (dia, salt)
  values (v_dia, replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''))
  on conflict (dia) do nothing;
  select salt into v_salt from private.analytics_salts where dia = v_dia;
  return v_salt;
end
$$;
revoke all on function public.salt_do_dia() from public, anon, authenticated;
grant execute on function public.salt_do_dia() to service_role;

-- ─── Sessões ──────────────────────────────────────────────────────────
create table public.sessions (
  id            uuid primary key,
  user_id       uuid references auth.users (id) on delete cascade,
  -- Só para quem lê sem conta: sha256(salt do dia + rede + família do navegador).
  visitante     text check (visitante is null or visitante ~ '^[0-9a-f]{64}$'),
  iniciada_em   timestamptz not null default now(),
  vista_em      timestamptz not null default now(),
  entrada       text check (char_length(entrada) <= 300),
  referrer_host text check (char_length(referrer_host) <= 200),
  utm_source    text check (char_length(utm_source) <= 100),
  utm_medium    text check (char_length(utm_medium) <= 100),
  utm_campaign  text check (char_length(utm_campaign) <= 100),
  pais          char(2),
  aparelho      text check (aparelho in ('mobile', 'tablet', 'desktop')),
  navegador     text check (navegador in ('chrome', 'safari', 'firefox', 'edge', 'samsung', 'outro'))
);
create index sessions_user_idx on public.sessions (user_id, iniciada_em desc);
create index sessions_iniciada_idx on public.sessions (iniciada_em desc);

alter table public.sessions enable row level security;

-- Só a admin lê pela API; escrita só por ingest_events (service role).
create policy "sessões: admin lê"
  on public.sessions for select to authenticated
  using ((select private.is_admin()));
revoke insert, update, delete on public.sessions from anon, authenticated;
revoke all on public.sessions from anon;

-- ─── Eventos (append-only, particionado por mês) ─────────────────────
create table public.events (
  event_id    uuid not null,
  em          timestamptz not null,
  recebido_em timestamptz not null default now(),
  session_id  uuid not null,
  user_id     uuid references auth.users (id) on delete cascade,
  -- Identidade agregável: user_id, ou o hash diário do visitante.
  leitora     text not null,
  nome        public.evento_nome not null,
  slug        text references public.documents_catalog (slug) on delete set null on update cascade,
  path        text check (char_length(path) <= 300),
  paragrafo   integer check (paragrafo is null or paragrafo >= 1),
  marco       smallint check (marco is null or marco in (25, 50, 75)),
  segundos    integer check (segundos is null or segundos >= 0),
  props       jsonb not null default '{}'::jsonb,
  primary key (event_id, em)
) partition by range (em);

create index events_slug_nome_em_idx on public.events (slug, nome, em desc);
create index events_user_em_idx on public.events (user_id, em desc);
create index events_session_idx on public.events (session_id);
create index events_em_idx on public.events (em desc);

alter table public.events enable row level security;

create policy "eventos: admin lê"
  on public.events for select to authenticated
  using ((select private.is_admin()));
revoke insert, update, delete on public.events from anon, authenticated;
revoke all on public.events from anon;

-- Partições moram em private (não aparecem na API nem em public).
-- Default: rede de segurança para datas sem partição.
create table private.events_default partition of public.events default;

create or replace function private.criar_particoes(p_meses_a_frente integer default 2)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_inicio date;
  i integer;
begin
  for i in 0..greatest(p_meses_a_frente, 0) loop
    v_inicio := (date_trunc('month', now()) + make_interval(months => i))::date;
    execute format(
      'create table if not exists private.%I partition of public.events for values from (%L) to (%L)',
      'events_' || to_char(v_inicio, 'YYYY_MM'),
      v_inicio,
      (v_inicio + interval '1 month')::date
    );
  end loop;
end
$$;
revoke all on function private.criar_particoes(integer) from public, anon, authenticated;

-- Mês corrente + 2 à frente já na criação.
select private.criar_particoes(2);

-- Deduplicação global por event_id (independe da partição).
create table private.event_ids (
  event_id    uuid primary key,
  recebido_em timestamptz not null default now()
);
create index event_ids_recebido_idx on private.event_ids (recebido_em);

-- Falhas operacionais (linha de saúde, ADM-04): ingestão, áudio, CSP.
create table private.falhas (
  id      bigint generated always as identity primary key,
  tipo    text not null check (tipo in ('ingestao', 'audio', 'csp', 'revalidacao')),
  detalhe text check (char_length(detalhe) <= 1000),
  em      timestamptz not null default now()
);
create index falhas_tipo_em_idx on private.falhas (tipo, em desc);

create or replace function public.registrar_falha(p_tipo text, p_detalhe text)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into private.falhas (tipo, detalhe) values (p_tipo, left(p_detalhe, 1000));
$$;
revoke all on function public.registrar_falha(text, text) from public, anon, authenticated;
grant execute on function public.registrar_falha(text, text) to service_role;

-- ─── Ingestão ─────────────────────────────────────────────────────────
-- Chamada só pelo Route Handler /api/e (service role). Valida, deduplica
-- por event_id e respeita o opt-out. Devolve quantos eventos entraram.
create or replace function public.ingest_events(p_sessao jsonb, p_eventos jsonb)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_sessao  uuid;
  v_user    uuid;
  v_leitora text;
  v_n       integer;
begin
  if jsonb_typeof(p_eventos) <> 'array' or jsonb_array_length(p_eventos) = 0 then
    return 0;
  end if;
  if jsonb_array_length(p_eventos) > 100 then
    raise exception 'lote grande demais' using errcode = '22023';
  end if;

  v_sessao := (p_sessao ->> 'id')::uuid;
  v_user := nullif(p_sessao ->> 'user_id', '')::uuid;

  -- Opt-out (ANL-02): a leitora que pediu para não ser medida não gera linha.
  if v_user is not null and exists (
    select 1 from public.profiles where id = v_user and analytics_opt_out
  ) then
    return 0;
  end if;

  v_leitora := coalesce(v_user::text, nullif(p_sessao ->> 'visitante', ''), v_sessao::text);

  insert into public.sessions as s (
    id, user_id, visitante, entrada, referrer_host, utm_source, utm_medium, utm_campaign,
    pais, aparelho, navegador
  )
  values (
    v_sessao, v_user, nullif(p_sessao ->> 'visitante', ''),
    left(p_sessao ->> 'entrada', 300), left(p_sessao ->> 'referrer_host', 200),
    left(p_sessao ->> 'utm_source', 100), left(p_sessao ->> 'utm_medium', 100),
    left(p_sessao ->> 'utm_campaign', 100),
    case when (p_sessao ->> 'pais') ~ '^[A-Z]{2}$' then p_sessao ->> 'pais' end,
    case when (p_sessao ->> 'aparelho') in ('mobile', 'tablet', 'desktop') then p_sessao ->> 'aparelho' end,
    case when (p_sessao ->> 'navegador') in ('chrome', 'safari', 'firefox', 'edge', 'samsung', 'outro')
      then p_sessao ->> 'navegador' end
  )
  on conflict (id) do update
    set vista_em = now(),
        user_id = coalesce(s.user_id, excluded.user_id);

  with entrada as (
    select distinct on ((e ->> 'event_id')::uuid) e
    from jsonb_array_elements(p_eventos) as e
    where (e ->> 'event_id') ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      and (e ->> 'nome') = any (enum_range(null::public.evento_nome)::text[])
  ),
  novos as (
    insert into private.event_ids (event_id)
    select (e ->> 'event_id')::uuid from entrada
    on conflict do nothing
    returning event_id
  )
  insert into public.events (
    event_id, em, session_id, user_id, leitora, nome, slug, path, paragrafo, marco, segundos, props
  )
  select
    (x.e ->> 'event_id')::uuid,
    -- Relógio da leitora limitado a [agora − 2 dias, agora].
    least(greatest(coalesce((x.e ->> 'em')::timestamptz, now()), now() - interval '2 days'), now()),
    v_sessao,
    v_user,
    v_leitora,
    (x.e ->> 'nome')::public.evento_nome,
    (select c.slug from public.documents_catalog c where c.slug = x.e ->> 'slug'),
    left(x.e -> 'props' ->> 'path', 300),
    nullif(substring(x.e -> 'props' ->> 'paragrafo' from '^p-([0-9]{1,5})$'), '')::integer,
    case when (x.e -> 'props' ->> 'marco') in ('25', '50', '75') then (x.e -> 'props' ->> 'marco')::smallint end,
    case when (x.e -> 'props' ->> 'segundosAtivos') ~ '^[0-9]{1,7}$'
      then (x.e -> 'props' ->> 'segundosAtivos')::integer end,
    coalesce(x.e -> 'props', '{}'::jsonb) - 'path'
  from entrada x
  join novos n on n.event_id = (x.e ->> 'event_id')::uuid;

  get diagnostics v_n = row_count;
  return v_n;
end
$$;
revoke all on function public.ingest_events(jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.ingest_events(jsonb, jsonb) to service_role;

-- ─── Cálculos do painel "Leitoras" ────────────────────────────────────
-- Uma definição só, usada por "Hoje" (ao vivo) e pelas MVs (7 e 30 dias).
-- entraram = abriram qualquer página; leram = começaram um texto;
-- terminaram = concluíram um texto; voltaram = vieram em 2+ dias, ou hoje
-- e antes de hoje.
create or replace function private.calc_resumo(p_desde timestamptz)
returns table (entraram bigint, leram bigint, terminaram bigint, voltaram bigint)
language sql
stable
set search_path = ''
as $$
  with janela as (
    select leitora, nome, (em at time zone 'America/Sao_Paulo')::date as dia
    from public.events
    where em >= p_desde
  )
  select
    count(distinct leitora) filter (where nome = 'page_viewed'),
    count(distinct leitora) filter (where nome = 'reading_started'),
    count(distinct leitora) filter (where nome = 'reading_completed'),
    (select count(*) from (
      select j.leitora from janela j
      group by j.leitora
      having count(distinct j.dia) >= 2
        or exists (
          select 1 from public.events e2
          where e2.leitora = j.leitora and e2.em < p_desde
            and e2.em >= p_desde - interval '30 days'
        )
    ) v)
  from janela
$$;

create or replace function private.calc_funil(p_desde timestamptz)
returns table (slug text, abriram bigint, comecaram bigint, metade bigint, terminaram bigint, ouviram bigint)
language sql
stable
set search_path = ''
as $$
  select
    e.slug,
    count(distinct e.leitora) filter (where e.nome = 'page_viewed'),
    count(distinct e.leitora) filter (where e.nome = 'reading_started'),
    count(distinct e.leitora) filter (where e.nome = 'reading_progressed' and e.marco >= 50),
    count(distinct e.leitora) filter (where e.nome = 'reading_completed'),
    count(distinct e.leitora) filter (where e.nome = 'audio_played')
  from public.events e
  where e.em >= p_desde and e.slug is not null
  group by e.slug
$$;

-- Origem de cada sessão = utm_source, senão host de referência, senão "direto".
create or replace function private.calc_origens(p_desde timestamptz)
returns table (origem text, visitas bigint)
language sql
stable
set search_path = ''
as $$
  select coalesce(nullif(s.utm_source, ''), nullif(s.referrer_host, ''), 'direto') as origem,
         count(*) as visitas
  from public.sessions s
  where s.iniciada_em >= p_desde
  group by 1
  order by 2 desc, 1
$$;

-- Onde param: parágrafo mais distante de cada leitora que não terminou.
create or replace function private.calc_abandono(p_desde timestamptz)
returns table (slug text, paragrafo integer, pararam bigint)
language sql
stable
set search_path = ''
as $$
  with por_leitora as (
    select e.slug, e.leitora, max(e.paragrafo) as paragrafo,
           bool_or(e.nome = 'reading_completed') as terminou
    from public.events e
    where e.em >= p_desde and e.slug is not null
    group by e.slug, e.leitora
  )
  select slug, paragrafo, count(*)
  from por_leitora
  where not terminou and paragrafo is not null
  group by slug, paragrafo
$$;

create materialized view private.mv_resumo as
  select '7d'::text as periodo, r.*, now() as atualizado_em from private.calc_resumo(now() - interval '7 days') r
  union all
  select '30d'::text, r.*, now() from private.calc_resumo(now() - interval '30 days') r;
create unique index mv_resumo_pk on private.mv_resumo (periodo);

create materialized view private.mv_funil as
  select '7d'::text as periodo, f.* from private.calc_funil(now() - interval '7 days') f
  union all
  select '30d'::text, f.* from private.calc_funil(now() - interval '30 days') f;
create unique index mv_funil_pk on private.mv_funil (periodo, slug);

create materialized view private.mv_origens as
  select '7d'::text as periodo, o.* from private.calc_origens(now() - interval '7 days') o
  union all
  select '30d'::text, o.* from private.calc_origens(now() - interval '30 days') o;
create unique index mv_origens_pk on private.mv_origens (periodo, origem);

create materialized view private.mv_abandono as
  select '7d'::text as periodo, a.* from private.calc_abandono(now() - interval '7 days') a
  union all
  select '30d'::text, a.* from private.calc_abandono(now() - interval '30 days') a;
create unique index mv_abandono_pk on private.mv_abandono (periodo, slug, paragrafo);

revoke all on private.mv_resumo, private.mv_funil, private.mv_origens, private.mv_abandono
  from public, anon, authenticated;

create or replace function private.atualizar_paineis()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  refresh materialized view concurrently private.mv_resumo;
  refresh materialized view concurrently private.mv_funil;
  refresh materialized view concurrently private.mv_origens;
  refresh materialized view concurrently private.mv_abandono;
end
$$;
revoke all on function private.atualizar_paineis() from public, anon, authenticated;

-- Quem pode ler painéis: o servidor (service role) ou uma admin logada.
create or replace function private.pode_ler_painel()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', '') = 'service_role'
      or (select private.is_admin())
$$;

create or replace function private.inicio_periodo(p_periodo text)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select case p_periodo
    when 'hoje' then (date_trunc('day', now() at time zone 'America/Sao_Paulo')) at time zone 'America/Sao_Paulo'
    when '7d' then now() - interval '7 days'
    when '30d' then now() - interval '30 days'
  end
$$;

-- Painel "Leitoras" (contrato ResumoLeitoras, sem títulos: o servidor junta).
-- "hoje" lê os eventos brutos; 7d e 30d leem as MVs.
create or replace function public.painel_leitoras(p_periodo text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_desde timestamptz;
  v jsonb;
begin
  if not private.pode_ler_painel() then
    raise exception 'acesso negado' using errcode = '42501';
  end if;
  v_desde := private.inicio_periodo(p_periodo);
  if v_desde is null then
    raise exception 'período inválido' using errcode = '22023';
  end if;

  if p_periodo = 'hoje' then
    select jsonb_build_object(
      'periodo', p_periodo,
      'entraram', r.entraram, 'leram', r.leram, 'terminaram', r.terminaram, 'voltaram', r.voltaram,
      'obras', coalesce((
        select jsonb_agg(to_jsonb(f) order by f.abriram desc, f.slug)
        from private.calc_funil(v_desde) f
      ), '[]'::jsonb),
      'origens', coalesce((
        select jsonb_agg(to_jsonb(o) order by o.visitas desc, o.origem)
        from (select * from private.calc_origens(v_desde) limit 5) o
      ), '[]'::jsonb),
      'atualizado_em', now()
    ) into v
    from private.calc_resumo(v_desde) r;
  else
    select jsonb_build_object(
      'periodo', p_periodo,
      'entraram', coalesce(r.entraram, 0), 'leram', coalesce(r.leram, 0),
      'terminaram', coalesce(r.terminaram, 0), 'voltaram', coalesce(r.voltaram, 0),
      'obras', coalesce((
        select jsonb_agg(to_jsonb(f) - 'periodo' order by f.abriram desc, f.slug)
        from private.mv_funil f where f.periodo = p_periodo
      ), '[]'::jsonb),
      'origens', coalesce((
        select jsonb_agg(jsonb_build_object('origem', o.origem, 'visitas', o.visitas) order by o.visitas desc, o.origem)
        from (select * from private.mv_origens where periodo = p_periodo order by visitas desc, origem limit 5) o
      ), '[]'::jsonb),
      'atualizado_em', r.atualizado_em
    ) into v
    from (select 1) um
    left join private.mv_resumo r on r.periodo = p_periodo;
  end if;
  return v;
end
$$;
revoke all on function public.painel_leitoras(text) from public, anon;
grant execute on function public.painel_leitoras(text) to authenticated, service_role;

create or replace function public.painel_abandono(p_slug text, p_periodo text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_desde timestamptz;
begin
  if not private.pode_ler_painel() then
    raise exception 'acesso negado' using errcode = '42501';
  end if;
  v_desde := private.inicio_periodo(p_periodo);
  if v_desde is null then
    raise exception 'período inválido' using errcode = '22023';
  end if;
  if p_periodo = 'hoje' then
    return coalesce((
      select jsonb_agg(jsonb_build_object('paragrafo', a.paragrafo, 'pararam', a.pararam) order by a.paragrafo)
      from private.calc_abandono(v_desde) a where a.slug = p_slug
    ), '[]'::jsonb);
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object('paragrafo', a.paragrafo, 'pararam', a.pararam) order by a.paragrafo)
    from private.mv_abandono a where a.periodo = p_periodo and a.slug = p_slug
  ), '[]'::jsonb);
end
$$;
revoke all on function public.painel_abandono(text, text) from public, anon;
grant execute on function public.painel_abandono(text, text) to authenticated, service_role;

-- ─── Retenção (13 meses) ──────────────────────────────────────────────
create or replace function private.aplicar_retencao()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  r record;
  v_limite date := (date_trunc('month', now()) - interval '13 months')::date;
begin
  for r in
    select c.relname
    from pg_inherits i
    join pg_class c on c.oid = i.inhrelid
    join pg_namespace n on n.oid = c.relnamespace
    where i.inhparent = 'public.events'::regclass
      and n.nspname = 'private'
      and c.relname ~ '^events_[0-9]{4}_[0-9]{2}$'
  loop
    if to_date(substring(r.relname from 8), 'YYYY_MM') < v_limite then
      execute format('drop table private.%I', r.relname);
    end if;
  end loop;
  delete from private.events_default where em < v_limite;
  delete from public.sessions where iniciada_em < v_limite;
  delete from private.event_ids where recebido_em < now() - interval '40 days';
  delete from private.rate_limits where janela_inicio < now() - interval '1 day';
  delete from private.falhas where em < now() - interval '90 days';
end
$$;
revoke all on function private.aplicar_retencao() from public, anon, authenticated;
