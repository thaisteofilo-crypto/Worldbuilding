# IDV-06, ciclo 2 (visual-home)

Medição em build de produção (`next build`/`next start`, distDir `.next/visual-home`, porta 3207), Chromium 390 e 1440.
Teste: `tests/e2e/identidade/idv06-cls-leitura.spec.ts` (E2E_BASE_URL apontando para o build). Arquivos `ciclo2-*.json` nesta pasta.

## Corrigido: dica "Comece pelo Mundo"

`components/mundo/dica-mundo.tsx` vem agora no HTML do servidor. Um script inline logo depois dela a esconde antes da primeira pintura quando não é a primeira visita. Em navegação pelo cliente, o estado vem de `useSyncExternalStore`, sem montar depois.

| tela | primeira visita | volta |
|---|---|---|
| /livro/01 390 | CLS 0 (dica visível) | CLS 0 (dica escondida) |
| /livro/01 1440 | 0 | 0 |
| /contos/amara 1440 | 0 | 0 |

O deslocamento de 0,054 que o revisor mediu sumiu.

## Resto: a troca tardia da Newsreader (PERF-02, frente desempenho)

| tela | CLS | origem |
|---|---|---|
| /mundo 390 | 0,0176 | o cabeçalho encolhe 23px por volta dos 400ms |
| /mundo 1440 | 0,0085–0,0089 | o mesmo |
| /contos/amara 390 | 0,0011 | uma linha do corpo varia 1px de largura |

Com os `.woff2` bloqueados, o CLS dá 0 nas três telas. A causa, então, é a troca de `--font-newsreader` depois do load: o fallback com size-adjust não quebra as linhas igual à Newsreader. Essa troca vem de `components/ui/fonte-leitura-tardia.tsx` e de `lib/fonts.ts`, que são trabalho não commitado da frente desempenho. Não mexi nesses arquivos.

Para chegar a CLS = 0 sem perder o PERF-02, há duas saídas:
- usar `display: "optional"` na Newsreader. A fonte só entra se chegar dentro da janela curta; se não, entra na próxima página, já em cache.
- ou carregar a fonte no idle sem aplicar, e trocar só na próxima navegação.

As duas são decisões de desempenho e de marca, porque a primeira página pode ficar inteira no fallback. Por isso ficam com a frente desempenho.
