# IDV-06, ciclo 3 (visual-home)

Build de produção (`NEXT_DIST_DIR=.next/visual-home`, porta 3207), Chromium 390 e 1440, `--repeat-each=2`.
Teste: `tests/e2e/identidade/idv06-cls-leitura.spec.ts`. Resultado: 20/20 em cada projeto, CLS = 0 em todos os 20 JSON `ciclo3-*.json`.

## O que mudou

- `lib/fonts.ts`: Newsreader com `display: "optional"`; Instrument Sans e Bricolage (com preload) também `optional`. Nenhuma face troca depois da primeira pintura: ou chega a tempo, ou a página fica toda no fallback.
- `components/ui/fonte-leitura-tardia.tsx`: no idle depois do load baixa o woff2 como FontFace à parte ("Newsreader Tardia") sem aplicar; aplica só na navegação seguinte (useLayoutEffect, antes da pintura da página nova) e grava `koru:fonte-leitura` em localStorage.
- `app/layout.tsx`: script no `<head>` liga a face "optional" desde o primeiro quadro para quem já tem a fonte em cache.
- `components/ui/fonte-leitura-chave.ts`: a chave compartilhada.

## Medições

| tela | 1ª visita | volta | fonte em cache |
|---|---|---|---|
| /livro/01 390 · 1440 | 0 · 0 | 0 · 0 | 0 · 0 |
| /contos/amara 390 · 1440 | 0 · 0 | 0 · 0 | 0 · 0 |
| /mundo 390 · 1440 | 0 · 0 | 0 · 0 | 0 · 0 |

- Navegação /mundo → leitura com clique: Newsreader Tardia carregada e aplicada, CLS 0 (`ciclo3-*-navegacao.json`).
- Com CPU 6x mais lenta (/mundo 390, 4 cargas), o deslocamento de 6px da bolinha após "Por onde começar" (troca tardia da Instrument Sans) sumiu com o `optional`.
