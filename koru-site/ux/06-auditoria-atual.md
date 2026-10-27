# 06 · Auditoria do site atual (koru-viewer)

Data: 2026-10-27 · Branch: `stage` · Método: leitura estática do código (servidor não executado; Supabase fora do ar).
Escopo: `koru-site/koru-viewer` (Next.js 16 App Router, Tailwind 4, shadcn, next-mdx-remote, Supabase).
Referência de destino: identidade e experiência do switch-lit.com/library (ver `01`–`04`). A identidade "Arquivo" não foi considerada.

---

## 0. Números gerais

| Item | Valor |
|---|---|
| Rotas de página (leitor + home + login) | 12 (home, entrar, biblia/[parte], livro/[capitulo], contos/[personagem], personagens/[nome], galeria, conversar, perguntas-ao-mundo, perguntas-ao-mundo/[id], workflow, briefing) |
| Rotas de página do admin | 16 (dashboard, banners, card-images, characters, configuracoes, conteudo, conversas, documents, documents/[id], editor, escrever, gallery, homepage, leads, publicacao, tasks) + `/admin/login` |
| Rotas de API | 39 |
| LOC das páginas do admin | 8.274 (editor sozinho: 1.592 LOC, 40 botões, 43 `onClick`, 30 `useState`) |
| LOC de componentes do admin | 5.138 (chat-panel: 1.261) |
| LOC do leitor (páginas + `components/koru`) | 6.248 |
| `components/sections/*` (não usados) | 30 arquivos · 6.452 LOC · **0 imports** |
| `style={{…}}` inline (app + koru + admin) | 577 |
| Cores hex fixas em TSX | 124 · `oklch(` fixos em TSX: 206 |
| Textos de 8–11px (`text-[8–11px]`) | 139 · `text-xs`: 180 |
| Alvos `h/w/size-6/7/8` (24–32px) | 74 |
| `100vh` / `h-screen` | 28 (contra 9 `svh/dvh`) |
| `safe-area-inset` | 0 |
| Conteúdo | Bíblia 13 itens · Livro 12 caps + epílogo (3.052–5.721 palavras por cap.) · Contos 9 · Personagens 9 (lista fixa em `lib/characters.ts`) |

**Arquitetura de conteúdo (importante para a migração):** os textos NÃO estão no Supabase. São markdown em `content/` (lidos do disco ou, em produção, da GitHub API via `lib/github-writer.ts`). O Supabase guarda só: estado de publicação/títulos (`site_content`), personagens, conversas do chat, tarefas, posições de imagem e arquivos de mídia (Storage).

---

## 1. Leitor: inventário por tela

Shell comum (`app/(viewer)/layout.tsx`): sidebar shadcn de 240px (offcanvas abaixo de **1024px**, `hooks/use-mobile.ts`), header de 48px com gatilho da sidebar, breadcrumb, A−/A+ e botão "modo imersivo" (tecla `f`). Busca global por Ctrl+K. `ViewTransitions` intercepta **todo** clique em link interno. O widget de chat flutuante (`KoruChat`, botão de 48px em `bottom-6 right-6`, z-50) é montado no `app/layout.tsx` raiz e aparece em todas as páginas, menos `/admin`, `/conversar` e `/entrar`.

