# 04 · Áudio, analytics de leitura, painel da autora e base técnica

> Pesquisa técnica (out/2026) para o Arquivo de Korú (`koru-site/koru-viewer`, Next.js 16 App Router + Supabase, branch `stage`).
> Escopo: (a) áudio nas histórias, (b) analytics de leitura privacy-first, (c) painel de manutenção para autora não-técnica, (d) Next.js 16 + Supabase SSR, performance e PWA.
> Restrições herdadas: identidade v2 "Arquivo" (Barlow Condensed 700 caixa alta, Newsreader 400, IBM Plex Mono, nunca itálico), mobile-first, lei da parcimônia.

---

## 0. O que já existe no código e afeta estas decisões

Achados lidos no repositório antes de recomendar:

| Arquivo | Achado | Consequência |
|---|---|---|
| `proxy.ts` | Usa `supabase.auth.getUser()` em toda requisição | Uma chamada de rede ao Auth por request. Trocar por `getClaims()` (valida JWT localmente com chave pública). Ver §4.1 |
| `proxy.ts` | Site inteiro fechado por login; admin exige também cookie `koru-admin` comparado com `ADMIN_TOKEN` por `!==` | Leitores são usuários autenticados: analytics pode ser por `user_id` (com base legal clara). Comparação de token não é constant-time; preferir papel `admin` no JWT (custom claim / tabela `profiles.role`) |
| `proxy.ts` matcher | Exclui `mp3|ogg|wav|webm|mp4`, mas não `m4a|aac|opus|vtt|json` | Arquivos de áudio/legenda servidos do `public/` passariam pelo proxy e redirecionariam para `/entrar`. Na prática o áudio virá do Supabase Storage (outro host), mas acrescentar as extensões ao matcher |
| `next.config.mjs` CSP | `default-src 'self'`, sem `media-src` | **Bloqueia `<audio src="https://<proj>.supabase.co/...">`**. Adicionar `media-src 'self' blob: https://*.supabase.co` |
| `next.config.mjs` | `remotePatterns` com hostname do projeto Supabase antigo (`aaegowtthdgvbidmggct`) | Projeto foi apagado: trocar por env var do novo projeto |
| `app/api/analytics` | É analytics do **texto** (contagem de palavras, tensão), não de leitores | Analytics de leitura é greenfield. Renomear o atual para `/api/text-stats` evita confusão |
| `scripts/enable-rls.sql` | Habilita RLS e remove todas as policies (só service role acessa) | Bom ponto de partida. As novas tabelas seguem o mesmo padrão: escrita só por Route Handler com service role ou por RPC `security definer` controlada |
| `package.json` | Next 16.2, `@supabase/ssr` 0.10, `framer-motion`, Tiptap 3 | Tiptap já serve como editor do painel; não adicionar outro CMS |

---

## (a) Áudio em sites de leitura

### a.1 Arquitetura do player

**Player persistente = um único `<audio>` montado no layout raiz `app/(viewer)/layout.tsx`**, fora do `{children}`. Layouts do App Router não remontam na navegação entre rotas irmãs, então o áudio continua tocando quando a leitora vai de `/contos/amara` para `/personagens/amara`. Estado global num Context leve (ou `useSyncExternalStore` sobre um store simples), sem Redux/Zustand.

Dois modos visuais, um só elemento:

| Modo | Quando | Forma (componentes do Figma) |
|---|---|---|
| **Ficha de áudio** (expandida) | Dentro da página da história, no topo, antes do primeiro parágrafo | Componente "Ficha de áudio": título em Barlow Condensed 700 caixa alta, duração em IBM Plex Mono, botão play grande (48px), velocidade, "Régua · ciclos" como barra de progresso |
| **Mini-player** (fixo) | Ao rolar além da ficha ou ao sair da página com áudio tocando | Faixa fixa no rodapé, acima da safe area (`padding-bottom: env(safe-area-inset-bottom)`), altura 56–64px: play/pause, título truncado, progresso fino. Toque abre de volta a história no ponto atual |

Parcimônia: a ficha só aparece se a história tem áudio publicado; o mini-player só aparece se algo está tocando ou pausado há menos de X minutos. Nada de player vazio.

### a.2 Media Session API (lock screen, fones, relógio)

Essencial para "ouvir com o celular no bolso". Implementação mínima, com feature detection (`'mediaSession' in navigator`, ainda não é Baseline):

```ts
// lib/audio/media-session.ts
export function bindMediaSession(audio: HTMLAudioElement, meta: {
  title: string; artist: string; album: string; artwork: { src: string; sizes: string; type: string }[]
}) {
  if (!('mediaSession' in navigator)) return () => {}
  const ms = navigator.mediaSession
  ms.metadata = new MediaMetadata(meta)            // título do conto, "Thais Teofilo", "Arquivo de Korú"
  const clamp = (t: number) => Math.max(0, Math.min(t, audio.duration || 0))
  const handlers: [MediaSessionAction, MediaSessionActionHandler][] = [
    ['play', () => audio.play()],
    ['pause', () => audio.pause()],
    ['seekbackward', (d) => { audio.currentTime = clamp(audio.currentTime - (d.seekOffset ?? 15)) }],
    ['seekforward',  (d) => { audio.currentTime = clamp(audio.currentTime + (d.seekOffset ?? 30)) }],
    ['seekto', (d) => { if (!isNaN(audio.duration) && d.seekTime != null) audio.currentTime = clamp(d.seekTime) }],
  ]
  handlers.forEach(([a, h]) => { try { ms.setActionHandler(a, h) } catch {} })
  const sync = () => {
    ms.playbackState = audio.paused ? 'paused' : 'playing'
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      try { ms.setPositionState({ duration: audio.duration, playbackRate: audio.playbackRate, position: audio.currentTime }) } catch {}
    }
  }
  const evs = ['play', 'pause', 'ratechange', 'durationchange', 'seeked'] as const
  evs.forEach(e => audio.addEventListener(e, sync))
  return () => { evs.forEach(e => audio.removeEventListener(e, sync)); handlers.forEach(([a]) => { try { ms.setActionHandler(a, null) } catch {} }) }
}
```

