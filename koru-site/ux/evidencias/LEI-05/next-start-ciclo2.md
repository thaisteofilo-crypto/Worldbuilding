# LEI-05 · ciclo 2 (leitura-audio) · 2026-10-28T19:44:08-03:00

Build de produção (next build, distDir .next/leitura-audio, KORU_OFFLINE=1) servido por next start na porta 3410.
Comando: E2E_BASE_URL=http://localhost:3410 npx playwright test lei01-sem-conta.spec.ts leitura.spec.ts ciclo1-leitura-audio.spec.ts --project=chromium-390 -g "LEI-01|LEI-05|LEI-06" --repeat-each=3

Resultado: 69 passed, 0 falhas (23 testes x 3 repetições).

```
✓   5 [chromium-390] › tests\e2e\leitura\leitura.spec.ts:124:7 › LEI-05 · poucos controles e nenhum número › meio do texto: ≤ 5 controles fora do texto no mobile, ≤ 3 no cabeçalho, 0 números (1.8s)
✓   6 [chromium-390] › tests\e2e\leitura\leitura.spec.ts:170:7 › LEI-05 · poucos controles e nenhum número › A−/A+ em 2 toques no mobile, guardado no aparelho (2.8s)
✓  28 [chromium-390] › tests\e2e\leitura\leitura.spec.ts:124:7 › LEI-05 · poucos controles e nenhum número › meio do texto: ≤ 5 controles fora do texto no mobile, ≤ 3 no cabeçalho, 0 números (2.2s)
✓  29 [chromium-390] › tests\e2e\leitura\leitura.spec.ts:170:7 › LEI-05 · poucos controles e nenhum número › A−/A+ em 2 toques no mobile, guardado no aparelho (2.6s)
✓  51 [chromium-390] › tests\e2e\leitura\leitura.spec.ts:124:7 › LEI-05 · poucos controles e nenhum número › meio do texto: ≤ 5 controles fora do texto no mobile, ≤ 3 no cabeçalho, 0 números (2.1s)
✓  52 [chromium-390] › tests\e2e\leitura\leitura.spec.ts:170:7 › LEI-05 · poucos controles e nenhum número › A−/A+ em 2 toques no mobile, guardado no aparelho (3.8s)
```

Mudança: em leitura, a porta atual (Bíblia/Contos/Livro) no cabeçalho compacto virou texto com aria-current="page", sem foco (components/nav/site-header.tsx, PortaCompacta). Cabeçalho: 3 controles (Menu, Korú, Entrar). Teste agora exige cabeçalho <= 3.