| Tela | Propósito | Componentes | Ruído visível (elementos interativos / números) | Problemas |
|---|---|---|---|---|
| `/` home (`app/page.tsx`, 623 LOC) | Vitrine e porta de entrada | HomeNav (4 âncoras + logo + ícone admin + ThemeToggle + menu), Hero 100svh (vídeo/imagem + 2 CTAs), ContinueReadingCard, 4 `FullSection` com `CardCarousel` (Bíblia 13, Personagens 9, Contos 9, Livro 13), footer 100svh | **~62 interativos**: 44 cards + 8 setas de carrossel + 2 CTAs + 8 da nav + card "continuar" + FAB do chat. O carrossel em loop **triplica o DOM** (132 cards, 88 clones `aria-hidden`) | Livro é a **última** seção (4ª rolagem cheia). "Continuar lendo" fica **abaixo** do hero de 100svh, ou seja, fora da primeira tela. Sem busca na home. Cores por capítulo/personagem fixas em hex (7 constantes `BRAND`, 3 mapas). Ícone "Admin" público na nav (opacity-30, 32px) |
| `/entrar` | Gate obrigatório (o `proxy.ts` redireciona tudo sem sessão) | Abas Entrar/Criar conta, e-mail + senha (+ nome), Google OAuth, link de recuperação | 5 botões, 3 campos | **Ninguém lê sem criar conta.** Cadastro aberto (`auth.admin.createUser` com `email_confirm: true`, sem verificação) |
| `/livro/[capitulo]` | Leitura de capítulo | `ScrollArea h-[calc(100vh-3rem)]`, HeroBanner (360px mobile / 440px desktop), MDX, DocNav, ReadingPosition, ReadingProgress (2px), BackToTop, KeyboardNav (← →) | Header: 5 controles. Corpo: "~N min" + 2 links de DocNav no fim | Rolagem aninhada no ScrollArea com `100vh` (bug de barra do iOS, impede o colapso da barra do navegador). O hero ocupa ~50% da primeira tela no mobile. DocNav em `text-xs` só no fim do texto. **Epílogo sem DocNav**. **BackToTop (bottom-6 right-6, z-40) fica embaixo do FAB do chat (bottom-6 right-6, z-50)**: inalcançável |
| `/contos/[personagem]` | Leitura de conto | Igual ao livro | Igual | Igual; `accentColor="var(--color-jala)"` (token teal antigo) |
| `/biblia/[parte]` | Referência do mundo | HeroBanner com banner por parte (24 slots), MDX, TOC (se ≥3 headings), DocNav | TOC + DocNav + header | Mesmo ScrollArea/100vh |
| `/personagens/[nome]` (346 LOC) | Ficha do personagem | CharacterGallery (frente/perfil/costas), descrição, grid de 5 campos, conexões, navegação | ~10 links | ScrollArea/100vh; rótulos sem acento no código ("Especie", "Conexoes") |
| `/galeria` (363 LOC, client) | Arte do mundo | Filtro por tags, grade, lightbox com zoom/pan e setas | 7 botões + 1 por tag + N imagens | `<img>` cru (sem next/image), estado de zoom manual |
| `/perguntas-ao-mundo` (+ `[id]`) | Feed público das conversas do chat | Lista paginada (30/pág.) de `koru_chat_conversations` | 3 links/linha + paginação + contagem de mensagens | Publica conversas anônimas por padrão (moderação só por `is_hidden`) |
| `/conversar` | Chat em tela cheia | Textarea + 4 perguntas rápidas | 2 botões + 4 chips | **Órfã**: nenhum link aponta para ela |
| `/workflow`, `/briefing` | Docs internos do projeto | MDX | n/a | **Órfãs** e expostas ao leitor; não são conteúdo de leitura |
| Sidebar (`nav-sidebar.tsx`) | Navegação global | Buscar, 4 seções expansíveis, Galeria, Perguntas, Sair | Fechada: 8. Tudo aberto: **52** (44 sublinks) | Sublinks com `py-1.5` + 13px ≈ **29px** de altura. Carrega `/api/docs` no cliente (pisca vazio) |
| Busca (`search-modal.tsx`) | Busca full-text | Dialog, input (mín. 2 caracteres, debounce), listbox | 1 campo + resultados | Só por Ctrl+K ou pela sidebar; inexistente na home |

### 1.1 Cliques para tarefas-chave (mobile, a partir da URL raiz)

| Tarefa | Caminho atual | Toques |
|---|---|---|
| Abrir site → ler cap. 1 (visitante novo) | `/` → redirect `/entrar` → aba "Criar conta" → 3 campos → "Criar conta" → home → CTA "O Livro" (se `hero.cta_secondary_*` tiver default) | **3 toques + 3 campos** (Google: 2 toques + OAuth + 1) |
| Abrir site → ler cap. 1 (logado) | home → CTA "O Livro" | 1 toque. Pelo carrossel: 4 rolagens de tela + 1 toque |
| Retomar leitura | home → rolar além do hero 100svh → card "Continuar lendo" | **1 rolagem + 1 toque**. Posição só no `localStorage` (não sincroniza entre aparelhos; some numa janela privada) |
| Ir ao próximo capítulo | rolar até o fim (3–5,7 mil palavras) → link `text-xs` da DocNav | 1 toque (alvo ≈ 20px). Sem swipe; no desktop, tecla →. Epílogo: inexistente |
| Achar um personagem | ☰ → "Personagens" → nome | **3 toques** (ou home: ~2 telas de rolagem + swipe horizontal + 1) |
| Buscar termo | (da home) abrir qualquer leitura → ☰ → Buscar → digitar → resultado | **4 toques + digitação**; numa página de leitura, 3 |

