# SOC-01 · ciclo 1 grafismo (2026-10-28)

p95 do render a frio medido em build de produção (`NEXT_DIST_DIR=.next/soc01 next build` + `next start -p 3310`, sem CDN, máquina local):
20 chaves × 3 formatos = 60 peças, todas pedidas pela 1ª vez → **p50 285 ms, p95 562 ms** (meta ≤ 1500 ms: ATENDIDA). Máx. 3187 ms = 1º pedido do processo (carga do módulo).
60/60 nas dimensões exatas, 60/60 com hash igual entre 2 renders, 60/60 HTTP 200. Dados: p95-producao.json. Script: `koru-viewer/scripts/medir-og.mjs`.

PENDENTE (fora do alcance local): Sharing Debugger e LinkedIn Post Inspector exigem URL pública de preview; aprovação da autora não registrada.
