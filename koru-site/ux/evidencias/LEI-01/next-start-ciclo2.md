# LEI-01 · ciclo 2 (leitura-audio) · 2026-10-28T19:44:08-03:00

Build de produção (next build, distDir .next/leitura-audio, KORU_OFFLINE=1) servido por next start na porta 3410.
Comando: E2E_BASE_URL=http://localhost:3410 npx playwright test lei01-sem-conta.spec.ts leitura.spec.ts ciclo1-leitura-audio.spec.ts --project=chromium-390 -g "LEI-01|LEI-05|LEI-06" --repeat-each=3

Resultado: 69 passed, 0 falhas (23 testes x 3 repetições).

```
✓   4 [chromium-390] › tests\e2e\leitura\leitura.spec.ts:112:7 › LEI-01 · abre sem conta › 5 URLs diretas abrem o texto, sem redirecionar nem modal (2.5s)
✓   3 [chromium-390] › tests\e2e\leitura\lei01-sem-conta.spec.ts:36:7 › LEI-01 · da home ao 1º parágrafo sem conta › 1 toque, 0 campos, 0 modais, 0 redirecionamentos para /entrar e 5/5 URLs diretas (3.8s)
✓  27 [chromium-390] › tests\e2e\leitura\leitura.spec.ts:112:7 › LEI-01 · abre sem conta › 5 URLs diretas abrem o texto, sem redirecionar nem modal (2.5s)
✓  26 [chromium-390] › tests\e2e\leitura\lei01-sem-conta.spec.ts:36:7 › LEI-01 · da home ao 1º parágrafo sem conta › 1 toque, 0 campos, 0 modais, 0 redirecionamentos para /entrar e 5/5 URLs diretas (4.7s)
✓  50 [chromium-390] › tests\e2e\leitura\leitura.spec.ts:112:7 › LEI-01 · abre sem conta › 5 URLs diretas abrem o texto, sem redirecionar nem modal (1.8s)
✓  49 [chromium-390] › tests\e2e\leitura\lei01-sem-conta.spec.ts:36:7 › LEI-01 · da home ao 1º parágrafo sem conta › 1 toque, 0 campos, 0 modais, 0 redirecionamentos para /entrar e 5/5 URLs diretas (5.5s)
```

SSR: curl http://localhost:3410/livro/01 e /livro/epilogo trazem `id="p-1"` no HTML inicial (1 ocorrência cada).
Causa da instabilidade anterior: o spec usava `locator.isVisible({ timeout })`, que não espera; trocado por `expect(...).toBeVisible({ timeout: 15000 })`.