---

## 2. Admin: inventário por tela

Proteção dupla: sessão Supabase (qualquer leitor cadastrado) + cookie `koru-admin` = `ADMIN_TOKEN` (senha `ADMIN_PASSWORD` em `/admin/login`). O cookie **só é exigido em `/admin/*`, não em `/api/*`** (ver §6).

Sidebar do admin: **13 itens** (Criar: Escrever, Homepage, Conteúdo, Editor, Publicação, Personagens, Galeria de Arte, Banners da Homepage, Cards · Sistema: Dashboard, Leads, Conversas, Configurações) + 3 atalhos rápidos repetidos (Conteúdo, Personagens, Publicação). `tasks` e `documents` não estão na sidebar (`tasks` só via link do dashboard; `documents` órfã).

| Tela | Propósito | Ruído (botões / campos / números) | Observações |
|---|---|---|---|
| Dashboard `/admin` | Visão de produção | 4 KPIs (Palavras, Documentos, Tarefas, Galeria) + 5 painéis (status, distribuição de palavras, tarefas, documentos por status, Análise IA) | **Zero métricas de audiência.** Tudo é contagem de palavras, tarefas e arquivos |
| Escrever | n/a | n/a | Placeholder "Em construção" (8 LOC) ocupando o 1º item do menu |
| Homepage (800 LOC) | Editor visual da home | 6 componentes `homepage-editor/*` | Sobreposição com Conteúdo, Banners e Cards: **4 telas editam a mesma home** |
| Conteúdo (555 LOC) | Edita chaves de `site_content` | ~45 chaves (hero, seções, títulos) | Duplica os `DEFAULTS` de `lib/site-content.ts` |
| Editor (1.592 LOC) | Edita markdown (TipTap) + upload de mídia | 40 botões, 6 campos | Em produção grava via GitHub API. Upload de mídia **bloqueado em produção** (`blockInProduction`) e grava em `public/media` |
| Publicação (337 LOC) | Publicado / Agendar / Rascunho por doc | **44 docs × 3 botões = 132 botões** + 3 contadores + caminho em mono 10px | Doc sem chave = "published" por padrão (texto novo entra no ar sem revisão) |
| Personagens (793 LOC) | CRUD de personagem + imagem + posição | 15 botões, 9 campos | Inclui o ImagePositioner |
| Galeria de Arte (703 LOC) | Upload, tags, prompts | 12 botões, 7 campos | Metadados num arquivo `.prompts.json` dentro do bucket |
| Banners (386 LOC) | 36 slots (12 home + 24 docs, imagem/vídeo) | 36 slots | Vídeo do Supabase é **bloqueado pela CSP** (sem `media-src`) |
| Cards (473 LOC) | Imagens dos cards | n/a | Memória: hoje são placeholders chapados |
| Leads (267 LOC) | Lista de `auth.users` | e-mail, nome, cadastro, último login | É o único dado sobre "quem entra" |
| Conversas (305 LOC) | Moderação do chat público | toggle de ocultar | ok |
| Configurações (277 LOC) | Chave Anthropic no `.env.local` | 2 botões | Só funciona localmente |
| Tasks (747 LOC) | Kanban do projeto | 9 botões, 8 campos | Fora da sidebar |
| Documents (298 LOC) | Upload .docx/.md para a tabela `documents` | 2 botões, 3 campos | Legado: o leitor não lê dessa tabela |

### 2.1 Cliques no admin

| Tarefa | Caminho | Toques |
|---|---|---|
| Entrar no admin | login de leitor + `/admin/login` (senha) | 2 logins |
| Publicar texto existente | Publicação → rolar até a linha (de 44) → "Publicado" | 2 + rolagem |
| Escrever e publicar texto novo | Editor → escolher doc → editar → Salvar (commit no GitHub) → já fica público (default) | ~4; **sem etapa de revisão** |
| Subir áudio | Editor → doc → "áudio" → arquivo | 4 toques, mas **falha em produção (503)**; mesmo local, vira `<audio controls>` cru sem player |
| Trocar imagem | Banners → achar slot (de 36) → upload · ou Cards · ou Personagens → item → upload | 3 toques, espalhados em **4 telas** |
| Ver métricas de leitura | inexistente | n/a. Leads mostra só cadastro e último login |

