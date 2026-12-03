# Auditoria de leitura e tipografia (R6, ponto de partida, 2026-11-24)

Medido com getComputedStyle a 390 e 1440 em `next dev`. Screenshots: `C:\Users\THAIST~1\AppData\Local\Temp\claude\696eaf944f624ef8\4eac3afd-f80e-4be2-9bcf-82366e916f53\scratchpad\shots\` (`<pagina>-<390|1440>-topo.png` / `-trecho.png`; sheets e painel; `medidas.json`). Caminhos de código relativos a `koru-site/koru-viewer/`.

## Imagem no topo (a autora não quer)
- **/mundo** (a "porta" da Bíblia: rótulo "BÍBLIA", item de menu "Bíblia" leva para lá): `IlustracaoSlot nome="mundo"` em `app/(viewer)/mundo/page.tsx:186`. É a imagem que a autora viu.
- **Livro e contos**: `CapaLeitura` (faixa de 236px a 390 / 360px a 1440; 28%/40% da altura) em `components/leitura/leitura-shell.tsx:129`, `components/leitura/capa-leitura.tsx:190-201`; em /livro/01 e /contos/amara vira slot de imagem editável (`leitura-shell.tsx:104-105`).
- Bíblia (partes) já é `capa={false}` (`app/(viewer)/biblia/[parte]/page.tsx:82`).
- Ficha de personagem: imagem grande própria (`components/lore/ficha.tsx:113-127`), não usa LeituraShell (aqui a imagem é conteúdo).

## Inventário (resumo)
| Página | Componente | h1 390/1440 | h2 | h3 | corpo | coluna |
|---|---|---|---|---|---|---|
| Livro | LeituraShell+CapaLeitura | Inter Tight 300 38/63 | — | — | Hanken 18/28.8 e 25/38.75; 1 linha entre parágrafos | ~40 / ~65 car. |
| Conto | idem | idem | 26.1/40 + numeral 12/15 | — | idem | idem |
| Bíblia | LeituraShell + criarBibliaMdx | idem | 26.1/40 EM CAIXA ALTA (markdown) | Hanken 600 do tamanho do corpo, caixa alta | idem; remissões 12px; tabela 18px | ~41–46 / ~60–65 |
| Mundo | LeituraShell + IlustracaoSlot | idem | "PERSONAGENS" 12/15 bold caps + seções 26/40 | — | idem | ~39 / ~66 |
| Personagem | Ficha | 38/63 | — | resumos 20 | 18/25.2 e 25/35; blocos 18 no desktop (`ficha.tsx:99`) | 42ch |
| Perguntas | página própria (`perguntas-ao-mundo/[id]/page.tsx:205-221`) | 38/63 (h1 sr-only no [id]) | rótulo 15 bold caps | — | 18/25.2 | 760px |

Espaços (cabeçalho comum `.cabecalho`): 28/40 (390) e 56/64 (1440); rótulo→h1 12/20; h1→sub 16/24; antes de h2 150px (bíblia) vs 80px (/mundo); depois h2 24; antes h3 48, depois 12.

## Divergências
- Cabeçalho: livro/contos têm "Comece pelo Mundo" (`DicaMundo`) acima do rótulo (3 linhas antes do título); bíblia repete "BÍBLIA" + subtítulo "Bíblia do Mundo" (`biblia/[parte]/page.tsx:80`); livro sem subtítulo.
- Regras: na bíblia parte-06 sai "REGRA 01, Declare…" inteiro — `separarRotulo` (`components/koru/content-utils.ts:184`) não reconhece "REGRA"; no /mundo sai "01" + título.
- Caixa alta nos h2 da bíblia vs normal nos contos (sumário já normaliza).
- Tabelas: bíblia 18px no desktop (`leitura.module.css:329`) vs 15px livro/contos (`mdx-components.tsx:216`).
- 5 estilos de rótulo caixa-alta: SUMÁRIO 18/.22em (`sumario.tsx:141`, `sumario-sheet.tsx:45`), NESTE CONTO 15/.14em (`lore/neste-conto.tsx:35`), rótulo da obra 12-15/.14-.15em (`rotulo-capitulo.tsx:317`), PERSONAGENS 12 (`mundo/page.tsx:195`), Pergunta 15/.14em (`perguntas-ao-mundo/[id]/page.tsx:211`).
- Entrelinha: token `text-read` 1.4 (ficha, perguntas) vs `.corpo` força 1.6/1.55 (`leitura.module.css:86,110`).
- Fecho: /mundo copia o bloco de fim (`mundo/page.tsx:139-167`) com `site-container` em vez da grade/coluna de leitura.

## Caixa de controles
- Livro/contos/bíblia: `PainelLeitura` (`components/leitura/painel-leitura.tsx:95-180`). Desktop: caixa fixa à direita (288px a 1440; 232px 1024–1279): Ouvir + "Ouvir daqui" (se há áudio), A−/A+, "…" (Conversar, Modo imersivo, Voltar ao topo), Sumário, "Neste conto/capítulo" (não na bíblia). Celular: flutuantes "Sumário" e "Ouvir" (`cromo-leitura.tsx:341-353`) abrem sheet com o mesmo painel. Painel começa na altura do corpo (747–832px no livro/contos por causa da capa; 357 na bíblia).
- /mundo: topo do painel escondido por seletor CSS (`mundo/page.tsx:130`); no desktop sobra só o sumário; **no celular A−/A+ e "…" aparecem** (sheet renderiza fora da div do seletor; `sheet-mundo-390.png`). Conversa no flutuante global.
- Personagem e perguntas: nenhum controle.
- A−/A+ só muda o corpo (`ajuste-texto.tsx:394`); h1 e subtítulo não acompanham.

## Problemas de hierarquia
1. Corpo 25px no desktop grande demais (`leitura.module.css:107`); h2 40px só 1.6× o corpo; salto 18→25 (+39%).
2. Subtítulo menor que o corpo no desktop: 22 vs 25 (`leitura.module.css:75-77`).
3. h3 da bíblia = negrito do corpo (`.subMenor` `leitura.module.css:202-208`, `mdx-components.tsx:105`).
4. Inter Tight 300 em CAIXA ALTA na bíblia lê mal; mesmo nível em caixa alta numa obra e normal em outra.
5. Numeral "I" 12/15px sobre título 40px (`leitura.module.css:180-189`); "VI." sem título vira h2 inteiro.
6. Espaço de 1 linha entre parágrafos (`mb-[1lh]`, `mdx-components.tsx:181`) picota a prosa de parágrafos curtos.
7. Remissões 12px no meio de corpo 25px (`mdx-components.tsx:175`).
8. 150px antes de todo h2 (`rotulo-capitulo.tsx:274`), mesmo nas 13 regras curtas da parte-06.
9. Frase de fecho com entrelinha 1.04 (`fim-de-texto.tsx:69`, `mundo/page.tsx:145`).
10. Capitular em Hanken 500 (`leitura.module.css:243-253`) vs títulos Inter Tight 300; comentários desatualizados ("Inter 500", "Serifa 18/27") em `rotulo-capitulo.tsx:3`, `leitura.module.css:8,166`.
11. Coluna desktop 60–67 car. só porque a letra é 25px em 800px; letra menor exige coluna menor.
12. Inter Tight 300 frágil abaixo de ~28px; h2 26.1px no celular no limite.

## Proposta de escala (do auditor; não obrigatória, mas compatível com TIP-01..06)
| Token | 390 | 1440 | Entrelinha | Entreletra | Uso |
|---|---|---|---|---|---|
| --text-leitura-rotulo | 12 | 13 | 1.4 | .14em caps Hanken 700 | TODOS os rótulos caixa-alta |
| --text-leitura-nota | 15 | 16 | 1.45 | .01em | remissões, legendas, tabelas, sumário |
| --text-leitura | 18 | 21 | 1.6 | 0 | corpo |
| --text-leitura-lede | 20 | 24 | 1.4 | 0 | subtítulo/epígrafe (sempre > corpo) |
| --text-leitura-sub (h3) | 21 | 26 | 1.3 | -.01em Hanken 600 | |
| --text-leitura-secao (h2) | 28 | 40 | 1.2 | -.025em Inter Tight 300 | |
| --text-leitura-titulo (h1) | 40 | 64 | 1.08 | -.03em Inter Tight 300 | |
Coluna `max-width: 42rem` (~65 car. a 21px). Parágrafo 0.75lh (prosa); antes de h2 96/128px, depois 0.5lh; antes de h3 2lh, depois 0.25lh; quebra de cena 2lh.

Componente único `PaginaLeitura` (evoluir `LeituraShell`): capa desligada por padrão (tirar CapaLeitura de livro/contos e IlustracaoSlot do /mundo); cabeçalho fixo rótulo + h1 + ≤1 lede ("Comece pelo Mundo" sai do cabeçalho); normalizar CAIXA ALTA dos títulos MDX; `separarRotulo` reconhecer "REGRA NN,"; um só mapa MDX para livro/contos/bíblia; um só painel com variantes explícitas (sem esconder por CSS) idêntico desktop e sheet; um só FimDeTexto (inclusive /mundo, frase em lede com entrelinha 1.3); um só estilo de rótulo.
