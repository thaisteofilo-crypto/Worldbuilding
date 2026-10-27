-- ════════════════════════════════════════════════════════════════════
-- Korú · 003 · Progresso de leitura e faixas de áudio
-- reading_progress (LEI-02, contrato ProgressoLeitura) e audio_tracks
-- (AUD-03: uma versão publicada por documento, caminho versionado).
-- ════════════════════════════════════════════════════════════════════

-- ─── Progresso ────────────────────────────────────────────────────────
create table public.reading_progress (
  user_id       uuid not null references auth.users (id) on delete cascade,
  slug          text not null references public.documents_catalog (slug) on delete cascade on update cascade,
  paragrafo     text not null check (paragrafo ~ '^p-[0-9]{1,5}$'),
  pct           real not null default 0 check (pct >= 0 and pct <= 1),
  audio_t       numeric(9, 2) check (audio_t is null or audio_t >= 0),
  -- Relógio da leitora: o mais recente vence (salvar_progresso).
  atualizado_em timestamptz not null,
  created_at    timestamptz not null default now(),
  primary key (user_id, slug)
);
create index reading_progress_slug_idx on public.reading_progress (slug);
create index reading_progress_recente_idx on public.reading_progress (user_id, atualizado_em desc);

alter table public.reading_progress enable row level security;

-- A leitora só lê e escreve as próprias linhas (SUP-02).
create policy "progresso: dona lê"
  on public.reading_progress for select to authenticated
  using (user_id = (select auth.uid()));
create policy "progresso: dona cria"
  on public.reading_progress for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "progresso: dona altera"
  on public.reading_progress for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "progresso: dona apaga"
  on public.reading_progress for delete to authenticated
  using (user_id = (select auth.uid()));
revoke all on public.reading_progress from anon;

-- Upsert em que o registro mais recente vence. security invoker: roda com a
-- RLS da própria leitora.
create or replace function public.salvar_progresso(
  p_slug text,
  p_paragrafo text,
  p_pct real,
  p_atualizado_em timestamptz,
  p_audio_t numeric default null
)
returns void
language sql
security invoker
set search_path = ''
as $$
  insert into public.reading_progress as rp (user_id, slug, paragrafo, pct, audio_t, atualizado_em)
  values ((select auth.uid()), p_slug, p_paragrafo, least(greatest(p_pct, 0), 1), p_audio_t,
          least(p_atualizado_em, now() + interval '5 minutes'))
  on conflict (user_id, slug) do update
    set paragrafo = excluded.paragrafo,
        pct = excluded.pct,
        audio_t = excluded.audio_t,
        atualizado_em = excluded.atualizado_em
    where rp.atualizado_em < excluded.atualizado_em
$$;
revoke all on function public.salvar_progresso(text, text, real, timestamptz, numeric) from public, anon;
grant execute on function public.salvar_progresso(text, text, real, timestamptz, numeric) to authenticated, service_role;

-- ─── Áudio ────────────────────────────────────────────────────────────
-- Arquivo no bucket privado `audio`, caminho <secao>/<doc>/<versao>.m4a,
-- nunca sobrescrito. mapa = [{paragrafo, inicio, fim}] (AUD-05).
create table public.audio_tracks (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null references public.documents_catalog (slug) on delete cascade on update cascade,
  versao       integer not null check (versao >= 1),
  caminho      text not null unique check (caminho ~ '^(livro|contos|biblia)/[a-z0-9-]+/[0-9]+\.(m4a|mp3|aac)$'),
  mime         text not null default 'audio/mp4' check (mime in ('audio/mp4', 'audio/mpeg', 'audio/aac')),
  duracao      numeric(9, 2) check (duracao is null or duracao > 0),
  bytes        bigint check (bytes is null or bytes > 0),
  lufs         numeric(5, 2),
  estado       public.audio_estado not null default 'enviando',
  mapa         jsonb check (mapa is null or jsonb_typeof(mapa) = 'array'),
  erro         text,
  criado_por   uuid references auth.users (id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  publicada_em timestamptz,
  unique (slug, versao),
  constraint audio_publicada_tem_duracao check (estado <> 'publicada' or duracao is not null)
);
-- Uma única faixa publicada por documento (AUD-03, check 6).
create unique index audio_uma_publicada_por_doc on public.audio_tracks (slug) where estado = 'publicada';
create index audio_tracks_criado_por_idx on public.audio_tracks (criado_por);
create index audio_tracks_falhas_idx on public.audio_tracks (updated_at desc) where estado = 'falhou';

create trigger audio_tracks_updated_at
  before update on public.audio_tracks
  for each row execute function private.set_updated_at();

alter table public.audio_tracks enable row level security;

-- Faixa publicada de texto no ar é visível; admin vê todas. O arquivo em si
-- só sai por signed URL gerada no servidor.
create policy "áudio: publicada para todas, tudo para admin"
  on public.audio_tracks for select to anon, authenticated
  using (
    (estado = 'publicada' and exists (
      select 1 from public.documents_catalog d where d.slug = audio_tracks.slug and d.estado = 'no_ar'
    ))
    or (select private.is_admin())
  );
create policy "áudio: admin cria"
  on public.audio_tracks for insert to authenticated
  with check ((select private.is_admin()));
create policy "áudio: admin altera"
  on public.audio_tracks for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "áudio: admin apaga"
  on public.audio_tracks for delete to authenticated
  using ((select private.is_admin()));

-- Publica uma versão e arquiva a anterior na mesma transação (quem está
-- ouvindo a antiga continua com a signed URL dela).
create or replace function public.publicar_audio(p_id uuid)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_slug text;
begin
  select slug into v_slug from public.audio_tracks where id = p_id;
  if v_slug is null then
    raise exception 'faixa inexistente' using errcode = 'P0002';
  end if;
  update public.audio_tracks set estado = 'arquivada'
    where slug = v_slug and estado = 'publicada' and id <> p_id;
  update public.audio_tracks set estado = 'publicada', publicada_em = now()
    where id = p_id;
end
$$;
revoke all on function public.publicar_audio(uuid) from public, anon;
grant execute on function public.publicar_audio(uuid) to authenticated, service_role;
