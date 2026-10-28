# LEI-02 · bloqueio parcial (entre aparelhos, logada)

Data: 2026-10-28 · frente leitura-audio, ciclo 1.

Medido e verde (build de produção, `next start` porta 3310, chromium 390 e 1440):
p-40 → home → 1 "Continuar" → 1 toque → p-40 (±1), aviso some em ≤ 3 s, regras de 3% e 95%
(`c1-prod-*.txt`). Áudio pausado em 3:12 volta a ±5 s: medido com a faixa de demonstração
em `next dev` offline (`c1-dev-audio-*.txt`), porque nenhuma obra tem narração publicada.

Bloqueado: retomada entre aparelhos logada (`reading_progress`).
- O host do projeto Supabase não resolve desta máquina (`getaddrinfo ENOTFOUND <ref>.supabase.co`),
  então não dá para criar a leitora descartável nem gravar/ler `reading_progress`.
- O teste está pronto: `tests/e2e/leitura/lei02-entre-aparelhos.spec.ts` (aparelho A lê até p-40 e sai;
  aparelho B, contexto novo sem localStorage, abre a home logada e continua em p-40).
  Roda com `E2E_BASE_URL=<next start> E2E_LEITORA_EMAIL=... E2E_LEITORA_SENHA=...`; sem as variáveis, é pulado.
- Falta: Supabase acessível + leitora descartável (criar via service role e apagar depois).
