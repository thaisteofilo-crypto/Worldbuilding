# SOC-01 · rodada 3 (2026-10-28)
- layouts.tsx: fundo papel #F9F9F7, texto tinta #000 (contraste 20:1), título em caixa alta Newsreader 500 com tracking .04em (até 2 linhas, ajuste sem corte), marca "Korú" em Bricolage 800, bolinha na cor do personagem (de CORES_PERSONAGEM via HEX gerado). Doppler continua como bloco preto, como o card de obra do site. VERSAO_LAYOUT 6 (invalida cache).
- Renders: r3-feed-amara.png, r3-story-amara.png, r3-og-amara.png, r3-mosaico.png (render 2,1–3,5s com dev server carregado; medir p95 a frio em build de produção).
- Pendentes fora do alcance offline: Sharing Debugger/LinkedIn (precisa URL pública) e aprovação da autora.
- Título: entrelinha 1,15 e margem 24px (til de "MANHÃS" encostava no rótulo), máx. 7,5% da largura (story/feed) e 12% da altura (og, até 3 linhas), tracking .02em.
- Teste: `_png.ts` deixou de inverter a imagem antes do OCR (peça agora é tinta sobre papel); OCR lê só a área fora do grafismo. `pecas.spec.ts -g OCR` (chromium-1440, porta 3200): 2/2 passaram (story todas as chaves; feed+og contraste ≥7:1). Render ≤1,5s falhou só por carga do dev server compartilhado (3,8s), não medido em build.