- `setPositionState` em `play/pause/ratechange/durationchange/seeked` (não precisa em todo `timeupdate`; o SO interpola).
- Registrar `nexttrack`/`previoustrack` só quando houver próximo capítulo com áudio (liga ao componente "Próximo"). Registrar sem destino mostra botão morto.
- Artwork: 512x512 e 192x192 PNG/JPG (card do personagem, recortado quadrado). Gerar no upload.
- Sempre fazer cleanup ao trocar de faixa.

### a.3 iOS: limites reais (testar em aparelho)

- Safari no navegador: `<audio>` + Media Session funcionam bem no lock screen desde iOS 16.4 (artwork corrigido).
- **PWA instalado (standalone) no iOS tem bugs recorrentes**: áudio do lock screen para de responder após ~30s pausado; faixa seguinte não inicia ao terminar; Web Audio (`AudioContext`) só funciona no primeiro launch em iOS 26 (relatos WebKit 2025). Conclusão: **usar só `HTMLAudioElement`, nunca Web Audio API para a narração**; não depender de autoplay da próxima faixa no iOS standalone; mostrar "Próximo" como ação explícita.
- Screen Wake Lock não existe no iOS Safari; não é necessário para áudio.
- Autoplay: proibido pelo navegador sem gesto e indesejado na experiência. Primeiro `play()` sempre num `onClick`.

### a.4 Velocidade e retomar posição

- Velocidades: `0.8 · 1 · 1.2 · 1.5 · 2` (um botão cíclico em IBM Plex Mono "1,2×"; um toque, sem menu). `audio.preservesPitch = true` (padrão) mantém a voz natural.
- **Retomar posição**: salvar `currentTime` a cada 5s e em `pause`/`visibilitychange:hidden`:
  1. `localStorage` (instantâneo, funciona offline) com chave `koru:audio:<audio_id>`.
  2. Servidor (`reading_progress.audio_position_s`, §b) com debounce de 15s, para continuar em outro aparelho (leitoras estão logadas).
  Ao abrir: usar o maior `updated_at` entre os dois. Se posição > 95% da duração, recomeçar do zero.
- Botão "voltar 15s" é mais usado que "avançar"; os dois no mini-player é demais: só play/pause + progresso. Na ficha expandida: -15s, play, +30s, velocidade.

### a.5 Texto sincronizado com o áudio (highlight)

Recomendação em duas fases:

1. **Fase 1, por parágrafo** (barato, robusto): timestamps de início de cada parágrafo. A leitura "segue" o áudio com scroll suave opcional e um marcador lateral discreto (fio na cor `acao`) no parágrafo atual. Tocar num parágrafo pula o áudio para ele. Já entrega 80% do valor imersivo.
2. **Fase 2, por frase/palavra** (opcional): alinhamento forçado offline.
   - Ferramentas: **WhisperX** (word-level, bom para PT-BR, roda em GPU/Colab) ou **aeneas** (frase/parágrafo, simples, não foi feito para palavra).
   - Pesquisa de 2026 (Calliope, arXiv 2602.10735): leitores percebem mais o highlight **atrasado** do que adiantado; 50 ms de atraso já incomoda. Aplicar offset de -80 a -120 ms ao exibir.
   - Se a narração for TTS (ex.: ElevenLabs com timestamps), a sincronização é exata por construção.

Formato de armazenamento: JSON compacto (não WebVTT), porque o texto já está no HTML e o que se precisa é só o mapa:

```json
{ "v": 1, "unit": "paragraph", "offset_ms": -100,
  "marks": [ { "id": "p-1", "t": 0.0 }, { "id": "p-2", "t": 14.32 }, { "id": "p-3", "t": 31.08 } ] }
```

Os parágrafos ganham `id="p-N"` estável no render do MDX (plugin rehype simples). Busca do parágrafo ativo por busca binária em `timeupdate` (~4x/s), com `requestAnimationFrame` só durante reprodução. Gerar também um `.vtt` a partir do JSON para acessibilidade (legenda/transcrição) é opcional, já que o texto completo está na página.

### a.6 Formatos e codificação

| Uso | Formato | Parâmetros |
|---|---|---|
| **Narração (padrão único)** | **AAC-LC em `.m4a`** | mono, 44.1 kHz, 64 kbps (voz) / 96 kbps se houver trilha. ~0,5 MB/min |
| Alternativa leve | Opus em `.webm`/`.ogg` | 32–48 kbps mono. Suporte no `<audio>` do iOS ainda irregular: só como `<source>` secundário, nunca único |
| Ambientação (loops) | AAC `.m4a` 48–64 kbps mono/estéreo | loop sem gap: exportar com cross-fade embutido |

Uma só fonte AAC cobre 100% dos navegadores. Não vale a complexidade de HLS para faixas de 5–40 min: `<audio preload="metadata">` + range requests já fazem streaming progressivo.

Pipeline de upload (servidor, não no navegador da autora): aceitar WAV/MP3/M4A, transcodificar com ffmpeg numa Edge Function ou job (ou pedir à autora para exportar M4A no app de gravação; ver §c). Comando de referência:

```
ffmpeg -i entrada.wav -ac 1 -ar 44100 -c:a aac -b:a 64k -movflags +faststart -af "loudnorm=I=-18:TP=-1.5:LRA=11" saida.m4a
```

`-movflags +faststart` coloca o índice no início (começa a tocar antes de baixar tudo). `loudnorm` a -18 LUFS (padrão de podcast/audiolivro móvel) evita que um conto soe mais alto que outro.

