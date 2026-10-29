# Desempenho, ciclo 2 (2026-10-28, frente "desempenho")

Build `next build --webpack` em `.next/perf`, `next start -p 3300`, `scripts/medir-perf.mjs` (Lighthouse 12 mobile, 4G lento simulado, CPU 4x, mediana de 3, agora com `localStorage` limpo a cada rodada). Bruto: `medicao-2026-10-28-ciclo2.json`. First-load: `first-load-desempenho-ciclo2.txt`.

## Causas achadas nesta rodada

1. **O "modo lento" do ciclo 1 (FCP 2,4 s) vinha do laboratório.** O Lighthouse limpa o cache HTTP mas não o `localStorage`. A marca `koru:fonte-leitura`, gravada na visita anterior, fazia o script do `<head>` ligar a Newsreader (130 KB) com o arquivo fora do cache: os 130 KB entravam com prioridade VeryHigh no caminho do LCP. Agora `medir-perf.mjs` e `lighthouserc.json` limpam `local_storage` e `indexeddb` (visita fria de verdade). A carga tardia da Newsreader passou a esperar o 1º gesto ou 4 s depois do load (`components/ui/fonte-leitura-tardia.tsx`).
2. **Fontes da marca sem preload no Windows.** O `NextFontManifestPlugin` do Next procura `/next-font-loader/index.js?` com barra normal; no Windows o caminho vem com `\` e o manifesto saía vazio (`{"app":{}}`), sem nenhum `<link rel=preload as=font>`. O plugin `ManifestoDeFontes` (`next.config.mjs`, só `win32`, só quando o manifesto sai vazio) refaz o manifesto. FCP simulado: 1,67 s para ~1,06 s. No Linux/Vercel o Next já emite o preload.

## Mudanças

| Onde | O quê |
|---|---|
| `next.config.mjs` | `ManifestoDeFontes` (preload das fontes da marca); cacheGroup `koru-base` com `chunks: "initial"` |
| `components/ui/fonte-leitura-tardia.tsx` | Newsreader só depois do 1º gesto ou 4 s após o load |
| `components/lore/glossario-termo.tsx` (Server Component) + `glossario-botao.tsx` (novo, cliente) | O termo é resolvido no servidor; a lista do glossário (2,4 KB gz) sai do JS do leitor |
| `components/audio/audio-tardio.tsx` (novo) + `app/(viewer)/layout.tsx` | A raiz do áudio monta no 1º gesto ou no idle (≤ 2 s) |
| `components/chat/chat-tardio.tsx` (novo) + `painel-leitura.tsx` + `chat-leitura.tsx` (`abertoInicial`) | O chat (Sheet do Radix) baixa na intenção, não na hidratação. Com isso o `js-tardio.spec` voltou a passar nas rotas de leitura |
| `scripts/medir-perf.mjs`, `lighthouserc.json` | `clearStorageTypes` com `local_storage` |

## Medição final (mediana de 3; rodadas quase idênticas)

| Rota | Perf | A11y | BP | LCP ms | TBT ms | CLS | Rodadas |
|---|---|---|---|---|---|---|---|
| `/` | 94 | 100 | 100 | 2949 | 57 | 0 | 94/94/94 |
| `/contos/amara` | 93 | 100 | 100 | 3188 | 57 | 0 | 93/93/93 |
| `/livro/01` | 93 | 100 | 100 | 3182 | 75 | 0 | 93/93/93 |
| `/biblia/parte-01` | 93 | 100 | 100 | 3028 | 112 | 0 | 93/94/93 |
| `/personagens/amara` | 96 | 100 | 100 | 2732 | 111 | 0 | 95/98/96 |
| `/mundo` | 92 | 100 | 100 | 3182 | 116 | 0 | 92/92/92 |
| `/entrar` | 96 | 100 | 100 | 2725 | 55 | 0 | 96/99/96 |
| `/perguntas-ao-mundo` | 87 | 100 | 100 | 3596 | 116 | 0 | 86/87/87 |

Antes (ciclo 1, rodada final): Perf 85 a 90, LCP 3,3 a 3,8 s, FCP 2,4 s. Agora 7 de 8 rotas ≥ 90 (2 delas ≥ 95), FCP 0,9 a 1,4 s, 0 fontes externas e 0 pacotes proibidos.

`/perguntas-ao-mundo` é dinâmica e lê o Supabase. Neste ambiente o host não responde (o `fetch` falha) e a página só fecha o streaming em ~7 s (DCL observado: 7.044 ms). Medida sem as chaves no ciclo 1, deu 94. Depende do Supabase vivo.

## Por que o LCP simulado não desce de ~2,7 s

No Lighthouse (Lantern), o LCP é a média de um grafo otimista e de um pessimista. O pessimista conta **todo** request iniciado antes do LCP observado. Na carga sem throttling, a primeira pintura (148 a 250 ms) vem depois de o HTML pedir os scripts (~60 ms). Entram no grafo: HTML (15 a 35 KB gz), CSS (20 KB), fontes da marca (52 KB) e JS inicial (155 a 174 KB, dos quais ~125 KB são react-dom + runtime do Next). Em 4G lento (1,6 Mbps), isso dá ~1,5 s só de banda depois do TTFB simulado de 456 ms. Para o LCP ficar ≤ 2,0 s, seria preciso tirar do caminho mais ~100 KB, abaixo do piso do framework.

## First-load JS (gzip -9, scripts do HTML inicial)

| Rota | Ciclo 1 | Ciclo 2 |
|---|---|---|
| `/` | 166 | 166,5 |
| `/livro/01` | 172 | 170,4 |
| `/contos/amara` | 172 | 170,4 |
| `/biblia/parte-01` | 171 | 169,9 |
| `/personagens/amara` | 159 | 155,0 |
| `/mundo` | 175 | 173,8 |
| `/entrar` | 155 | 155,3 |
| `/perguntas-ao-mundo` | 166 | 161,9 |

## Testes

`tests/e2e/orcamento/primeira-dobra.spec.ts` (8 casos, `E2E_BASE_URL=http://localhost:3300`, chromium-390, todos passaram). Casos novos: preload das fontes da marca e não da Newsreader; glossário fora do JS inicial; `<audio>` fora do HTML e montado depois; chat fora do JS da carga e aberto no 1º toque. `tests/e2e/orcamento/js-tardio.spec.ts`: 7 passed, 1 skipped (antes eram 3 falhas nas rotas de leitura, por causa do chat).
