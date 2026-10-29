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
