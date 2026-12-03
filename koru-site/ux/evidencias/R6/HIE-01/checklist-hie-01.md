# HIE-01 · Ponto focal, ordem e níveis de ênfase — Revisor R6, rodada 1 (2026-11-24)

Scripts (versionados): `koru-viewer/scripts/r6/revisor-hie.mjs` (36 rotas × 390/1440 → `medidas-hie.json`, prints `shots/<tela>-<largura>.png`),
`revisor-hie-overlays.mjs` + `revisor-hie-overlays2.mjs` (menu, sumário, ajuste, glossário, chat, pergunta [id], erro/busca via Storybook → `overlays-hie.json`, `shots/ov-*.png`),
`HIE-01/tiers.cjs` (níveis de ênfase = faixas de tamanho separadas por ≥ 1,2×, fora da barra do site e de fixos → `niveis-enfase.tsv`).

## Resultado medido
- Níveis de ênfase ≤ 3: **39/72 telas (54%)**. Acima: home 5/5; mundo 5/6; bíblia 4–5; contos 4; personagens 4; perguntas 4; entrar 4; manutenção 4; leitoras 4/5; conexões 4; admin texto (aba Texto) 4 a 390. Ver `niveis-enfase.tsv`.
- Ordem visual diferente do DOM: `/admin/leitoras` 4 (390) e 5 (1440) inversões — `components/admin/leitoras.tsx:49-51` usa `order-1/2/3` (número acima do rótulo só na tela).
- Ponto focal errado / competição:
  - `/admin/texto/contos/amara` (aba Texto): o h1 do DOM é "Conto: Amara" a **12px (390) / 16px (1440)** em y=556/604, com 6 textos acima (o título real é campo). O botão de maior peso (preenchido) é **"Opções"** (`publicar-controle.tsx:215`), acima do conteúdo.
  - `/admin/leitoras`: aviso "Sobre quem lê sem conta" (caixa tingida, `leitoras.tsx:64`) entre os números e a lista principal (tarefa A2), competindo com o conteúdo.
  - `/personagens/*` a 390: ilustração ocupa y=62–526 (55% do viewport); h1 só em y=583/576.
  - Home 1440: no cartão primário (`comece-por-aqui.tsx:103`, `lg:justify-center`) "1 · Comece por aqui" fica em y=520 e o título em y=548, abaixo de "2 · Em seguida" (y=396) e "Contos" (y=424) do cartão secundário; o título "Contos" tem o mesmo tamanho (40px) de "Bíblia do Mundo".
  - `/admin/arquivo/imagens` (+`/personagem`): redireciona para `/admin/arquivo#capas` e abre no meio da página: sem h1 no 1º viewport; a ação mais visível é "Enviar imagem" da seção Manutenção (outra seção).
- tabindex > 0: 0 em todas as telas. h1 visível no 1º viewport: 70/72 (faltam as 2 de imagens).

## Checklist por tela (ok / FALHA)
| Tela | 390 | 1440 | Observação |
|---|---|---|---|
| home | FALHA | FALHA | 5 níveis; 1440 cartão secundário lido antes do primário |
| mundo | FALHA | FALHA | 5/6 níveis (rótulo, h1, lede, h2, h3 26b, corpo, link) |
| bíblia (00, 01, 06, glossário) | FALHA | FALHA | 4–5 níveis (rótulo, h1, h2, corpo, nota) |
| bíblia manifesto | ok | ok | 3 níveis |
| contos (amara, oruku, temiku) | FALHA | FALHA | 4 níveis (rótulo, h1, h2, corpo+lede) |
| livro (01, 12, epílogo) | ok | ok | 3 níveis, foco no h1 |
| personagens | FALHA | FALHA | 390 imagem domina; 4 níveis |
| perguntas (lista) | FALHA | FALHA | 4 níveis; itens 24px maiores que o rótulo do grupo (16 negrito) |
| pergunta [id] | ok | FALHA | 1440: 4 níveis |
| entrar, manutenção | FALHA | FALHA | 4 níveis |
| 404 | ok | ok | |
| erro (Storybook leitura/mundo) | ok | ok | |
| menu, sumário, ajuste, glossário, chat | ok | ok | ≤ 3 faixas; menu 390 põe a busca acima da navegação |
| admin painel | ok | ok | |
| admin texto novo | ok | ok | |
| admin texto (Texto) | FALHA | FALHA | h1 12/16px; "Opções" com peso de ação primária |
| admin texto (Áudio/Divulgar) | FALHA | FALHA | "Opções" com peso de primária acima do conteúdo |
| admin site (arquivo, banners, configurações, conversas, ao-vivo, cadastros) | ok | ok | |
| admin imagens (+[uso]) | FALHA | FALHA | abre no meio, sem h1 |
| admin leitoras | FALHA | FALHA | ordem visual diferente do DOM; aviso compete; 4/5 níveis |
| admin leitoras [obra] | ok | ok | |
| admin conexões | FALHA | FALHA | 4 níveis |