---

## 3. Mobile

1. **Leitura em rolagem aninhada**: livro, contos, bíblia e personagens usam `ScrollArea h-[calc(100vh-3rem)]`. No iOS, `100vh` passa da área visível (o fim do texto fica sob a barra), a barra do navegador não recolhe e o "tocar no topo para subir" não funciona. ReadingPosition, ReadingProgress e BackToTop dependem desse viewport Radix (`[data-radix-scroll-area-viewport]`): trocar para o scroll do documento exige reescrever os 3.
2. **Conflito de FABs**: o chat (48px) fica sobre o BackToTop (40px) no mesmo canto.
3. **Alvos < 44px**: botão imersivo 28px, sair do imersivo 32px, A−/A+ 28px (com pseudo `-inset-1.5` ≈ 40px), menu e admin da HomeNav 32px, sublinks da sidebar ≈ 29px, DocNav ≈ 20px, botões do header do chat 32px. São 74 ocorrências de `h/w-6/7/8`. Exceção: as setas do carrossel têm 44px.
4. **Sem `safe-area-inset`** (0 ocorrências): os FABs fixos ficam sob o indicador de início do iPhone.
5. **Breakpoint da sidebar em 1024px**: tablet em retrato recebe o offcanvas, e o leitor sempre ganha um header de 48px com 5 controles.
6. **HeroBanner de 360px** em cada leitura: o 1º parágrafo cai abaixo da dobra.
7. **Home**: 6 blocos de 100svh (hero, 4 seções com banner e footer), ou seja, ~6 telas de rolagem até o livro e o rodapé.
8. Painel do chat: `w-[min(380px,calc(100vw-3rem))] h-[60vh]`; o teclado virtual cobre o input (sem `dvh`).
9. Tipografia miúda: 139 usos de 8–11px (rótulos uppercase com `tracking-[0.18em]`).

## 4. Acessibilidade

| Aspecto | Achado |
|---|---|
| Foco | 94 `focus-visible:` contra 43 `outline-none`. Pular para o conteúdo existe no leitor. O admin tem `#main-content`, mas não tem link de pular |
| Contraste | 67 classes `opacity-15…50` + 18 opacidades inline ≤0.6 aplicadas a texto e ícones (admin link `opacity-30`, caminhos mono 10px com `opacity 0.6` sobre muted, rótulos brancos a 55% sobre imagem). O token `--border-shadcn` já foi ajustado para 4,1:1 |
| Reduced-motion | Coberto: `.koru-card`, `.koru-nav-item`, hero, chat e conversar. **Sem cobertura**: `ViewTransitions` (todo clique), `animate-fade-up`, `scroll-smooth` do carrossel, `behavior: "smooth"` do BackToTop, `transition: width` da barra de progresso, vídeos `autoPlay loop` do hero e das seções (sem pausa) |
| ARIA | Busca: `dialog` + `listbox` ok. Carrossel: clones com `aria-hidden` + `tabIndex=-1` ok. `role="progressbar"` atualizado a cada scroll (ruído para leitor de tela). KeyboardNav sequestra ← → globalmente |
| Idioma | `lang="pt-BR"` ok. Rótulos sem acento ("Especie", "Conexoes") |
| Imagens | 11 `alt=""`; o hero usa `alt="Korú"`; a galeria usa `<img>` cru |

## 5. Tokens CSS

`app/globals.css` (332 linhas, identidade teal sobre creme: `--background 42 52% 94%`, `--primary` Iara `#0B6377`). Toda essa paleta será substituída pela identidade switch-lit (off-white + preto).

**Usados mas não definidos** (quebram em silêncio):

| Token | Usos | Onde |
|---|---|---|
| `--heading` | 43 | só em `components/sections/*` |
| `--mono` / `--sans` | 5 / 3 | `components/sections/*` |
| `--gold`, `--blue-cold`, `--accent` | 1 / 1 / 2 | `app/api/docs/route.ts` (cores de grupo) e `components/ui/progress.tsx` |

(`--gap`, `--sidebar-width*`, `--accordion-panel-height` e `--reading-scale` são definidos em runtime pelo shadcn, Radix ou JS e não são problema.)

