-- ════════════════════════════════════════════════════════════════════
-- Korú · 002 · Conteúdo editorial e tabelas do site
-- documents_catalog (SUP-04), site_content só com a home, admin_settings,
-- characters, image_positions, tasks, koru_chat_conversations e o limite
-- de chamadas do chat (SEG-02).
-- ════════════════════════════════════════════════════════════════════

-- ─── Catálogo editorial ───────────────────────────────────────────────
-- Uma linha por arquivo publicável de content/ (livro, contos, bíblia).
-- slug = chave do catálogo do contrato Obra ("livro/01", "contos/amara").
create table public.documents_catalog (
  slug         text primary key check (slug ~ '^(livro|contos|biblia)/[a-z0-9-]+$'),
  secao        public.doc_secao not null,
  tipo         public.doc_tipo not null,
  titulo       text not null check (char_length(titulo) between 1 and 200),
  href         text not null unique check (href ~ '^/(livro|contos|biblia)/[a-z0-9-]+$'),
  -- Caminho real do markdown em content/ (1:1 com os arquivos).
  caminho      text not null unique check (caminho ~ '^(livro|contos|biblia)/[a-z0-9-]+\.md$'),
  ordem        integer not null check (ordem >= 0),
  personagem   text,
  -- Tokens de cor da capa granulada (sem "var(--color-"), ex.: 'oru'.
  cor_a        text not null,
  cor_b        text not null,
  estado       public.doc_estado not null default 'rascunho',
  etapa        public.doc_etapa,
  publish_at   timestamptz,
  publicado_em timestamptz,
  palavras     integer not null default 0 check (palavras >= 0),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint catalogo_agendado_tem_data check (estado <> 'agendado' or publish_at is not null),
  constraint catalogo_secao_slug check (split_part(slug, '/', 1) = secao::text),
  constraint catalogo_ordem_unica unique (secao, ordem) deferrable initially deferred
);
create index documents_catalog_estado_idx on public.documents_catalog (estado);
create index documents_catalog_agendados_idx on public.documents_catalog (publish_at) where estado = 'agendado';

create trigger documents_catalog_updated_at
  before update on public.documents_catalog
  for each row execute function private.set_updated_at();

-- Marca quando o texto entrou no ar (linha de saúde: "última publicação").
create or replace function private.marcar_publicacao()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.estado = 'no_ar' and (tg_op = 'INSERT' or old.estado is distinct from 'no_ar') then
    new.publicado_em = now();
  end if;
  if new.estado <> 'agendado' then
    new.publish_at = null;
  end if;
  return new;
end
$$;

create trigger documents_catalog_publicacao
  before insert or update of estado on public.documents_catalog
  for each row execute function private.marcar_publicacao();

alter table public.documents_catalog enable row level security;

-- Leitora (com ou sem conta) vê só o que está no ar; admin vê tudo.
create policy "catálogo: no ar para todas, tudo para admin"
  on public.documents_catalog for select to anon, authenticated
  using (estado = 'no_ar' or (select private.is_admin()));
create policy "catálogo: admin cria"
  on public.documents_catalog for insert to authenticated
  with check ((select private.is_admin()));
create policy "catálogo: admin altera"
  on public.documents_catalog for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "catálogo: admin apaga"
  on public.documents_catalog for delete to authenticated
  using ((select private.is_admin()));

-- ─── Textos da home ───────────────────────────────────────────────────
-- Só os textos da home (SUP-04). Chaves documentadas em lib/site-content.ts:
-- hero.*, section.<livro|contos|biblia|personagens>.*, footer.*, home.*.
-- Estado editorial, títulos e etapa NÃO cabem aqui (vivem no catálogo).
create table public.site_content (
  -- ".title" fica reservado ao legado (biblia.*.title, livro.*.title): o
  -- título de seção usa ".titulo".
  key        text primary key check (key ~ '^(hero|section|footer|home)\.[a-z0-9_.-]+$' and key !~ '\.title$'),
  value      text not null default '' check (char_length(value) <= 4000),
  updated_at timestamptz not null default now()
);

create trigger site_content_updated_at
  before update on public.site_content
  for each row execute function private.set_updated_at();

alter table public.site_content enable row level security;

-- Conteúdo público de leitura (texto da home).
create policy "home: leitura pública"
  on public.site_content for select to anon, authenticated
  using (true);  -- conteúdo público da home (texto editorial), sem dado de leitora
create policy "home: admin cria"
  on public.site_content for insert to authenticated
  with check ((select private.is_admin()));
create policy "home: admin altera"
  on public.site_content for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "home: admin apaga"
  on public.site_content for delete to authenticated
  using ((select private.is_admin()));

-- ─── Configurações do admin ───────────────────────────────────────────
-- Antigos editor.doc_groups, editor.excluded_paths e projects.
create table public.admin_settings (
  key        text primary key check (key ~ '^[a-z][a-z0-9_.-]*$'),
  value      jsonb not null default 'null'::jsonb,
  updated_at timestamptz not null default now()
);

create trigger admin_settings_updated_at
  before update on public.admin_settings
  for each row execute function private.set_updated_at();

alter table public.admin_settings enable row level security;

create policy "config: admin lê"
  on public.admin_settings for select to authenticated
  using ((select private.is_admin()));
create policy "config: admin cria"
  on public.admin_settings for insert to authenticated
  with check ((select private.is_admin()));
create policy "config: admin altera"
  on public.admin_settings for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "config: admin apaga"
  on public.admin_settings for delete to authenticated
  using ((select private.is_admin()));

