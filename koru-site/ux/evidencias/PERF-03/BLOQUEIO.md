# PERF-03, limite do framework (ciclo 2)

Meta 9/10: first-load JS ≤ 120 KB gzip em todas as rotas do leitor.

Na build de produção (`next build --webpack`, Next 16.2, React 19.2), três chunks entram em toda rota antes de qualquer código do site: react-dom 61,3 KB + runtime do App Router 57,4 KB + runtime do webpack 2,7 KB = **121 KB gzip**. Com os módulos do Next que o `next/link` puxa (no chunk `koru-base`), o piso chega perto de 135 KB. A meta de 120 KB fica abaixo desse piso mesmo sem nenhuma linha de código próprio.

Ciclo 2 (`../PERF/first-load-desempenho-ciclo2.txt`): 155 a 174 KB por rota (no ciclo 1, 155 a 175). Saíram do JS inicial a lista do glossário, a raiz do áudio e o chat (que baixava na hidratação). O que ainda separa as rotas de 150 KB: `tailwind-merge` (8,2 KB, usado por `cn` em quase todo componente cliente) e o chunk do leitor (~11 KB: cromo, painel, sumário, retomada).

Pacotes proibidos nos chunks do leitor: 0 (`medir-perf.mjs`). `components/sections` não existe.

Código morto (`npx knip`, 2026-10-28): 1 arquivo (`components/home/selo-lido.tsx`) e 3 exports sem uso (`grafismoDe`, `rotuloDaBolinha`, `estaLida`), todos de outras frentes (home, grafismo); 0 dependências sem uso.

Redução de linhas contra `73876f2`, só código-fonte (`git diff --shortstat 73876f2..HEAD -- koru-viewer/app koru-viewer/components koru-viewer/lib koru-viewer/hooks`): +23.458 / −33.838, **saldo de −10.380 linhas** (meta: −6.000). O saldo positivo do ciclo 1 vinha de evidências e testes.

## Ciclo 3

`../PERF/first-load-desempenho-ciclo3.txt`: 155,0 a 173,8 KB (igual ao ciclo 2). Análise com `@next/bundle-analyzer`: do JS inicial de `/mundo`, o código próprio que sobra é ~38 KB (tailwind-merge 8,1; cromo do leitor 9,2; busca 3,8; áudio/analytics 3,9; header 3,4; resto ≤ 2 KB por chunk). O piso de 121 KB (react-dom + runtime + webpack) não muda. Turbopack, testado, dá 213 a 231 KB (pior). Mesmo cortando todo o código próprio, a meta de 120 KB fica abaixo do piso: o 9 exige trocar o framework (decisão da autora).

## Rodada 2, ciclo 1 (desempenho)

Código morto: apagados `components/home/selo-lido.tsx` e os exports `grafismoDe` (com o mapa Doppler que só ele usava: `COR_OFICIAL`, `oficial`, `deslocada`, `branco`, `PERSONAGEM`, `BIBLIA_COR`), `rotuloDaBolinha` e `estaLida`. Em cascata ficaram órfãos e saíram também `formaDe` (rotulos.ts) e os tipos `ModeloDoppler`/`CorDoppler` (grafismo/base.ts). `npx knip`: **0 arquivos, 0 exports, 0 tipos, 0 dependências sem uso** (`knip-desempenho-r2-ciclo1.txt`, exit 0). Teste automatizado: o passo "Código morto (knip)" do `.github/workflows/ci.yml` falha se algo voltar. `tsc --noEmit`: 0 erros.

JS inicial (`first-load-desempenho-r2-ciclo1.txt`, build `next build --webpack` em `.next/perf`, gzip nível 9 dos `<script src>` do HTML, sem o `polyfills` `noModule`): / 166,5 · /livro/01 170,6 · /contos/amara 170,6 · /mundo 174,0 · /entrar 155,3 · /biblia/parte-01 170,0 · /personagens/amara 155,0 · /perguntas-ao-mundo 161,9 KB. O código removido não chegava ao cliente, então os números são os do ciclo 3. Lighthouse (`medicao-desempenho-r2-ciclo1.json`, 1 rodada) conta 205 a 237 KB porque soma os chunks carregados depois da hidratação (dinâmicos).

Piso medido (igual ao ciclo 3): react-dom 61,3 + runtime do App Router 57,4 + webpack 2,7 = **121,4 KB** antes de qualquer linha do site. Menor configuração possível sem trocar de framework: esse piso + `main-app` 0,2 + layouts/erro ~3,3 = ~125 KB. Tirar `tailwind-merge` (8 KB, dentro de `koru-base`) trocaria o `cn` global por junção simples e quebraria a sobrescrita de classes em ~40 componentes, sem chegar a 120 KB. A meta de 120 KB continua abaixo do piso; seguem as duas saídas para a autora: aceitar 150 KB como meta ou trocar o framework.

## Rodada 2, ciclo 2 (desempenho)

Medição: `next build --webpack` em `.next/perf`, `next start -p 3300`, gzip nível 9 de cada `<script src>` do HTML (sem o `polyfills` `noModule`). Antes: `first-load-desempenho-r2-ciclo2-antes.txt`. Depois: `first-load-desempenho-r2-ciclo2.txt`.

