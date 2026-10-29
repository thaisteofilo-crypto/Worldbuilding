# HEU-02 · frente mundo · ciclo 2 (2026-10-28)

Defeito do parecer: em manutenção a lista "Estes textos continuam abertos" era um laço (links voltavam a /manutencao) e o banco fora só redirecionava o admin.

Correção (proxy.ts)
- LEITURA_CACHE = /^\/(livro|contos|biblia|personagens)(\/|$)/: textos estáticos/ISR passam durante KORU_MANUTENCAO=1; o resto da leitura vai para /manutencao.
- Banco fora, leitora sem sessão: sonda GET {SUPABASE}/auth/v1/health (timeout 1,5 s, resultado guardado 30 s), só em navegação de página (GET, accept text/html) fora dos textos em cache; falha → 307 /manutencao.
- Banco fora, leitora com sessão: getClaims com erro de rede/5xx (AuthRetryableFetchError) → 307 /manutencao, fora dos textos em cache.

Medida (next dev porta 3471, distDir .next/mundo, sem KORU_OFFLINE)
- KORU_MANUTENCAO=1: / → 307 /manutencao; /mundo → 307 /manutencao; /contos/amara 200; /livro/01 200.
- Banco fora (NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:9, sem KORU_MANUTENCAO): / → 307 /manutencao; /mundo → 307 /manutencao; /contos/amara 200; /livro/01 200.
- tests/e2e/mundo/heu02-manutencao.spec.ts: 10/10 verde em chromium-390 e chromium-1440 nos dois cenários. Novo teste clica no primeiro link da lista, espera URL /livro/01 (≠ /manutencao) e h1 visível; outro abre /contos/amara e /livro/01 direto.
- Captura: manutencao-texto-aberto-chromium-{390,1440}.png (texto aberto a partir da lista).