-- ─── Personagens ──────────────────────────────────────────────────────
create table public.characters (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name         text not null,
  role         text,
  gradient     text,
  accent_color text,
  morphology   text,
  ability      text,
  status       text,
  origin       text,
  species      text,
  location     text,
  mark         text,
  quote        text,
  description  text,
  image_url    text,
  order_index  integer not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index characters_ordem_idx on public.characters (order_index, name);

create trigger characters_updated_at
  before update on public.characters
  for each row execute function private.set_updated_at();

alter table public.characters enable row level security;

-- Conteúdo público de leitura (fichas de personagem).
create policy "personagens: leitura pública"
  on public.characters for select to anon, authenticated
  using (true);  -- conteúdo público (fichas de personagem), sem dado de leitora
create policy "personagens: admin cria"
  on public.characters for insert to authenticated
  with check ((select private.is_admin()));
create policy "personagens: admin altera"
  on public.characters for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "personagens: admin apaga"
  on public.characters for delete to authenticated
  using ((select private.is_admin()));

-- ─── Enquadramento de imagens ─────────────────────────────────────────
create table public.image_positions (
  key        text primary key check (char_length(key) between 1 and 200),
  x          integer not null default 50 check (x between 0 and 100),
  y          integer not null default 50 check (y between 0 and 100),
  scale      real not null default 1 check (scale > 0 and scale <= 10),
  updated_at timestamptz not null default now()
);

create trigger image_positions_updated_at
  before update on public.image_positions
  for each row execute function private.set_updated_at();

alter table public.image_positions enable row level security;

-- Conteúdo público de leitura (enquadramento das imagens).
create policy "enquadramento: leitura pública"
  on public.image_positions for select to anon, authenticated
  using (true);  -- conteúdo público (enquadramento de imagens), sem dado de leitora
create policy "enquadramento: admin cria"
  on public.image_positions for insert to authenticated
  with check ((select private.is_admin()));
create policy "enquadramento: admin altera"
  on public.image_positions for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "enquadramento: admin apaga"
  on public.image_positions for delete to authenticated
  using ((select private.is_admin()));

-- ─── Tarefas do projeto (só admin) ────────────────────────────────────
create table public.tasks (
  id          uuid primary key default gen_random_uuid(),
  title       text not null check (char_length(title) between 1 and 300),
  description text,
  status      text not null default 'todo' check (status in ('todo', 'in_progress', 'done')),
  category    text not null default 'outro' check (category in ('conto', 'capitulo', 'biblia', 'site', 'outro')),
  priority    text not null default 'normal' check (priority in ('low', 'normal', 'high')),
  order_index integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index tasks_status_ordem_idx on public.tasks (status, order_index);

create trigger tasks_updated_at
  before update on public.tasks
  for each row execute function private.set_updated_at();

alter table public.tasks enable row level security;

create policy "tarefas: admin lê"
  on public.tasks for select to authenticated
  using ((select private.is_admin()));
create policy "tarefas: admin cria"
  on public.tasks for insert to authenticated
  with check ((select private.is_admin()));
create policy "tarefas: admin altera"
  on public.tasks for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "tarefas: admin apaga"
  on public.tasks for delete to authenticated
  using ((select private.is_admin()));

-- ─── Conversas do chat público (006 + 007) ────────────────────────────
-- Sem user_agent (minimização, ANL-02). is_hidden nasce true: nada vai para
-- o feed público sem a autora liberar.
create table public.koru_chat_conversations (
  id            uuid primary key default gen_random_uuid(),
  session_id    text not null check (char_length(session_id) <= 64),
  messages      jsonb not null default '[]'::jsonb check (jsonb_typeof(messages) = 'array'),
  message_count integer generated always as (jsonb_array_length(messages)) stored,
  is_hidden     boolean not null default true,
  hidden_at     timestamptz,
  hidden_reason text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index koru_chat_session_idx on public.koru_chat_conversations (session_id);
create index koru_chat_created_idx on public.koru_chat_conversations (created_at desc);
create index koru_chat_updated_idx on public.koru_chat_conversations (updated_at desc);
create index koru_chat_visiveis_idx on public.koru_chat_conversations (updated_at desc) where is_hidden = false;

create trigger koru_chat_updated_at
  before update on public.koru_chat_conversations
  for each row execute function private.set_updated_at();

alter table public.koru_chat_conversations enable row level security;

-- Escrita e leitura do feed passam pelo servidor (service role). Pela API,
-- só a admin modera.
create policy "conversas: admin lê"
  on public.koru_chat_conversations for select to authenticated
  using ((select private.is_admin()));
create policy "conversas: admin modera"
  on public.koru_chat_conversations for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "conversas: admin apaga"
  on public.koru_chat_conversations for delete to authenticated
  using ((select private.is_admin()));

-- ─── Limite de chamadas (chat público: 20 por 10 min) ─────────────────
create table private.rate_limits (
  chave         text primary key,
  janela_inicio timestamptz not null default now(),
  contagem      integer not null default 0
);

-- Janela fixa: devolve true se a chamada cabe no limite e conta a chamada.
create or replace function public.consumir_limite(p_chave text, p_max integer, p_janela_segundos integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_contagem integer;
begin
  insert into private.rate_limits as r (chave, janela_inicio, contagem)
  values (p_chave, now(), 1)
  on conflict (chave) do update
    set contagem = case
          when r.janela_inicio < now() - make_interval(secs => p_janela_segundos) then 1
          else r.contagem + 1
        end,
        janela_inicio = case
          when r.janela_inicio < now() - make_interval(secs => p_janela_segundos) then now()
          else r.janela_inicio
        end
  returning contagem into v_contagem;
  return v_contagem <= p_max;
end
$$;
revoke all on function public.consumir_limite(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consumir_limite(text, integer, integer) to service_role;
