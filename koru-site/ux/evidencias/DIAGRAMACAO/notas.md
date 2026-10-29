# DIAGRAMACAO · ciclo 1 (2026-10-28)

Medição: Playwright Chromium, build de produção (`NEXT_DIST_DIR=.next/diagramacao`, porta 3340, KORU_OFFLINE=1).
Caracteres por linha contados por Range (caractere a caractere) nas linhas cheias dos 12 primeiros parágrafos longos do corpo.
Dados brutos: `antes/medicoes.json` e `depois/medicoes.json`. Teste: `koru-viewer/tests/e2e/leitura/diagramacao.spec.ts` (8/8 no Chromium 390 e 1440).

| Página | Vp | Caracteres/linha (p10–p90) antes → depois | Entrelinha antes → depois | Espaço de parágrafo | text-wrap | Rolagem horizontal no texto (tabelas/diagrama) |
|---|---|---|---|---|---|---|
| /mundo | 390 | 46 (43–50) → 46 (43–50) | 1,50 → 1,60 | 27 → 28,8 px (1lh) | wrap → pretty | 0 → 0 |
| /contos/amara | 390 | 47 (44–49) → 47 (43–49) | 1,50 → 1,60 | 27 → 28,8 | wrap → pretty | 0 → 0 |
| /livro/01 | 390 | 46 (43–49) → 46 (43–49) | 1,50 → 1,60 | 27 → 28,8 | wrap → pretty | 0 → 0 |
| /biblia/parte-03 | 390 | 46 (43–49) → 45 (42–49) | 1,50 → 1,60 | 27 → 28,8 | wrap → pretty | 3 tabelas + diagrama rolando → 0 |
| /mundo | 1440 | 69 (64–73) → 69 (64–73) | 1,36 → 1,55 | 34 → 38,75 | wrap → pretty | 0 → 0 |
| /contos/amara | 1440 | 69 (63–73) → 68 (63–73) | 1,36 → 1,55 | 34 → 38,75 | wrap → pretty | 0 → 0 |
| /livro/01 | 1440 | 68 (64–74) → 68 (64–72) | 1,36 → 1,55 | 34 → 38,75 | wrap → pretty | 0 → 0 |
| /biblia/parte-03 | 1440 | 68 (64–73) → 68 (64–72) | 1,36 → 1,55 | 34 → 38,75 | wrap → pretty | 1 → 1 (tabela de 7 colunas, rola dentro da região rotulada; a página não) |

Títulos (margem acima/abaixo): rótulo de seção 150/32 px; h3 da bíblia 144/24 px; regras do /mundo 80/32 px. Sempre mais ar acima.
Alinhamento: só start/left (antes havia 1 `th` centralizado no canto vazio das tabelas da bíblia; agora à esquerda).
Fontes, caixa tipográfica e cores: inalteradas (mesmo `font-size`, `letter-spacing` e tokens).

## O que mudou
- `components/leitura/leitura.module.css` (coluna `.corpo`): entrelinha 1,6 no celular e 1,55 no desktop (era 1,36, apertada); `text-wrap: pretty` em p/li/blockquote/td e `balance` nos títulos; fio de quebra de cena antes de um rótulo de seção fica invisível (o rótulo já marca a quebra; entre parágrafos o fio continua); no celular, diagramas em `pre` quebram a linha e tabelas viram pilha de linhas (1ª célula como título, demais com o nome da coluna acima, sans 12px caixa alta).
- `components/koru/mdx-components.tsx`: `rotularTabela` marca cada célula com o nome da coluna (`data-rotulo`); papéis ARIA explícitos (table/rowgroup/row/columnheader/cell) para a semântica sobreviver ao `display:block`; quebra de cena à esquerda, fio de 2px.
- `components/lore/biblia-mdx.tsx`: tabelas da bíblia usam o mesmo rótulo; `min-w-[40rem]` só do tablet para cima; canto vazio à esquerda.
- Hifenização: pt-BR automática no celular (já existia, mantida); manual no desktop (68 caracteres não pedem).

## Evidência visual
`antes/` e `depois/`: `<pagina>-<vp>.png` (topo) e `<pagina>-<vp>-corpo.png` (meio do texto); `depois/biblia-parte-03-390-tabela-1.png`, `-tabela-2.png`, `-diagrama.png`, `depois/conto-amara-390-quebra-de-cena.png`.

## Regressão
- `tests/e2e/leitura/leitura.spec.ts` + `tests/e2e/mundo` (Chromium 390/1440): 167 passaram, 0 falhas (inclui LEI-06 respiro 130–180 px).
- `tests/a11y` (Chromium): falhas que existem com ou sem esta mudança (verificado revertendo o CSS na página): botão do glossário "Oru" com 43,95 px de largura (falta `min-w-11` no `CLASSE_TERMO`) e "Oru × Temu" colados na mesma linha em /biblia/parte-01; painéis do admin (A11Y-05) por timeout. Nenhuma ligada à diagramação.
- WebKit do Playwright no Windows não aplicou as folhas de estilo do servidor local (corpo sem CSS): o teste pula com motivo explícito nesse caso.