### a.7 Entrega via Supabase Storage

- **Bucket `audio` privado** (site é fechado por login). Leitura por **signed URL de vida longa (ex.: 6–24h) gerada no servidor e reutilizada**. Fato da documentação do Smart CDN: cada token de signed URL é uma entrada de cache separada; **gerar uma URL nova por request mata o cache**. Então: gerar uma por `(audio_id, janela de 6h)` e guardar em `unstable_cache`/`'use cache'` com `cacheLife` de 5h.
- Smart CDN só no plano Pro. No Free, o CDN básico funciona, mas sem invalidação automática: **nunca sobrescrever arquivo; cada nova versão = novo path** (`audio/<story>/<version>.m4a`). Isso resolve cache de navegador também.
- Upload: `cacheControl: '31536000'` (imutável, porque o path é versionado).
- Uploads > 6 MB: usar **TUS resumable** (`tus-js-client`, endpoint `https://<project>.storage.supabase.co/storage/v1/upload/resumable`). Um conto de 30 min em AAC 64k tem ~15 MB. Upload direto do navegador da autora com token dela, não passando pelo Next (Route Handlers têm limite de body).
- Range requests: o Storage serve via CDN com suporte a `Range` (necessário para seek). Validar no projeto novo com `curl -I -H "Range: bytes=0-1" <url>` esperando `206`.
- CSP: `media-src 'self' blob: https://<proj>.supabase.co`.
- Alternativa se a autora quiser áudio público (teaser em rede social): bucket `audio-public` separado só com trechos de 30–60s.

### a.8 Acessibilidade do player

- Botões reais (`<button>`), rótulo dinâmico: `aria-label="Ouvir Amara"` / `"Pausar"`; `aria-pressed` não, pois o rótulo muda.
- Progresso: `<input type="range">` estilizado ou `role="slider"` com `aria-valuemin/max/now` e `aria-valuetext="3 minutos e 12 segundos de 18 minutos"`. Setas = ±5s, PageUp/Down = ±30s.
- Área de toque ≥ 44x44px. Foco visível (contorno `acao`).
- Velocidade anunciada (`aria-live="polite"` só para mudança de velocidade, não para o tempo).
- `prefers-reduced-motion`: desliga auto-scroll do texto sincronizado (mantém só o marcador).
- Transcrição = o próprio texto da história; dizer isso no player ("o texto está logo abaixo").
- Teclado global opcional: espaço = play/pause apenas quando o foco está no player (não sequestrar espaço da rolagem).

### a.9 Ambientação sonora opcional

- **Desligada por padrão**, sem autoplay, persistida por usuária (`localStorage` + `profiles.prefs`).
- Um único controle: "Ambiente" (ícone + liga/desliga) na barra do leitor. Volume relativo fixo (~0,25) e automaticamente **duck** para 0,08 quando a narração toca.
- Implementar com um segundo `<audio loop>` (não Web Audio, por causa do iOS). Fade in/out de 800 ms via `requestAnimationFrame` alterando `volume` (no iOS, `volume` é somente leitura: lá o ambiente só liga/desliga, sem duck; documentar no código).
- Uma faixa por "lugar" do mundo (ex.: Akwu, Bomi Veh), associada pela frontmatter da história (`ambient: akwu`). Reaproveitável entre histórias = poucos arquivos.
- Não registrar o ambiente na Media Session (o lock screen deve mostrar a narração).

---

## (b) Analytics de leitura privacy-first com Supabase

### b.1 Princípios

1. **Primeira parte, sem terceiros**: nenhum script de GA/Meta. Eventos vão para `/api/e` (Route Handler no mesmo domínio) e dali para Postgres. Sem cookies novos: a sessão de login já existe; o identificador de sessão de leitura fica em `sessionStorage`.
2. **Minimização (LGPD art. 6º III)**: não guardar IP nem user agent completos. Guardar só: país (do header da Vercel `x-vercel-ip-country`), tipo de dispositivo (mobile/tablet/desktop) e família do navegador.
3. **Base legal**: o site é fechado por login, então a leitora tem conta. Usar **legítimo interesse** para métricas agregadas de leitura (o Guia de Cookies da ANPD aponta legítimo interesse como base possível para medição de audiência, com transparência e direito de oposição), registrado num LIA curto. Na tela `/entrar` e na política: aviso claro + opção "não medir minha leitura" (flag `profiles.analytics_opt_out`). Visitantes não logados (só `/entrar` e páginas públicas futuras) contam apenas por hash diário (modelo Plausible: `sha256(salt_do_dia + host + ip + ua)`, salt rotacionado e apagado a cada 24h; não liga dias).
4. **Retenção**: eventos brutos 13 meses, depois agregados diários e exclusão. Direito de exclusão: `delete from events where user_id = $1` em cascata ao apagar a conta.
5. **Uma métrica por pergunta da autora**. O painel não mostra tudo: mostra respostas.

### b.2 Modelo de eventos

Taxonomia mínima (snake_case, verbo no passado):

| Evento | Quando | Props principais |
|---|---|---|
| `page_viewed` | Toda navegação (inclui soft navigation do App Router via `usePathname`) | `path`, `referrer_host`, `utm_source/medium/campaign` |
| `reading_started` | Leitora rolou ≥ 1 tela **ou** ficou 10s ativa no texto | `doc_id` |
| `reading_progressed` | Marcos de 25/50/75% do texto (por parágrafo visível, não por scroll bruto) | `doc_id`, `pct`, `last_paragraph` |
| `reading_completed` | Último parágrafo visível + ≥ 40% do tempo estimado de leitura ativo | `doc_id`, `active_s` |
| `audio_played` / `audio_progressed` / `audio_completed` | Play; marcos 25/50/75%; ≥ 95% | `audio_id`, `pct`, `rate` |
| `heartbeat` | A cada 15s **ativos** (aba visível + interação nos últimos 30s) | `doc_id`, `active_s_delta` |
| `share_clicked`, `next_clicked`, `ambient_toggled` | Ações | `target` |

