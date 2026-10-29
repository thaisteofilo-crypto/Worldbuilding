# IDV-06, frente admin, ciclo 3 (2026-10-29)

## Troca em 3 toques a partir da ENTRADA do admin

- Banners saiu do cartão próprio e fica aberto na tela de Arquivo (`components/admin/secao-banners.tsx`, versão `compacto` de `components/admin/banners.tsx`). Caminho: `/admin` → porta Arquivo → "Trocar/Enviar imagem" do espaço → arquivo = 3 toques. Sem atalho repetido na entrada (ADM-01 continua: 3 cartões em Arquivo, 0 links de Arquivo na entrada).
- `/admin/arquivo/banners`, `/admin/banners` e `/admin/arquivo/imagens/home` redirecionam para `/admin/arquivo#banners`.
- Testes: `koru-viewer/tests/e2e/identidade/slots-admin.spec.ts` (3 casos, 6/6 verdes em chromium-390 e chromium-1440, servidor http://localhost:3200, KORU_OFFLINE=1) e `tests/e2e/admin/admin.spec.ts` (ADM-03 agora exige ≤3 a partir de `/admin`).

## Medição por espaço (`admin-c3-chromium-390_por-espaco.json`, `admin-c3-chromium-1440_por-espaco.json`)

| espaço | tela | toques | placeholder sem imagem | imagem no site | alt da autora | CLS | placeholder volta |
|---|---|---|---|---|---|---|---|
| slot-livro | /livro/01 | 3 | sim | sim | sim | 0 | sim |
| slot-contos | /contos/amara | 3 | sim | sim | sim | 0 | sim |
| slot-mundo | /mundo | 3 | sim | sim | sim | 0 | sim |
| slot-nao-encontrado | /livro/nao-existe-idv06 | 3 | sim | sim | sim | 0 | sim |
| slot-manutencao | /manutencao | 3 | sim | sim | sim | 0 | sim |
| slot-entrar | /entrar | 3 | sim | sim | sim | 0 | sim |
| slot-inicio | / | 3 | sem espaço na tela | não | não | 0 | n/a |
| slot-vazio | /perguntas-ao-mundo | 3 | sem espaço na tela | não | não | 0 | n/a |

Placeholder = só a capa granulada gerada (`/grafismo/slot-*.svg`), sem imagem enviada. Caixa reservada pelo CSS: aspect-ratio fixo nos espaços `ilustracao`, altura fixa (28svh / 40svh) na capa de leitura.

## Pendências fora da área do admin (para as frentes donas)

- `slot-inicio`: a home (`components/home/*`) não lê `getImagem("slot-inicio")`; o hero da home não tem espaço de imagem. Frente visual-home.
- `slot-vazio`: `EstadoVazio` é chamado sem `imagem` em `/perguntas-ao-mundo` e `/mundo`; nenhuma tela lê `getImagem("slot-vazio")`. Frente dona do leitor.
- Os banners das seções da home (`components/home/secoes.tsx`) usam `alt=""` e não o alt do espaço.

## Supabase vivo

Tentado em 2026-10-29: o host de `NEXT_PUBLIC_SUPABASE_URL` não resolve (DNS ENOTFOUND). A medição com Storage real continua bloqueada; ver BLOQUEIO.md.