**Definidos e nunca usados**: `--color-alva`, `--color-mare`, `--color-mara`, `--color-ibu`, `--color-barro`, `--color-brasa`, a escala inteira `--color-gray-0…100` (10 tokens; só `gray-50` tem 1 uso), `--shadow-soft` e `--admin-active` como `var()`.
**Cores fora do sistema**: 124 hex + 206 `oklch()` direto em TSX; a home tem uma paleta própria (`BRAND`, `BIBLIA_COLORS`, `CHAR_COLORS`, `LIVRO_COLORS`) paralela aos tokens.

## 6. Segurança e rotas de API (bloqueia o lançamento)

1. **`/api/banners` está fora do matcher do `proxy.ts`**: POST e DELETE **sem autenticação nenhuma** permitem a qualquer pessoa trocar ou apagar banners da home. `/api/debug/github-status` também é público (expõe o prefixo e o tamanho do `GITHUB_TOKEN`).
2. **Nenhuma rota de API de escrita checa admin**: só 4 das 39 conferem `ADMIN_TOKEN`. Com o cadastro aberto, qualquer leitor pode chamar `PUT /api/editor` (commit no GitHub), `PATCH /api/site-content`, `DELETE /api/characters`, `DELETE /api/gallery`, `POST /api/setup-buckets`, `/api/analyze-universe` e `/api/chat` (custo de Anthropic), `/api/tasks` e `/api/projects`.
3. **Senha do Postgres hardcoded** em `scripts/migrate.mjs` e `scripts/seed-characters.mjs` (projeto antigo, já apagado, mas está no histórico do git). O projeto novo deve usar só `DATABASE_URL`.
4. `/api/image-positions` chama a RPC `exec_sql` (SQL arbitrário). **Não criar essa função** no banco novo.
5. Chat público (`/api/koru-chat`, Gemini via `GOOGLE_API_KEY`) não tem rate limit.
6. **CSP sem `media-src`** (cai em `default-src 'self'`): vídeo e áudio servidos pelo Supabase Storage são bloqueados. Ao adicionar áudio: `media-src 'self' https://<novo>.supabase.co blob:`.
7. `next.config.mjs` → `images.remotePatterns` com o **host antigo fixo** (`aaegowtthdgvbidmggct.supabase.co`): `next/image` quebra no projeto novo.

## 7. Supabase: tudo o que o código referencia (para recriar do zero)

Clientes: 28 arquivos usam `createAdminClient()` (service role). **Nenhuma leitura usa a anon key**; a anon serve só para a sessão de auth no `proxy.ts` e nas rotas de login. Logo, RLS ligado sem policies (como deixa o `scripts/enable-rls.sql`) é compatível.

### 7.1 Tabelas em uso

| Tabela | Colunas usadas | Operações | Origem do schema |
|---|---|---|---|
| `site_content` | `key text PK`, `value text not null default ''`, `updated_at timestamptz default now()` | select, upsert(onConflict key) | `scripts/create-site-content.sql` (+ trigger `update_site_content_updated_at`) |
| `characters` | `id uuid PK default gen_random_uuid()`, `slug text unique not null`, `name text not null`, `role`, `gradient`, `accent_color`, `morphology`, `ability`, `status`, `origin`, `species`, `location`, `mark`, `quote`, `description`, `image_url` (todas text), **`order_index int`**, `created_at`, `updated_at` | select/insert/update/delete, order por `order_index` e `name` | `migrate.mjs` + `add-character-fields.sql` + `seed-characters.mjs` (é o único lugar que cria `order_index`) |
| `koru_chat_conversations` | `id uuid PK`, `session_id text not null`, `messages jsonb default '[]'`, `created_at`, `updated_at`, `user_agent text`, `message_count int GENERATED (jsonb_array_length(messages)) STORED`, `is_hidden bool default false`, `hidden_at timestamptz`, `hidden_reason text` · índices: session, created desc, updated desc, parcial `updated desc where is_hidden=false` | insert, update, select com range e count exact | `migrations/006` + `007` |
| `tasks` | `id`, `title`, `description`, `status` (todo/in_progress/done), `category` (conto/capitulo/biblia/site/outro), `priority` (low/normal/high), `order_index`, `created_at`, `updated_at` | CRUD | `migrate.mjs` (com seed) |
| `documents` | `id`, `slug unique`, `title`, `section` (biblia/livro/contos/briefing/workflow), `content`, `metadata jsonb`, timestamps | CRUD (só `/admin/documents`) | `migrate.mjs`. **Legado, candidato a não recriar** |
| `image_positions` | `key text PK`, `x int default 50`, `y int default 50`, `scale real default 1`, `updated_at` | select, upsert | `create-image-positions-table.sql` |

