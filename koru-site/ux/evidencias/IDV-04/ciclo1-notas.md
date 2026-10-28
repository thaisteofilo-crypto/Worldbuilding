# IDV-04 · ciclo 1 (visual-home, 2026-10-28)

- `hero-carrossel.tsx`: só o slide da vez usa a pílula preta; os slides fora da vez (inert, espiando à direita) usam a variante secundária (`Continuar` ganhou `secundario`).
- Contador refeito (`tests/e2e/home/evidencias-home.spec.ts`): conta pílulas pretas recortadas pela tela e pelo overflow do trilho, **incluindo slides inert**, e rola a página viewport a viewport.
  Resultado em `ciclo1-home-pretas.json`: 1 preta no DOM do `<main>` e máx. 1 por viewport em 320×568, 390×844, 1440×900 e **1920×1080**.
- `nucleo.spec.ts -g IDV-04` (tuplas ≤3+1, ≤1 preta por viewport em leitor/admin/entrar, ≥44px): 6/6 em chromium-390 e 6/6 em chromium-1440 no build de produção (`ciclo1-e2e-nucleo-*.txt`).
- Escopo da contagem: fundo preto do próprio `a`/`button`. O "Entrar" do cabeçalho é um retângulo preto de 6px (fundo num `<span>` dentro do link) que vem da nav travada do Figma 55:150 e aparece em toda tela; ele não é pílula (`rounded-full`) e fica fora desta contagem e da do `nucleo.spec` (que só conta raio de pílula). O revisor deve decidir se ele conta como 2ª ação preta; mudá-lo exige mexer no design travado.