Regras de coleta:
- Profundidade = **parágrafo mais distante visto** (IntersectionObserver nos `p-N`), não `scrollY`. Funciona igual em qualquer tela.
- Tempo ativo = soma de intervalos com aba visível e última interação (scroll, toque, tecla, áudio tocando) < 30s. Áudio tocando conta como ativo mesmo sem toque.
- Envio em lote: fila em memória, flush a cada 15s e em `visibilitychange → hidden` com `navigator.sendBeacon('/api/e', blob)` (fallback `fetch(..., {keepalive:true})`). Não usar `unload`/`beforeunload` (quebra bfcache, não dispara no mobile). Benchmarks mostram ~90% de entrega nesse padrão: aceitar a perda e **dedupe no servidor** por `event_id` (UUID gerado no cliente).
- `reading_progress` (estado atual) é separado de `events` (histórico): o primeiro é upsert, alimenta "continuar de onde parou"; o segundo é append-only, alimenta o painel.

### b.3 Esquema SQL sugerido

```sql
-- ============================================================
-- Arquivo de Korú · eventos de leitura e áudio
-- Rodar no projeto Supabase novo (SQL Editor ou migração).
-- ============================================================

create extension if not exists pgcrypto;

-- ---------- Perfis (papel e preferências) ----------
create table if not exists public.profiles (
  id                  uuid primary key references auth.users(id) on delete cascade,
  display_name        text,
  role                text not null default 'reader' check (role in ('reader','admin')),
  analytics_opt_out   boolean not null default false,
  prefs               jsonb not null default '{}'::jsonb,   -- velocidade, ambiente, tamanho de fonte
  created_at          timestamptz not null default now()
);

-- ---------- Catálogo de documentos legíveis ----------
-- Uma linha por conto/capítulo/parte da bíblia publicada.
create table if not exists public.documents_catalog (
  id              text primary key,                 -- 'conto:amara', 'livro:03', 'biblia:parte-02'
  kind            text not null check (kind in ('conto','livro','biblia','personagem','outro')),
  slug            text not null,
  title           text not null,
  word_count      int  not null default 0,
  paragraph_count int  not null default 0,
  status          text not null default 'draft' check (status in ('draft','scheduled','published','archived')),
  publish_at      timestamptz,                      -- agendamento
  published_at    timestamptz,
  updated_at      timestamptz not null default now(),
  unique (kind, slug)
);

-- ---------- Áudio ----------
create table if not exists public.audio_tracks (
  id               uuid primary key default gen_random_uuid(),
  document_id      text not null references public.documents_catalog(id) on delete cascade,
  kind             text not null default 'narration' check (kind in ('narration','ambient','teaser')),
  version          int  not null default 1,
  storage_path     text not null,                   -- 'audio/conto-amara/v3.m4a' (imutável)
  mime_type        text not null default 'audio/mp4',
  duration_s       numeric(8,2),
  bytes            bigint,
  loudness_lufs    numeric(5,2),
  narrator         text,
  sync_map         jsonb,                           -- {v,unit,offset_ms,marks:[{id,t}]}
  artwork_path     text,
  status           text not null default 'processing'
                   check (status in ('uploading','processing','ready','published','failed','archived')),
  created_by       uuid references auth.users(id),
  created_at       timestamptz not null default now(),
  published_at     timestamptz
);
-- Só uma narração publicada por documento
create unique index if not exists audio_one_published_narration
  on public.audio_tracks(document_id) where kind = 'narration' and status = 'published';

create table if not exists public.ambient_tracks (
  id            text primary key,                   -- 'akwu', 'bomi-veh'
  title         text not null,
  storage_path  text not null,
  duration_s    numeric(8,2)
);

-- ---------- Estado de leitura (upsert, "continuar de onde parou") ----------
create table if not exists public.reading_progress (
  user_id            uuid not null references auth.users(id) on delete cascade,
  document_id        text not null references public.documents_catalog(id) on delete cascade,
  max_paragraph      int  not null default 0,
  pct                smallint not null default 0 check (pct between 0 and 100),
  active_seconds     int  not null default 0,
  audio_track_id     uuid references public.audio_tracks(id) on delete set null,
  audio_position_s   numeric(8,2),
  completed_at       timestamptz,
  first_seen_at      timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  primary key (user_id, document_id)
);

-- ---------- Sessões ----------
create table if not exists public.sessions (
  id              uuid primary key,                 -- gerado no cliente (sessionStorage)
  user_id         uuid references auth.users(id) on delete cascade,
  visitor_hash    text,                             -- só para não logados; salt diário
  started_at      timestamptz not null default now(),
  last_seen_at    timestamptz not null default now(),
  entry_path      text,
  referrer_host   text,
  utm_source      text, utm_medium text, utm_campaign text,
  country         char(2),
  device          text check (device in ('mobile','tablet','desktop')),
  browser         text,
  is_pwa          boolean default false
);
create index if not exists sessions_user_idx    on public.sessions(user_id, started_at desc);
create index if not exists sessions_started_idx on public.sessions(started_at desc);

-- ---------- Eventos (append-only, particionado por mês) ----------
create table if not exists public.events (
  event_id      uuid not null,                      -- gerado no cliente: dedupe
  occurred_at   timestamptz not null,
  received_at   timestamptz not null default now(),
  session_id    uuid not null,
  user_id       uuid,
  name          text not null check (name in (
                  'page_viewed','reading_started','reading_progressed','reading_completed',
                  'audio_played','audio_progressed','audio_completed',
                  'heartbeat','share_clicked','next_clicked','ambient_toggled')),
  path          text,
  document_id   text,
  audio_id      uuid,
  pct           smallint,
  active_s      int,
  props         jsonb not null default '{}'::jsonb,
  primary key (event_id, occurred_at)
) partition by range (occurred_at);

-- Partições (criar a próxima todo mês; pg_cron abaixo faz isso)
create table if not exists public.events_2026_11 partition of public.events
  for values from ('2026-11-01') to ('2026-12-01');
create table if not exists public.events_2026_12 partition of public.events
  for values from ('2026-12-01') to ('2027-01-01');

create index if not exists events_doc_name_time on public.events (document_id, name, occurred_at desc);
create index if not exists events_user_time     on public.events (user_id, occurred_at desc);
create index if not exists events_session       on public.events (session_id);

-- ---------- Ingestão: uma RPC, chamada só pelo Route Handler (service role) ----------
create or replace function public.ingest_events(p_session jsonb, p_events jsonb)
returns int
language plpgsql
security definer
set search_path = public
as $$
declare n int;
begin
  insert into sessions (id, user_id, visitor_hash, entry_path, referrer_host,
                        utm_source, utm_medium, utm_campaign, country, device, browser, is_pwa)
  values ((p_session->>'id')::uuid, nullif(p_session->>'user_id','')::uuid, p_session->>'visitor_hash',
          p_session->>'entry_path', p_session->>'referrer_host',
          p_session->>'utm_source', p_session->>'utm_medium', p_session->>'utm_campaign',
          p_session->>'country', p_session->>'device', p_session->>'browser',
          coalesce((p_session->>'is_pwa')::boolean, false))
  on conflict (id) do update set last_seen_at = now();

  insert into events (event_id, occurred_at, session_id, user_id, name, path,
                      document_id, audio_id, pct, active_s, props)
  select (e->>'event_id')::uuid,
         least((e->>'occurred_at')::timestamptz, now()),          -- relógio do cliente não vai pro futuro
         (p_session->>'id')::uuid,
         nullif(p_session->>'user_id','')::uuid,
         e->>'name', e->>'path', e->>'document_id',
         nullif(e->>'audio_id','')::uuid,
         nullif(e->>'pct','')::smallint, nullif(e->>'active_s','')::int,
         coalesce(e->'props','{}'::jsonb)
  from jsonb_array_elements(p_events) e
  on conflict do nothing;                                          -- dedupe por event_id
  get diagnostics n = row_count;
  return n;
end $$;
revoke all on function public.ingest_events(jsonb, jsonb) from public, anon, authenticated;

-- ---------- RLS ----------
alter table public.profiles          enable row level security;
alter table public.documents_catalog enable row level security;
alter table public.audio_tracks      enable row level security;
alter table public.ambient_tracks    enable row level security;
alter table public.reading_progress  enable row level security;
alter table public.sessions          enable row level security;
alter table public.events            enable row level security;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = (select auth.uid()) and role = 'admin')
$$;

create policy "perfil: dono lê"     on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "perfil: dono edita"  on public.profiles for update to authenticated using (id = (select auth.uid()))
  with check (id = (select auth.uid()) and role = (select role from profiles where id = (select auth.uid())));

create policy "catálogo: publicado" on public.documents_catalog for select to authenticated
  using (status = 'published' or (select public.is_admin()));
create policy "áudio: publicado"    on public.audio_tracks for select to authenticated
  using (status = 'published' or (select public.is_admin()));
create policy "ambiente: leitura"   on public.ambient_tracks for select to authenticated using (true);

create policy "progresso: dono" on public.reading_progress for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "sessões: admin lê" on public.sessions for select to authenticated using ((select public.is_admin()));
create policy "eventos: admin lê" on public.events   for select to authenticated using ((select public.is_admin()));
-- Escrita de sessions/events: só via ingest_events (service role). Sem policy de insert.

-- ---------- Storage: bucket privado de áudio ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('audio', 'audio', false, 524288000, array['audio/mp4','audio/aac','audio/mpeg','audio/webm','audio/ogg','audio/wav','application/json'])
on conflict (id) do nothing;

create policy "áudio: leitoras baixam" on storage.objects for select to authenticated
  using (bucket_id = 'audio');
create policy "áudio: admin sobe"      on storage.objects for insert to authenticated
  with check (bucket_id = 'audio' and (select public.is_admin()));
create policy "áudio: admin atualiza"  on storage.objects for update to authenticated
  using (bucket_id = 'audio' and (select public.is_admin()));
```