Correção feita (`next.config.mjs`): o grupo `koru-base` usava `chunks: "initial"`, e a entrada `main` do roteador de pages (só serve /404 e /_error) também é inicial. Os utilitários de rota dela (`route-regex`, `sorted-routes`, `interpolate-as` e outros, cerca de 8 KB gzip) entravam no `koru-base`, que toda rota do App Router baixa. Agora o grupo só pega chunks iniciais do App Router. `koru-base` caiu de 24,4 para 14,6 KB.

| Rota | Antes (KB) | Depois (KB) |
|---|---|---|
| / | 166,6 | 158,5 |
| /livro/01 | 170,7 | 162,5 |
| /contos/amara | 170,7 | 162,5 |
| /mundo | 174,0 | 165,9 |
| /entrar | 155,3 | 147,2 |
| /biblia/parte-01 | 170,1 | 162,0 |
| /personagens/amara | 155,0 | 146,9 |
| /perguntas-ao-mundo | 161,9 | 153,8 |

Piso medido num app Next 16.2 vazio (só `layout` + `page`, mesma versão de `node_modules`, build webpack): **122,7 KB** sem nada; **126,2 KB** com um único `next/link`. No Korú, o framework soma 61,3 (react-dom) + 58,9 (runtime do App Router) + 2,7 (webpack) + 0,2 (`main-app`) = **123,1 KB** antes de qualquer linha do site. A meta de 120 KB fica abaixo do piso de um app vazio. A menor configuração possível sem trocar o framework fica entre 126 e 130 KB (piso + `next/link` + layout raiz). O que ainda separa as rotas do leitor de 150 KB: `tailwind-merge` (8,1 KB no `koru-base`, usado pelo `cn` de ~40 componentes), o chunk compartilhado do leitor (9,3 KB: cromo, painel, sumário), o áudio e a medição (`2044`, 4,1 KB) e a busca em /mundo (3,8 KB). Hoje /entrar e /personagens/amara ficam abaixo de 150 KB. Decisão pendente com a autora: aceitar 150 KB como meta ou trocar o framework.

Lighthouse (`medicao-desempenho-r2-ciclo2.txt`/`.json`, 1 rodada, máquina com outras frentes rodando builds): conta 197 a 229 KB porque soma os chunks dinâmicos carregados depois da hidratação. Pacotes proibidos nos chunks do leitor: 0.

Código morto: `knip.json` perdeu as 3 entradas de `ignore` que o próprio knip marcava como inúteis (`tests/_*.mjs`, `_*.mjs`, `*-tmp.mjs`). `components/admin/voltar.tsx` era um arquivo novo da frente de admin ainda em andamento. Agora as telas do Arquivo o importam. `npx knip`: 0 arquivos, 0 exports, 0 dependências sem uso, 0 avisos de configuração, exit 0 (`knip-desempenho-r2-ciclo2.txt`, vazio). `@tiptap/*` e `@anthropic-ai/sdk` seguem como dependências do admin e da API e não aparecem nos chunks do leitor.

Linhas contra `73876f2` (`git diff --shortstat 73876f2 -- <caminhos>`, 2026-10-28):

| Recorte | + | − | Saldo |
|---|---|---|---|
| Código do app (`app`, `components`, `lib`, `hooks`) | 23.709 | 33.832 | **−10.123** |
| Tudo menos `tests/` e `package-lock.json` (inclui SQL do `supabase/`, `scripts/`, configs) | 28.785 | 34.517 | −5.732 |
| Tudo menos `tests/` | 35.297 | 35.958 | −661 |

Pelo recorte do revisor (sem testes), a redução de 6.000 linhas não fecha. O código do app fecha. A diferença vem de `package-lock.json` (+5.071), migrações SQL e pgTAP em `supabase/` (+2.224) e scripts de medição (+1.255), todos de outras frentes.

## Rodada 2, ciclo 3 (desempenho)

Como medir igual a esta frente: `npm run build` (é `next build --webpack`) ou `NEXT_DIST_DIR=.next/perf ANALYZE=true npx next build --webpack`. Um `npx next build` sem `--webpack` usa o Turbopack. Os nomes de chunk dele têm a forma `0~cehaf_6-euo.js`, e o JS inicial sobe para 195 a 231 KB (medido no ciclo 3 da rodada 1). Esse não é o build do projeto. Somar `entryJSFiles` + `rootMainFiles` também conta chunks que só baixam sob demanda. Aqui a conta é o gzip nível 9 de cada `<script src>` do HTML servido, sem o `polyfills` `noModule`.

### Correções

