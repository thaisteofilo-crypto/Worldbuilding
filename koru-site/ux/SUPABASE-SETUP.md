# Supabase do Korú · passo a passo

Para quem: a autora. Tempo: uns 15 minutos, quase tudo copiar e colar.
Resultado: o banco novo pronto (tabelas, regras de acesso, pastas de arquivos, rotinas agendadas e o catálogo dos 34 textos), com a sua conta como admin.

O comando que faz tudo é um só e pode ser repetido sem medo: ele só aplica o que falta.

```
node scripts/supabase-setup.mjs
```

---

## 1. Criar o projeto (no navegador)

1. Entre em supabase.com/dashboard e clique em **New project**.
2. Nome: `koru`. Região: **South America (São Paulo)**.
3. Crie uma senha forte para o banco e **guarde** (vai no passo 2).
4. Espere o projeto ficar pronto (1 a 2 minutos).

## 2. Copiar as chaves para o `.env.local`

Abra `koru-site/koru-viewer/.env.local` (se não existir, copie `.env.example` com esse nome). Apague as linhas antigas de Supabase e cole estas, preenchidas:

| Variável | Onde achar no painel |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Project Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Project Settings → API → `anon` `public` |
| `SUPABASE_SERVICE_ROLE_KEY` | Project Settings → API → `service_role` (segredo) |
| `SUPABASE_DB_URL` | Project Settings → Database → Connection string → **URI**. Troque `[YOUR-PASSWORD]` pela senha do passo 1 |
| `KORU_ADMIN_EMAIL` | o e-mail com que você vai entrar no site |
| `REVALIDATE_SECRET` | invente uma frase longa (32 caracteres ou mais), sem espaços |
| `SITE_URL` | o endereço do site publicado (ex.: o da Vercel), sem barra no fim |

Apague também, se ainda estiverem lá: `ADMIN_TOKEN`, `ADMIN_PASSWORD`, `SITE_PASSWORD`, `SITE_TOKEN`. O admin agora é a sua conta.

## 3. Rodar o comando

No terminal, dentro de `koru-site/koru-viewer`:

```
node scripts/supabase-setup.mjs
```

Ele mostra 5 etapas com ✓. Se aparecer **"A conta … ainda não existe"**, é normal na primeira vez: siga o passo 4 e rode o comando de novo.

Só para conferir, sem mudar nada: `node scripts/supabase-setup.mjs --verificar`.

## 4. Criar a sua conta e virar admin

1. Abra o site (`npm run dev` local, ou o site publicado) e entre em `/entrar` com o e-mail de `KORU_ADMIN_EMAIL`.
2. Confirme o e-mail que o Supabase mandar.
3. Rode `node scripts/supabase-setup.mjs` de novo: a linha **"… é admin"** aparece com ✓.

Um login só: a mesma conta abre o site e o `/admin`.

## 5. Painel do Supabase (3 ajustes de 1 minuto)

1. **Authentication → URL Configuration**: em *Site URL* ponha o endereço do site; em *Redirect URLs* acrescente `<endereço do site>/auth/callback` e `http://localhost:3000/auth/callback`.
2. **Authentication → Sign In / Providers → Google** (opcional): ligue e cole o Client ID e o Secret do Google Cloud.
3. **Storage → Settings**: no plano gratuito o limite por arquivo é 50 MB. Um conto narrado em M4A de 64 kbps tem cerca de 0,5 MB por minuto, então cabe com folga.

## 6. Vercel (site publicado)