**Definidas em SQL e não usadas pelo código**: `images` (migrate.mjs, 0 referências) e `gallery_metadata` (o código usa o arquivo `gallery/.prompts.json` no Storage). Não recriar.

### 7.2 Namespaces de chaves em `site_content`
`hero.*` (tagline, cta_primary/secondary_text/href) · `section.{biblia,personagens,contos,livro}.{label,title,description}` · `footer.copyright` · `biblia.<slug>.title` · `livro.<NN|epilogo>.title` · `publish.<path>` (JSON `{state,at}`, mais o formato legado `.state`/`.at`) · `status.<path>` (rascunho/aprimorar/revisar/completo/arquivar) · `editor.doc_groups` · `editor.excluded_paths` · `projects`.
É um key-value usado como banco. Estado editorial, títulos e CMS da home deveriam virar colunas de uma tabela `works`/`chapters`.

### 7.3 RPCs, funções, triggers e realtime
- RPC: `exec_sql` (chamada e não existente; **não criar**).
- Funções: `update_updated_at()` (triggers em documents, characters e tasks) e `update_site_content_updated_at()`.
- Realtime: `migrate.mjs` adiciona documents, characters e tasks a `supabase_realtime`, mas o código **não usa** `.channel()`. Dispensável.

### 7.4 Storage (todos públicos)
| Bucket | Conteúdo | Observação |
|---|---|---|
| `banners` | `<slot>.<ext>` para 36 slots | **`/api/setup-buckets` não cria este bucket** (lista só os outros 3) |
| `card-images` | imagens dos cards da home | |
| `characters` | `<slug>-frente/perfil/costas.*` | URL pública montada estaticamente a partir de `NEXT_PUBLIC_SUPABASE_URL` |
| `gallery` | arte + `.prompts.json` (metadados) | |
Nenhuma policy de Storage no código (só service role).

### 7.5 Policies
`enable-rls.sql` liga o RLS em todas as tabelas e **apaga todas as policies**. Os SQLs antigos de `gallery_metadata` e `image_positions` criavam `FOR ALL USING (true)` (abertas para escrita); **não recriar**.

### 7.6 Auth
E-mail e senha (cadastro via `auth.admin.createUser`, `email_confirm: true`, `user_metadata.name`), Google OAuth (`signInWithOAuth` → `/auth/callback` → `exchangeCodeForSession`), `auth.admin.listUsers` (Leads). Configurar o provider Google e as redirect URLs no projeto novo.