1. **`tailwind-merge` fora do cliente** (`lib/utils.ts`). O `cn` agora resolve conflitos com uma tabela própria de grupos, cerca de 2,2 KB gzip contra 8,1 KB. A regra continua a mesma: a última classe do grupo vence, por variante e por `!`. Também passaram a valer `text-hero` e `text-marca`, que o merge antigo não conhecia e descartava junto com uma cor de texto. Teste: `npm run test:cn` (`scripts/teste-cn.mts`). Ele junta todas as classes escritas em `app/`, `components/`, `lib/` e `hooks/` (907 reconhecidas), compara par a par, com a mesma variante, com o tailwind-merge configurado com a escala do @theme e sai com código 1 se algum par divergir. Resultado: **365.140 pares, 0 divergências**. O `tailwind-merge` segue no `package.json` só como referência desse teste.
2. **Retomada sob demanda** (`components/leitura/cromo-leitura.tsx`, `next/dynamic` com `ssr: false`). Ela não tem marcação inicial, porque o aviso nasce oculto, e só lê o aparelho e a conta depois da hidratação. O chunk baixa em paralelo.
3. **Pesos de ícone** (`scripts/phosphor-pesos-loader.cjs`, regra em `next.config.mjs`). Cada ícone do `@phosphor-icons/react` trazia 6 pesos. O site usa regular, bold e fill, e o loader tira thin, light e duotone dos `dist/defs/*`. Todos os 1.512 defs foram validados: depois da troca, cada um tem exatamente bold, fill e regular e continua com sintaxe válida.
4. `koru-base` perdeu `tailwind-merge` do filtro e caiu de 14,6 para 8,5 KB.

Tentado e desfeito: `PlayerInicio` sob demanda não tira nada, porque `ouvir-botao`, que entra no JS inicial, importa `pedirFocoPlayer` do mesmo módulo.

### JS inicial por rota (KB gzip)

Antes: `first-load-desempenho-r2-ciclo3-antes.txt`. Depois: `first-load-desempenho-r2-ciclo3.txt`. Pacotes proibidos nos `<script>` de cada rota: 0.

| Rota | Antes | Depois |
|---|---|---|
| / | 158,5 | 150,9 |
| /livro/01 | 162,6 | 153,2 |
| /contos/amara | 162,6 | 153,2 |
| /mundo | 165,9 | 156,1 |
| /entrar | 147,2 | 140,9 |
| /biblia/parte-01 | 162,0 | 152,6 |
| /personagens/amara | 146,9 | 140,4 |
| /perguntas-ao-mundo | 153,8 | 147,4 |

Piso do framework, igual ao dos ciclos anteriores: react-dom 61,3 + runtime do App Router 58,9 + webpack 2,7 + `main-app` 0,2 = **123,1 KB**, já acima de 120 KB sem nenhuma linha do site. Um app Next 16.2 vazio mede 122,7 KB, e 126,2 KB com um `next/link`. A menor configuração possível sem trocar de framework fica entre 126 e 130 KB. O que sobra acima do piso, numa rota de leitura (/livro/01, 30,1 KB):

- `koru-base`, 8,5 KB: `cn` 2,2, `next/link` com utilitários do roteador 3,5, Button + Slot + cva 2,1.
- Chunk do leitor, 10,4 KB: cromo, painel, sumário, `lib/navigation` 1,2, ícones.
- Áudio e medição, 4,1 KB.
- Cabeçalho, 3,4 KB.
- Layouts e erros, 3,7 KB.

/mundo soma 3,7 KB da busca.

### Pacotes proibidos (`@next/bundle-analyzer`)

Fonte: `proibidos-por-chunk-r2-ciclo3.txt`. De 132 chunks do cliente, 4 contêm `@tiptap` ou ProseMirror: `9622` (99,6 KB), `70e0d97a` (29,7), `54a60aa6` (26,6) e `199` (11,9). Os 4 são chunks dinâmicos e nenhum `client-reference-manifest` de rota os referencia. O único código que importa `@tiptap` ou `prosemirror` está em `components/admin/` (`grep`). `framer-motion`, `mammoth` e `react-md-editor` não existem no código nem no `package.json`. `@anthropic-ai/sdk` só aparece em rota de API do servidor. Resultado: **0 pacotes proibidos nos chunks do leitor**.

### Código morto e linhas

`npx knip`: exit 0, sem saída (`knip-desempenho-r2-ciclo3.txt`). `components/sections` não existe. `git diff --shortstat 73876f2 -- app components lib hooks` dá +23.850 / −33.833, **saldo de −9.983 linhas**. Contando tudo menos `tests/` e `package-lock.json`, dá +28.934 / −34.518 = −5.584. A diferença vem de SQL do `supabase/`, scripts e configs de outras frentes.

Lighthouse (`medicao-desempenho-r2-ciclo3.txt`/`.json`, 1 rodada): perf 92 a 97, a11y 100, CLS 0. O "JS" do Lighthouse, de 192 a 223 KB, inclui os chunks que baixam depois da hidratação.

### Decisão pendente com a autora

A meta de 120 KB fica abaixo do piso do Next (123 KB). O limite de 150 KB já vale para /entrar, /personagens e /perguntas-ao-mundo. A home, com 150,9 KB, e as rotas de leitura, de 152,6 a 156,1 KB, ficam de 1 a 6 KB acima. Para chegar a cerca de 145 KB, os próximos cortes mexem em código de outras frentes: o sumário receber a lista do livro por props, sem `lib/navigation` no cliente, e a busca de /mundo abrir sob demanda. A autora decide entre aceitar 150 KB como meta ou trocar o framework.
