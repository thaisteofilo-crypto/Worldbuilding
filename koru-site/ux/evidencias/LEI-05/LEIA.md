# LEI-05 · ciclo 1

- "Conversar sobre este texto" saiu da pilha flutuante e mora no painel do Sumário (mobile: sheet;
  desktop: painel lateral), junto de A−/A+ e Topo. 0 chats flutuantes (teste em leitura.spec.ts).
  Abre e fecha com Esc devolvendo o foco ao botão (390 e 1440). Capturas `c1-*.png`.
- Produção (`next start`, sem narração): 390 → 5 controles fora do texto (Menu, Contos, marca, Entrar,
  Sumário), 0 números (`controles-chromium-390.json`). 1440 → 0 números, sumário sem porcentagem.
- Pendente de outra frente (navegação, `components/nav/site-header.tsx`): o cabeçalho compacto tem 4
  controles (Menu, porta atual "Contos", marca, Entrar); a rubrica pede 3. Com narração publicada o
  mobile vai a 6 (`c1-dev-com-audio-chromium-390.txt`). Correção sugerida: a porta atual vira rótulo
  não interativo (span com aria-current) no modo compacto; não alterado aqui por ser arquivo global
  coberto por NAV-01 e por capturas de IDV.
