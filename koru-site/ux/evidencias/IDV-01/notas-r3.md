# IDV-01 · rodada 3 (2026-10-28)
- Removidos do @theme/:root os tokens sem consumidor: aliases shadcn `--color-background/card/popover/secondary/accent/destructive/border/input`, triplets HSL legados (`--background` … `--ring`), `--admin-hover/active`, `--shadow-pill-hover`, `--ease-site`. `dp-*` ficam (consumidos por lib/characters.ts e grafismo); `--line-soft` fica (folha.module.css).
- `rounded` cru → `rounded-sm` (editor-de-texto.tsx, 4 ocorrências). 0 `shadow` cru.
- `border-2` só em table.tsx: input/textarea inválidos passam a `shadow-[inset_0_0_0_1px_var(--color-ink)]` (mesmo peso visual, sem classe de borda fora da lista).
- Gutter a 390 (Playwright): `.main-grid`/`.site-container` padding-inline 18px; coluna de leitura left=18px (/livro/01, /contos/amara); 1º card do carrossel ps=18px. 20px só a partir de 576px (igual ao switch-lit).