Em Project → Settings → Environment Variables, cadastre:
`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `REVALIDATE_SECRET`, `NEXT_PUBLIC_SITE_URL` (o mesmo valor de `SITE_URL`), e as que já existiam de IA e GitHub (`ANTHROPIC_API_KEY`, `GOOGLE_API_KEY`, `GITHUB_*`).
Apague da Vercel: `ADMIN_TOKEN`, `ADMIN_PASSWORD`, `SITE_PASSWORD`, `SITE_TOKEN`.
`SUPABASE_DB_URL` e `KORU_ADMIN_EMAIL` **não** vão para a Vercel: só servem ao comando do passo 3.

## 7. GitHub (keep-alive diário)

Repositório → Settings → Secrets and variables → Actions. Atualize:

- `SUPABASE_URL` = o mesmo `NEXT_PUBLIC_SUPABASE_URL` do projeto novo
- `SUPABASE_ANON_KEY` = a chave `anon` do projeto novo

Depois, aba **Actions → Supabase Keep-Alive → Run workflow**. Verde = o banco não pausa por falta de uso. (A rotina roda a partir da branch `main`; ela passa a valer quando esta mudança chegar lá.)

---

## O que o comando cria

- **Tabelas** (todas com regras de acesso por papel): perfis, catálogo editorial dos textos, textos da home, configurações do admin, personagens, enquadramento de imagens, tarefas, conversas do chat, progresso de leitura, faixas de áudio, sessões e eventos de leitura.
- **Pastas de arquivos**: `banners`, `card-images`, `characters`, `gallery` (leitura pública, envio só seu) e `audio` (privada; leitoras ouvem por link temporário).
- **Rotinas agendadas**: painel de leitoras atualizado de hora em hora, textos agendados entram no ar a cada 5 minutos, limpeza de dados com mais de 13 meses, troca diária do código que anonimiza visitantes.
- **Catálogo**: os 34 textos de `content/` já "no ar", como hoje.

Nada de IP nem de identificação do aparelho fica guardado; leitoras podem desligar a medição em `/entrar`.

## Se algo der errado

| Mensagem | O que fazer |
|---|---|
| "Falta SUPABASE_DB_URL" | Passo 2, linha `SUPABASE_DB_URL`. |
| "Não consegui conectar ao banco" | Senha errada na URI, ou projeto pausado (no painel: *Restore project*). |
| "Falhou em 2026…sql" | Nada daquela etapa ficou no banco. Me mande a mensagem; rodar de novo é seguro. |
| "Não consegui falar com o Storage" | Confira `NEXT_PUBLIC_SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY`. As pastas também são criadas pelo banco; veja em Storage. |
| "Vault indisponível" | Painel → Database → Extensions → ligue **supabase_vault** e rode de novo. |

## Para quem desenvolve

- Schema: `koru-viewer/supabase/migrations/*.sql` (única fonte do DDL). Seed: `supabase/seed.sql` (produção) e `supabase/seed-teste.sql` (só banco local: 20 leitoras fictícias para o painel; números esperados em `tests/e2e/dados/seed-esperado.json`).
- Banco local com Docker: `npx supabase start && npx supabase db reset && npx supabase test db`.
- Sem Docker: `npm i --no-save @electric-sql/pglite && node scripts/testar-banco-pglite.mjs` (migrations + seeds 2× + 191 testes pgTAP em Postgres na memória).
- Sem Docker, em PostgreSQL 17 real: instalar `embedded-postgres@17.5.0-beta.15 pg` numa pasta fora do projeto e rodar `PG_MODULES=<pasta> node scripts/supabase-testar-postgres-real.mjs saida.json`. Faz migrations + seeds 2×, pgTAP oficial 1.3.3, os Advisors do Supabase (splinter.sql, o mesmo SQL do painel), contagem de tabelas sem RLS e o diff de tipos banco × `database.types.ts`. Sai com 1 se houver falha, ERROR/WARN de Advisor, tabela sem RLS ou diferença de tipo.
- Tipos: `lib/supabase/database.types.ts`. Com o projeto ligado: `npx supabase gen types typescript --linked --schema public > lib/supabase/database.types.ts` (o diff deve sair vazio).
- Autorização das rotas: `node scripts/test-authz.ts` (estático) e `E2E_BASE_URL=<preview> node scripts/test-authz.ts` (por HTTP).
- Catálogo × `content/`: `node scripts/check-catalogo.mjs`.

## 9. Registro da verificação no projeto novo (SUP-01, SUP-02)

Feito uma vez, logo depois do passo 7, com o `.env.local` já apontando para o projeto novo:

Atalho (faz os 3 itens abaixo e mais o pgTAP no banco real, num comando só, dentro de `koru-viewer`):

```
SUPABASE_ACCESS_TOKEN=<token de supabase.com/dashboard/account/tokens> node scripts/supabase-projeto-novo.mjs
```

Ele para no primeiro erro e grava `ux/evidencias/SUP-01/projeto-novo.txt` e `ux/evidencias/SUP-02/advisors-projeto-novo.json`, sem chaves (o ref do projeto vira `<ref>`). Os Advisors vêm da API oficial do Supabase (os mesmos do painel). O token não é salvo.

1. `node scripts/supabase-setup.mjs --verificar > ../ux/evidencias/SUP-01/verificar-projeto-novo.txt` (rodar dentro de `koru-viewer`). Tudo marcado como ok = ponta a ponta comprovado.
2. Painel do Supabase → **Advisors → Security** e **Performance**: exportar (ou printar) cada um em `ux/evidencias/SUP-02/advisors-security.png` e `advisors-performance.png`. Meta: 0 itens de nível ERROR ou WARN.
3. GitHub → Actions → **Supabase Keep-Alive** → Run workflow, já com os segredos do passo 7. Guardar o link da execução verde em `ux/evidencias/SUP-01/keep-alive.txt`.

Estado em 2026-10-28: migrations, seed e pgTAP verdes em PGlite (`ux/evidencias/SUP-01`, `SUP-02`). Os três itens acima dependem do projeto real e ficam com a autora.

Ciclo 1 de verificação (2026-10-28, `ux/evidencias/SUP-01/verificacao-ciclo1.txt`):

- O `.env.local` ainda aponta para o projeto antigo, que foi apagado (o host não resolve no DNS). Falta criar o projeto novo e colar as 3 chaves dele no `.env.local` (passo 2).
- `supabase db reset` e `supabase test db` precisam do Docker Desktop. Nesta máquina ele não iniciou ("Docker Desktop is unable to start").
- `supabase db diff --linked` e os Advisors precisam de `supabase login` (token da conta) e de um projeto vinculado com `supabase link`.
- Os scripts não têm mais DDL: a tabela de controle está em `supabase/setup/schema_migrations.sql` e a emulação do PGlite em `supabase/pglite/stubs-supabase.sql`.

Ciclo 2 de verificação (2026-10-28, `ux/evidencias/SUP-02/postgres-real.txt` e `.json`):

- PostgreSQL 17.5 real (embedded-postgres), sem Docker: 9 migrations, seed.sql 2× e seed-teste.sql 2× sem erro; pgTAP oficial 1.3.3: 196 ok, 0 falhas; Advisors (splinter): 0 ERROR, 0 WARN, 31 INFO (todos `unused_index`, esperado em banco recém-criado sem tráfego); 0 tabelas do public sem RLS; diff de tipos: 0 diferenças.
- Os Advisors acharam 4 WARN (lints 0028/0029: funções SECURITY DEFINER chamáveis pela API). Corrigido em `supabase/migrations/20261028140000_advisors.sql`: painel_leitoras e painel_abandono só pela service role (o painel já lê assim), registrar_keepalive virou SECURITY INVOKER com RLS e grant só na coluna `em`. Testes novos em `00_estrutura` e `01_papeis`.
- Continua bloqueado fora do código: o host do `.env.local` não existe mais (NXDOMAIN), o Docker Desktop não sobe (falta o kernel do WSL 2, `wsl --update` precisa de administrador) e não há `supabase login`. Por isso `db diff --linked`, os Advisors no painel e a execução do keep-alive ficam para depois de criar o projeto novo (passos 1, 2, 7 e 9).

Ciclo 3 de verificação (2026-10-28):

- `node scripts/supabase-projeto-novo.mjs` recusa rodar: o `.env.local` ainda aponta para o projeto antigo (`ux/evidencias/SUP-01/projeto-novo.txt`). Sem `supabase login` nesta máquina não dá para criar nem vincular o projeto novo por aqui.
- Keep-alive no GitHub: as 3 últimas execuções (17 a 19/09) falharam porque o projeto antigo não existe mais, e o agendamento parou depois disso. Fica verde no passo 5 do comando acima, depois de trocar os segredos `SUPABASE_URL` e `SUPABASE_ANON_KEY`.
- SEG-03 em produção (`next build` + `next start`, porta 3211): 0 violações de CSP nas 6 rotas do critério mais `/mundo`, com áudio tocando em todas, e 0 `unsafe-eval` (`ux/evidencias/SEG-03/csp-violacoes.json`, `headers-producao.txt`). `/livro/capitulo-01` redireciona (308) para `/livro/01`. `/galeria` responde 404, com CSP, porque a galeria foi removida.