### b.4 Agregados para o painel (views materializadas, refresh a cada hora)

```sql
-- Funil por documento: abriu → começou → 50% → terminou, últimos 30 dias
create materialized view if not exists public.mv_doc_funnel as
select d.id as document_id, d.title, d.kind,
  count(distinct e.session_id) filter (where e.name = 'page_viewed')                       as opened,
  count(distinct coalesce(e.user_id::text, e.session_id::text)) filter (where e.name = 'reading_started')   as started,
  count(distinct coalesce(e.user_id::text, e.session_id::text)) filter (where e.name = 'reading_progressed' and e.pct >= 50) as half,
  count(distinct coalesce(e.user_id::text, e.session_id::text)) filter (where e.name = 'reading_completed') as completed,
  count(distinct coalesce(e.user_id::text, e.session_id::text)) filter (where e.name = 'audio_played')      as listened,
  percentile_cont(0.5) within group (order by e.active_s) filter (where e.name = 'reading_completed')       as median_active_s
from public.documents_catalog d
left join public.events e on e.document_id = d.id and e.occurred_at > now() - interval '30 days'
group by d.id, d.title, d.kind;
create unique index on public.mv_doc_funnel(document_id);

-- Onde abandona: distribuição do último parágrafo de quem NÃO terminou
create materialized view if not exists public.mv_drop_off as
select document_id, (max_paragraph / 5) * 5 as paragraph_bucket, count(*) as readers
from public.reading_progress
where completed_at is null and updated_at < now() - interval '2 days'
group by 1, 2;

-- Diário: quem entra / quem lê / quem volta
create materialized view if not exists public.mv_daily as
select date_trunc('day', s.started_at)::date as day,
  count(distinct s.user_id)                                                     as visitors,
  count(distinct e.user_id) filter (where e.name = 'reading_started')           as readers,
  count(distinct s.user_id) filter (where exists (
    select 1 from public.sessions s2 where s2.user_id = s.user_id and s2.started_at < date_trunc('day', s.started_at)))
                                                                                as returning,
  sum(e.active_s) filter (where e.name = 'heartbeat') / 60                      as active_minutes
from public.sessions s
left join public.events e on e.session_id = s.id
group by 1;

-- pg_cron: refresh horário, partição do mês seguinte, retenção 13 meses
create extension if not exists pg_cron;
select cron.schedule('refresh-mvs', '7 * * * *', $$
  refresh materialized view concurrently public.mv_doc_funnel;
  refresh materialized view public.mv_drop_off;
  refresh materialized view public.mv_daily; $$);
-- (criar job mensal que executa "create table events_YYYY_MM partition of ..." e "drop table" da partição com > 13 meses)
```

