# IDV-02 · rodada 3 (2026-10-28)
- Text-spacing WCAG 1.4.12 (lh 1.5, letter .12em, word .16em, p 2em) injetado em /, /livro/01, /contos/amara, /biblia/parte-01 a 320/390/1440: 0 cortes. JSON: r3-text-spacing.json.
- Itálico computado: 0 elementos nas 12 combinações (mesmo JSON). O `<em>` do editor (extensions.ts) é só marcação de conteúdo para ida e volta do markdown; globals.css neutraliza `em, i` (font-style normal, peso 600).
- Caracteres/linha (Range.getClientRects, 12 parágrafos de /livro/01, corpo 18/27): 390px mediana 47, p10 43; 320px mediana 37 (aceito como limite físico a 18px: coluna de 284px).
