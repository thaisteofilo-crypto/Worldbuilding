# LEI-05 · ciclo 1 (frente leitura-audio) · 2026-10-28

- Cabeçalho compacto: 3 controles (Menu, Korú, Entrar); a porta atual é texto com aria-current (ciclo 2).
- Com áudio tocando no mobile, o mini-player funde-se ao Sumário: o botão "Sumário" sai da pilha
  flutuante e entra no mini-player (portal em `cromo-leitura.tsx`), que fica com play/pausa + Sumário;
  −15/+15 s, velocidade e imersivo moram no topo do sheet do Sumário.
- Medido em produção (next start, 3420), meio do texto, áudio tocando:
  `controles-com-audio-chromium-390.json` → Menu, Korú, Entrar, Pausar, Sumário = **5**; 0 números; cabeçalho 3.
  `controles-com-audio-chromium-1440.json` → cabeçalho 3, 0 números.
- Sem áudio tocando (leitura.spec.ts:124): 390 e 1440 verdes; ≤ 5 fora do texto, cabeçalho ≤ 3, 0 chats flutuantes.
- Teste novo: `tests/e2e/leitura/lei05-com-audio.spec.ts`. Log: `c1-next-start-com-audio-chromium-390-1440.log`.
- Captura: `c1-390-com-audio-mini-player-fundido.png`.
