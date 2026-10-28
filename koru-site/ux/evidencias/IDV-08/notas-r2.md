# IDV-08 · rodada 2 (2026-10-28)

- Os botões do editor (barra, Mais opções, Histórico, Fechar, Descartar, Tirar link) passaram a usar `<Button>` de `components/ui/button.tsx`, com as variantes segmentado e secundária.
- A nav do admin e a do leitor usam o mesmo `components/nav/item-menu.tsx`.
- O shim CapaGranulada foi removido.
- Teste `IDV-08 componente único entre telas` em `tests/e2e/identidade/identidade.spec.ts`: faz `toHaveScreenshot` da marca e do rodapé em /, /mundo e /personagens, com maxDiffPixelRatio de 0,001. Passou em 3 de 3 (chromium-1440).
- Ainda falta o recorte de card, linha, botão e toast entre telas.
