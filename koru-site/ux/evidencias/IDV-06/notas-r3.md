# IDV-06 · rodada 3 (2026-10-28)
- Causa do CLS 0,10: o rodapé aparecia na dobra durante loading.tsx/streaming e era empurrado quando o texto chegava (fonte: FOOTER#site-footer).
- Correção: `<main>` com `min-h-svh` em app/(viewer)/layout.tsx; o rodapé nasce abaixo da dobra.
- PerformanceObserver layout-shift, 3s após load: /livro/01 390 0,0014 · 1440 0,0020; /contos/amara 390 0,0014 · 1440 0,0014; / 390 0 (antes 0,1009 / 0,0731). Resíduo vem de #flutuantes-leitura e #sumario (área leitura), não do slot.
- Pendente: troca de imagem ponta a ponta com Supabase real (offline nesta rodada).