Acesso do painel às views: só por Server Component com cliente de service role (`lib/supabase/admin.ts`) depois de verificar `is_admin`; não expor as views ao `anon`/`authenticated`.

### b.5 Dashboard da autora (o que mostrar, em ordem)

Uma tela, rolagem vertical, mobile-first, linguagem da autora (não de marketing):

1. **Hoje / 7 dias / 30 dias** (abas pequenas): `Entraram 42 · Leram 18 · Voltaram 9 · 3h12 de leitura`.
2. **Histórias** (lista ordenada por leitoras): barra-funil horizontal por história `abriram → começaram → metade → terminaram`, com % de conclusão e "ouviram". Tocar abre o detalhe.
3. **Detalhe da história**: o próprio texto, em miniatura, com um **mapa de calor na margem** indicando onde as leitoras param (mv_drop_off). É a pergunta "onde abandona" respondida no lugar onde a autora pensa: no texto.
4. **De onde vieram**: top 5 `referrer_host`/`utm_source` (Instagram, link direto, etc.). Liga aos templates de redes sociais (cada post sai com UTM próprio).
5. **Leitoras** (lista simples, só para quem não optou por sair): nome, última visita, histórias terminadas. Útil num site fechado e pequeno; deixar claro na política.

Não mostrar: taxa de rejeição, páginas por sessão, mapas, gráficos de pizza.

---

## (c) Painel de manutenção para autora não-técnica

Diagnóstico: o admin atual tem 14 seções (`banners, card-images, characters, configuracoes, conteudo, conversas, documents, editor, escrever, gallery, homepage, leads, publicacao, tasks`). Para a autora, isso é ruído. Proposta pela lei da parcimônia:

### c.1 Três portas

| Porta | Pergunta da autora | Contém |
|---|---|---|
| **Escrever** | "Quero publicar/editar uma história" | Lista de documentos com status; editor Tiptap; áudio; agendamento |
| **Leitoras** | "Quem está lendo?" | O dashboard de §b.5 |
| **Arquivo** | "Quero mexer em imagens, personagens, home" | Agrupa banners, card-images, galeria, personagens, homepage, configurações (tudo que é raro) |

Conversas/leads/tasks ficam dentro de "Arquivo" ou somem se não usadas. A home do admin é **Escrever**, com um único botão primário.

### c.2 Fluxo de publicar (meta: 3 toques)

1. Abrir documento (lista mostra rascunhos primeiro).
2. Editar (autosave a cada 2s em `site_content`/`documents` com versão; indicador "salvo" em IBM Plex Mono, sem botão "salvar").
3. Botão único **"Publicar"** com menu secundário: `Agora` · `Agendar…` (seletor de data/hora em fuso America/Sao_Paulo) · `Ver como leitora` (preview com o mesmo layout do leitor, via Draft Mode do Next).

Agendamento: `documents_catalog.status='scheduled', publish_at=...`; job pg_cron a cada 5 min muda para `published` e chama um webhook `POST /api/revalidate` (com segredo) que executa `revalidateTag('doc:<id>')`. Em Next 16, `updateTag` é para Server Actions (read-your-own-writes); para o job externo usar `revalidateTag(tag, 'max')` num Route Handler.

### c.3 Subir áudio (meta: arrastar e pronto)

1. Na página do documento, área "Áudio": arrastar arquivo (aceita WAV/MP3/M4A do celular, incluindo memo de voz).
2. Upload TUS direto ao Storage com barra de progresso e retomada automática se cair a conexão (`audio/<doc>/<uuid>-original.<ext>`).
3. Edge Function / job transcodifica para M4A 64k mono, normaliza loudness, mede duração, gera artwork a partir da imagem do personagem, gera mapa por parágrafo (opcional, WhisperX em fila) e marca `status='ready'`.
4. Autora ouve o resultado no próprio player e toca **"Publicar áudio"**. Nova versão substitui a anterior (índice parcial garante uma publicada).

Estados visíveis em uma linha só: `Enviando 62% → Preparando → Pronto para ouvir → Publicado`.

Se ffmpeg em Edge Function for pesado demais (limites de CPU/tempo), alternativa pragmática: instruir a autora a exportar M4A no app de gravação e o servidor só validar (`mime`, duração, bitrate) e rejeitar com mensagem humana.

### c.4 Outras regras do painel

