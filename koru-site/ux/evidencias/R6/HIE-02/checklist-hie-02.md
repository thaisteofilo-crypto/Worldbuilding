# HIE-02 · Agrupamento e proximidade — Revisor R6, rodada 1 (2026-11-24)

Scripts: `koru-viewer/scripts/r6/revisor-hie.mjs` (campos `grupos` e `listas` em `../HIE-01/medidas-hie.json`), `revisor-hie-grupos.mjs` (detalhe por contêiner), `revisor-hie-menu.mjs` (menu 390).
Regra: razão = menor vão ENTRE grupos irmãos ÷ maior vão DENTRO de cada grupo (getBoundingClientRect); precisa ≥ 2.

## Falhas medidas
| Tela | Largura | Contêiner | Entre | Dentro | Razão |
|---|---|---|---|---|---|
| /admin/texto/contos/amara?parte=audio | 390 | barra presa → h1 → seção Áudio (`area-audio.tsx:292` `mt-10` + `gap-6`) | 32 (barra→h1) | 64 (h1→seção) | 0,5: título mais perto da barra que do próprio conteúdo |
| /admin/conexoes | 390 | seções "Estado dos canais" / "Divulgar uma obra" | 32 | 24 | 1,33 |
| /admin/conexoes | 390 | grade peça × ações (`gap-5`) | 20 | 16 | 1,25 |
| /admin/arquivo/conversas | 390 | cartão da pergunta (título+meta / resposta / botões) | 16 | 12 | 1,33 |

Telas do leitor (home, mundo, bíblia, contos, livro, personagens, perguntas, entrar, 404, manutenção): 0 contêineres < 2 no 1º viewport.
Menu 390 (caixas): rótulo→1º item 4px, itens 0px, entre grupos 24px: ok pela caixa; pela tinta ≈22 vs ≈35px (1,6), limítrofe.
Páginas "Site" do admin e texto novo: o detector acusou 1,0 no contêiner externo, mas os grupos perceptivos (cabeçalho+abas 16 / seções 32, título→corpo 16) dão 2,0: aceito.

## Listas > 7 itens
- `/admin/leitoras`: `ol` "Obras" com **10** itens numa lista só (ordenada por taxa), sem agrupar Bíblia/Contos/Livro (`components/admin/leitoras-obras.tsx`). FALHA
- Sumário do livro (sheet 390 e painel 1440): **13** capítulos numa lista só (`../HIE-01/shots/ov-sumario-390.png`). FALHA
- Home: carrossel de personagens com 9 itens, uma categoria só e rotulada: aceito.
- `/admin/conexoes` "Escolher outra obra": 12/9/13 itens, já agrupados por Bíblia/Contos/Livro: ok.

## Rótulos de grupo
- Barra de palavras do editor (texto novo/edição) sem rótulo; grade peça×ações de Conexões sem rótulo; 2 subgrupos do cartão de Conversas sem rótulo próprio.
