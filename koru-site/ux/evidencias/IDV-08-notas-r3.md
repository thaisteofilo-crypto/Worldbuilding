# IDV-08 · rodada 3 (2026-10-28)
- Fonte única de cor: lib/social/cores.ts agora é GERADO do @theme por scripts/gerar-cores.mjs (`npm run cores`; `prebuild` roda `--check` e falha se divergir).
- Teste: identidade.spec.ts "IDV-08 fonte única de cor" passou (chromium-1440).
- Pendente: screenshot por componente leitor×admin exige sessão admin (Supabase).