- Mobile-first também no admin: a autora pode publicar do celular.
- Zero jargão: "Rascunho / Agendado / No ar", não "draft/published".
- Desfazer em vez de confirmar: "Publicado. Desfazer" (toast Sonner 8s) em vez de modal "Tem certeza?".
- Toda ação destrutiva = arquivar (status), nunca delete físico pela UI.
- Preview de redes sociais na mesma tela do documento: botão "Gerar post" usa os templates (OG image via `next/og` `ImageResponse` com Barlow Condensed/Newsreader embutidas; formatos 1080x1350 feed, 1080x1920 story) e anexa UTM `?utm_source=instagram&utm_campaign=<slug>`.

---

## (d) Next.js 16 + Supabase SSR

### d.1 Auth

- `proxy.ts` (nome do middleware no Next 16, roda em Node por padrão). Funções: refrescar sessão, escrever cookies no request e na response, redirecionar não logados.
- **Trocar `getUser()` por `getClaims()`** no proxy e em Server Components: `getClaims()` valida a assinatura do JWT localmente com as chaves publicadas do projeto (JWKS, chaves assimétricas, padrão em projetos novos), sem ida ao servidor Auth. `getSession()` nunca para decisão de autorização no servidor.
- Criar o client por request (nunca global).
- Proxy não protege Server Actions nem Route Handlers sozinho: cada Action/Handler de admin chama `requireAdmin()` (lê claims + `profiles.role`).
- Substituir o cookie estático `koru-admin`/`ADMIN_TOKEN` por papel no banco (`profiles.role='admin'`) ou custom claim via Auth Hook. Se mantiver, comparar com `crypto.timingSafeEqual`.
- Matcher: acrescentar `m4a|aac|opus|vtt|json|webmanifest|txt` e `sw.js` às exclusões; incluir `api/e` (ingestão) nas exclusões para não refrescar sessão em cada beacon (a rota lê o cookie e valida claims por conta própria).
- Cuidado com cache: páginas que leem cookies de auth são dinâmicas. Não cachear em CDN respostas com `Set-Cookie` (risco de servir sessão de uma leitora para outra).

### d.2 RLS (projeto novo)

- RLS ligado em todas as tabelas desde o primeiro dia (o script atual já faz isso).
- `(select auth.uid())` em vez de `auth.uid()` nas policies (cache por statement; benchmarks oficiais mostram ganhos de ordens de grandeza).
- Indexar colunas usadas em policies (`user_id`, `status`).
- `to authenticated` em todas as policies (evita avaliação para `anon`).
- Funções `security definer` com `set search_path = public` e, se sensíveis, em schema `private` não exposto pela API.
- Filtro explícito no client além da RLS (`.eq('user_id', uid)`) ajuda o planner.
- Rodar o Security Advisor e o Performance Advisor do Supabase após cada migração.
- Projeto novo: guardar todo DDL em `supabase/migrations/` (Supabase CLI) para que um apagamento não se repita sem rastro. Manter o keep-alive (GitHub Action) já existente.

### d.3 Performance (LCP < 2,5 s no mobile, INP < 200 ms, CLS < 0,1)

| Ação | Por quê |
|---|---|
| **Cache Components** (`cacheComponents: true`) + `'use cache'` com `cacheTag('doc:<id>')` e `cacheLife('days')` na leitura do conteúdo (MD/Supabase) | O texto da história é estático entre publicações; renderiza do cache, só a "casca" de auth é dinâmica (shell estático + streaming). Invalidação por `revalidateTag` ao publicar |
| Separar dados por usuária (progresso, player) em componentes cliente/Suspense que não bloqueiam o texto | LCP é o primeiro parágrafo/título: deve vir no HTML inicial |
| Fontes via `next/font/google` (Barlow Condensed 700, Newsreader 400, IBM Plex Mono 400) com `display: 'swap'`, `adjustFontFallback`, subsets `latin` | Evita CLS de fonte e requisições a Google Fonts em runtime. Só os pesos usados. Sem estilos itálicos carregados (reforça a regra "nunca itálico" e economiza bytes) |
| Imagem de capa/hero: `next/image` com `priority`/`fetchPriority="high"`, `sizes` correto, AVIF | Se a capa for o elemento LCP |
| `<audio preload="none">` até a ficha entrar na viewport; `preload="metadata"` depois | Não competir com o LCP |
| Player, ambiente, analytics: `dynamic(() => import(...), { ssr: false })` e cliente de analytics < 2 KB | Mantém o JS inicial do leitor pequeno |
| `framer-motion` só onde necessário; preferir CSS transitions / `LazyMotion` com `domAnimation` | Reduz bundle e INP |
| Remover Tiptap/`@uiw/react-md-editor` de qualquer import alcançável a partir de `(viewer)` | São pesados; só no admin |
| Medir com `useReportWebVitals` enviando para `/api/e` (`name='web_vital'`) | Dados reais de campo no mesmo painel, sem ferramenta externa |
| CSP: remover `'unsafe-eval'` em produção; adicionar `media-src`, `worker-src 'self'` (para o service worker) | Segurança e PWA |

### d.4 PWA e leitura offline

- **Manifesto nativo** do Next (`app/manifest.ts`): nome "Arquivo de Korú", `display: standalone`, `theme_color` = variável `base`, ícones 192/512 + maskable.
- **Service worker com Serwist** (`@serwist/next`). Atenção: Serwist depende do Webpack; com Turbopack padrão no Next 16, usar `next build --webpack` ou gerar o SW num passo separado (`@serwist/cli`/esbuild). Alternativa sem dependência: SW escrito à mão (~80 linhas) em `public/sw.js`, já que a necessidade é pequena.
- Estratégias:
  - Shell e assets `_next/static`: precache.
  - Páginas de leitura (`/contos/*`, `/livro/*`, `/biblia/*`): `NetworkFirst` com timeout de 3s e fallback ao cache; cada página lida fica disponível offline.
  - Ação explícita **"Guardar para ler sem internet"** na página da história: cacheia HTML + imagens + (opcionalmente) o áudio M4A (exibir tamanho: "18 MB"). Áudio via SW precisa responder a `Range` a partir do cache (Serwist tem `RangeRequestsPlugin`); sem isso o seek offline quebra no Safari.
  - Página `/offline` com lista do que está guardado.
  - Eventos de analytics gerados offline vão para IndexedDB e são reenviados no próximo `online` (o `event_id` evita duplicata).
