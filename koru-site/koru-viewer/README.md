# Korú · site

Site de leitura do mundo de Korú: livro, contos, bíblia, personagens, galeria e perguntas ao mundo, com o admin da autora. Next.js 16 (App Router), Tailwind 4, Supabase.

Identidade e critérios: `../ux/05-identidade-switch-lit.md`, `../ux/CRITERIOS-DE-SUCESSO.md` e `../ux/BACKLOG-EXECUCAO.md`. O texto literário fica em `content/` e o site só lê de lá.

## Rodar

```bash
npm ci
cp .env.example .env.local    # e preencha (ver abaixo)
npm run dev                   # http://localhost:3000
```

Sem Supabase (projeto novo ainda sem chaves), use o modo offline. Ele só existe em `next dev` e nunca liga em produção:

```bash
KORU_OFFLINE=1 npx next dev -p 3100
```

No modo offline, todo texto de `content/` conta como publicado, o admin abre sem login e as mudanças ficam na memória do processo. Nada é gravado em `content/` nem no banco.

## Recriar o Supabase do zero

O comando é um só e pode ser repetido, porque aplica apenas o que falta:

```bash
node scripts/supabase-setup.mjs              # aplica migrations, buckets, seed e papel de admin
node scripts/supabase-setup.mjs --verificar  # só confere
```

O passo a passo, com onde achar cada chave, está em `../ux/SUPABASE-SETUP.md`.

## Portão de qualidade

Antes de mergear em `stage` ou `main`, o CI (`.github/workflows/ci.yml`, na raiz do repositório) roda os passos abaixo. Localmente:

```bash
npm run typecheck                                   # tsc strict
npx eslint . --max-warnings=0                       # lint, 0 avisos
npx knip                                            # 0 arquivos, exports e dependências sem uso
npx next build                                      # build de produção
node --experimental-strip-types scripts/test-authz.ts   # toda rota de API classificada (SEG-02)
npx playwright test --project=chromium-390 --project=chromium-1440   # E2E (sobe next dev offline na 3100)
npx lhci autorun                                    # Lighthouse (depois do build), assertions de PERF-01
```

Suítes de teste:

| Pasta | O que mede |
|---|---|
| `tests/e2e/<pacote>/` | critérios de cada área (home, leitura, mundo, navegação, admin, dados, social) |
| `tests/e2e/orcamento/` | orçamento de toques das 26 tarefas-chave nos 2 viewports (HEU-04). `node tests/e2e/orcamento/relatorio.mjs` monta a tabela |
| `tests/a11y/` | axe em todas as rotas, alvos ≥ 44px, foco, teclado, movimento reduzido, rolagem horizontal em 7 larguras e texto a 200%, linguagem, leitura sem JavaScript |

Para medir contra produção, suba o build (`npx next start -p 3100`) e passe `E2E_BASE_URL=http://localhost:3100`. Com Supabase e uma conta de teste, `E2E_PRODUCAO=1 E2E_ADMIN_EMAIL=... E2E_ADMIN_SENHA=...` liga os testes que precisam de login de verdade.

### Proteção de branch

O CI não altera configurações do GitHub. Para tornar os checks obrigatórios em `stage` e `main`, rode uma vez com o `gh` autenticado como admin do repositório:

```bash
for b in stage main; do
  gh api -X PUT "repos/thaisteofilo-crypto/Worldbuilding/branches/$b/protection" \
    -F required_status_checks[strict]=true \
    -F "required_status_checks[contexts][]=CI / site" \
    -F "required_status_checks[contexts][]=CI / banco" \
    -F "required_status_checks[contexts][]=CI / e2e" \
    -F "required_status_checks[contexts][]=CI / lighthouse" \
    -F enforce_admins=false -F required_pull_request_reviews= -F restrictions=
done
```

O hook de auto-publish faz push para `stage`, então os commits dele passam pelo mesmo pipeline.

## Organização

| Caminho | Conteúdo |
|---|---|
| `app/(viewer)/` | leitor: home, livro, contos, bíblia, mundo, personagens, galeria, perguntas |
| `app/admin/` | admin em 3 portas: Escrever, Leitoras, Arquivo |
| `app/og/`, `lib/social/` | peças para redes sociais e `og:image` |
| `components/ui/` | primitivos (botão, sheet, diálogo, campos, tabela) |
| `lib/contracts.ts` | tipos que cruzam as áreas |
| `lib/data/` | camada de dados (Supabase), com retorno neutro sem banco |
| `supabase/` | migrations, seed e testes pgTAP |
