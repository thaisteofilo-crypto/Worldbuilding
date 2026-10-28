# IDV-05 · rodada 2 (2026-10-28)

- O shim `components/koru/capa-granulada.tsx` foi removido. O admin (`grade-imagens.tsx`) usa `GrafismoDoppler`.
- A documentação de `lib/data/images.ts` agora cita o GrafismoDoppler.
- Hero da home: sem imagem, o slot mostra o Doppler `slot-inicio` (ver `hero-1440.png`).
- Fidelidade dos 8 modelos contra os SVGs oficiais (`public/grafismos/doppler`, Figma 25:60), em `fidelidade-pixelmatch.txt`. O resultado foi de **12% a 38%. O critério (<10%) NÃO é atendido.** Para fechar, o gerador `lib/grafismo/doppler.ts` precisa ser reajustado modelo a modelo.
- A aprovação lado a lado da autora está **pendente**. Ainda não foi registrada nenhuma aprovação.