- Não cachear respostas de `/admin`, `/api/*` (exceto GET públicos), nem nada com cookies de sessão diferentes.
- iOS: PWA instalado tem as limitações de áudio da §a.3. Recomendar à leitora ouvir pelo Safari se notar falhas; não forçar instalação. Prompt de instalação só depois de 2ª história concluída (parcimônia).

---

## Plano de implementação sugerido (ordem)

1. **Fundação do projeto Supabase novo**: migrações versionadas, `profiles`, `documents_catalog`, RLS; proxy com `getClaims()`; CSP com `media-src`; remotePatterns por env.
2. **Leitura rápida**: Cache Components no conteúdo, `next/font`, ids de parágrafo `p-N`, `reading_progress` (continuar de onde parou).
3. **Analytics mínimo**: `/api/e` + `ingest_events` + eventos `page_viewed`, `reading_started/progressed/completed`, `heartbeat`; `mv_doc_funnel`; tela "Leitoras" v1.
4. **Áudio v1**: bucket, upload TUS no admin, M4A, player persistente + Media Session + velocidade + retomar.
5. **Painel em três portas** + agendamento + preview.
6. **Áudio v2**: sync por parágrafo, ambientação opcional, templates de redes com UTM.
7. **PWA**: manifesto, SW, "guardar para ler sem internet".

---

## Fontes

- MDN, Media Session API: https://developer.mozilla.org/en-US/docs/Web/API/Media_Session_API
- THEOplayer, How to use Media Session API: https://docs.optiview.dolby.com/theoplayer/faq/how-to-use-media-session-api
- dbushell, iOS Web Apps and Media Session API (2023): https://dbushell.com/2023/03/20/ios-pwa-media-session-api/
- Apple Developer Forums, iOS Audio Lockscreen Problem in PWA: https://developer.apple.com/forums/thread/762582
- WebKit Bugzilla 261858 / 291892 / 198277 (áudio em PWA iOS): https://bugs.webkit.org/show_bug.cgi?id=261858 · https://bugs.webkit.org/show_bug.cgi?id=291892 · https://bugs.webkit.org/show_bug.cgi?id=198277
- WebKit Bug 245428 (WebM Opus no Safari): https://bugs.webkit.org/show_bug.cgi?id=245428
- Opus support table: https://docs.w3cub.com/browser_support_tables/opus
- Supabase Smart CDN: https://supabase.com/docs/guides/storage/cdn/smart-cdn
- Supabase Resumable Uploads (TUS): https://supabase.com/docs/guides/storage/uploads/resumable-uploads
- Supabase Standard Uploads: https://supabase.com/docs/guides/storage/uploads/standard-uploads
- ElevenLabs, Streaming and caching with Supabase: https://elevenlabs.io/docs/eleven-api/guides/how-to/text-to-speech/streaming-and-caching-with-supabase
- Calliope (arXiv 2602.10735, sync de narração): https://arxiv.org/pdf/2602.10735
- aeneas: https://pypi.org/project/aeneas · WhisperX: https://www.forasoft.com/learn/ai-for-video-engineering/glossary/terms-ai/whisperx
- MDN, sendBeacon: https://developer.mozilla.org/docs/Web/API/Navigator/sendBeacon · visibilitychange: https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilitychange_event
- Speedkit, Unload beacon reliability: https://www.speedkit.com/blog/unload-beacon-reliability-benchmarking-strategies-for-minimal-data-loss
- Plausible, privacidade e salt diário: https://mintlify.com/plausible/analytics/features/privacy · https://kpplaybook.com/resources/how-cookieless-tracking-works/
- Open Analytics (sobre Supabase): https://www.producthunt.com/products/open-analytics
- ANPD, Guia orientativo de cookies (resumos): https://www.mattosfilho.com.br/unico/anpd-guia-cookies-protecao-dados/ · https://lefosse.com/noticias/anpd-publica-guia-orientativo-sobre-o-uso-de-cookies/ · https://confidata.com.br/blog/cookies-rastreamento-consentimento-anpd
- Supabase, Creating a client for SSR (Next.js, proxy.ts, getClaims): https://supabase.com/docs/guides/auth/server-side/creating-a-client?framework=nextjs
- getClaims vs getSession: https://www.iloveblogs.blog/post/fix-supabase-getclaims-vs-getsession-server-auth
- Next.js proxy.ts auth migration: https://medium.com/@securestartkit/next-js-proxy-ts-auth-migration-guide-ff7489ec8735
- Supabase, RLS Performance and Best Practices: https://supabase.com/docs/guides/troubleshooting/rls-performance-and-best-practices-Z5Jjwv
- Next.js, Caching and revalidating (revalidateTag/updateTag): https://nextjs.org/docs/app/getting-started/revalidating
- LogRocket, Next.js 16 PWA offline com Serwist: https://blog.logrocket.com/nextjs-16-pwa-offline-support/

Notas de confiança: detalhes de suporte a `Range` no Supabase Storage e o comportamento atual de áudio em PWA no iOS 26 vêm de relatos/bugs, não de documentação oficial; validar no projeto novo e em aparelho real. Interpretação da LGPD é técnica, não parecer jurídico.