### 7.7 Variáveis de ambiente
`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `DATABASE_URL`, `SUPABASE_DB_URL`, `ADMIN_TOKEN`, `ADMIN_PASSWORD`, `ANTHROPIC_API_KEY`, `GOOGLE_API_KEY`, `GITHUB_TOKEN`, `GITHUB_OWNER`, `GITHUB_REPO`, `GITHUB_BRANCH`, `GITHUB_CONTENT_PREFIX`. Legado e sem uso real: `SITE_PASSWORD`, `SITE_TOKEN` (rota `/api/auth/site-login`).

## 8. Analytics existente

`app/api/analytics/route.ts` (210 LOC) **não é analytics de audiência**: lê os markdown do disco e conta palavras, linhas de diálogo, parágrafos, frase média e um "tensionScore" por regex. Do Supabase, conta tarefas, arquivos de banners e galeria e os status em `site_content`. Não há pageview, sessão, evento, tempo de leitura, conclusão de capítulo, retenção nem origem do tráfego, nem libs como `@vercel/analytics`, Plausible, PostHog ou Umami no `package.json`. A única pista de "quem entra" é `last_sign_in_at` em Leads. **"Quem lê" não existe.**
Sinais já disponíveis no cliente e não enviados ao servidor: `koru-reading-pos` (posição por rota) e `koru-last-read` no `localStorage`, ambos gravados pelo `ReadingPosition`. São a base natural para eventos `chapter_open`, `progress_25/50/75/100` e `chapter_complete`.

## 9. Áudio existente

- Nenhum player e nenhum componente de áudio no leitor.
- O Editor insere `<audio src="/media/x.mp3" controls>` no markdown (o `sanitize-md.ts` deixa passar linhas que começam com `<audio`). O upload (`/api/editor/upload`) grava em `public/media` no disco e é **bloqueado em produção**.
- `public/media` contém 7 arquivos de teste versionados (`som-koru-*.mp3`, `clip-teste-*.mp4`, `test-*.png`…), que são lixo.
- A CSP bloquearia áudio servido pelo Supabase (§6.6).
- Falta tudo: modelo de dados (faixa por capítulo, duração, narrador), bucket `audio`, player persistente entre rotas, MediaSession, posição de escuta sincronizada com a de leitura.

## 10. Código morto e dívida

| Item | Tamanho |
|---|---|
| `components/sections/*` (30 seções de landing genérica: Pricing, Testimonial, LogoMarquee, CaseStudies…) | 6.452 LOC, 0 imports, 43 refs a `--heading` indefinido |
| `components/koru/section-banner.tsx`, `timeline.tsx` | não importados |
| `components/ui/`: alert, avatar, checkbox, dropdown-menu, popover, radio-group, select, slider, switch, tabs, toggle-group | 11 arquivos não importados |
| Dependências sem import: `framer-motion`, `tw-animate-css`, `shadcn` (CLI em dependencies) | |
| Rotas órfãs: `/conversar`, `/workflow`, `/briefing`, `/admin/documents`, `/admin/escrever` (placeholder), `/api/auth/site-login`, `/api/setup-buckets` | |
| Duplicações: 4 telas para a home (Homepage, Conteúdo, Banners, Cards); 3 implementações de `findViewport()` copiadas (ReadingPosition, ReadingProgress, BackToTop); `DEFAULTS` duplicado entre `lib/site-content.ts` e `admin/conteudo` | |
| Tabelas legadas: `documents`, `images`, `gallery_metadata` | |

---

## 11. Prioridades acionáveis (para o redesign switch-lit)

1. **Segurança antes de tudo**: tirar `api/banners` e `api/debug` da exceção do matcher; criar um `requireAdmin()` para todas as rotas de escrita e de IA; remover as senhas dos scripts; não criar `exec_sql`; ajustar `remotePatterns` e CSP (`media-src`, host novo).
2. **Banco novo enxuto**: recriar só `site_content` (ou, melhor, trocar por `works`/`chapters` tipados), `characters` (com `order_index`), `koru_chat_conversations` (006+007) e `image_positions`; `tasks` é opcional. Buckets `banners`, `card-images`, `characters`, `gallery` e o novo `audio`. Novas tabelas `reading_events` (user_id, path, event, progress, ts) e `reading_progress` (user_id, path, position, updated_at) para medir quem lê e retomar a leitura entre aparelhos.
3. **Leitura mobile-first**: tirar o ScrollArea e o `100vh` das páginas de leitura (scroll do documento + `svh`/`dvh`), hero de leitura de no máximo ~30vh ou nenhum, um único FAB (fundir chat e voltar-ao-topo, ou esconder o chat durante a leitura), "Próximo capítulo" como botão preto sólido de largura total no fim e também no epílogo, swipe opcional.
4. **Parcimônia na home**: hero com uma única CTA ("Ler" ou "Continuar o capítulo N", que vira "Continuar" quando houver progresso) dentro da primeira tela; Livro primeiro; trocar 4 carrosséis infinitos (132 nós) por uma biblioteca em grade de cards (padrão switch-lit); busca acessível na home.
5. **Gate de leitura**: avaliar deixar o capítulo 1 aberto sem login (hoje são 3 toques + 3 campos antes da primeira linha).
6. **Admin**: reduzir os 13 itens a ~5 (Escrever/Publicar, Mídia, Personagens, Leitores, Conversas); Publicação com 1 controle por linha em vez de 3; upload de mídia e áudio para o Storage funcionando em produção; dashboard com 3–4 números de audiência (leitores ativos, capítulos abertos ou concluídos, funil de abandono por capítulo) no lugar de palavras e tarefas.
7. **Limpeza**: apagar `components/sections`, 11 primitivos de UI sem uso, 2 componentes koru, `framer-motion`, `tw-animate-css`, rotas órfãs e `public/media` de teste; recomeçar os tokens do zero no padrão switch-lit (off-white, preto, gradientes granulados), eliminando 124 hex e 206 oklch inline.
8. **A11y**: alvos de 44px, cobertura de `prefers-reduced-motion` (ViewTransitions, vídeos autoplay, smooth scroll), fim de texto a 8–11px, `safe-area-inset` nos elementos fixos.
