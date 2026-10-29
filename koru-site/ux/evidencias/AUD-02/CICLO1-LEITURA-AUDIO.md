# AUD-02 · ciclo 1 (frente leitura-audio) · 2026-10-28

`c1-next-start-audio-spec-chromium-390-1440.log` (next start, produção, chromium-390 e 1440): verde.
- audio.spec.ts:363 "play() só por gesto, em todas as rotas de leitura": passou nos 2 projetos
  (34 rotas abertas com 0 chamadas de play(); o 1º play vem de evento confiável). O vermelho anterior
  era o worker do Playwright morrendo (0xC0000142, máquina sobrecarregada), não o app.
- audio.spec.ts:215 "nunca há autoplay": verde nos 2.
- axe nos 3 estados (audio.spec.ts:159): parado (flutuantes/painel), tocando expandido (sheet/painel)
  e tocando recolhido (mini-player): 0 violações; alvos ≥ 44×44 no player; relógio sem aria-live.
- 5 tarefas só com teclado (audio.spec.ts:391, desktop): verde.
Leitores de tela (NVDA/VoiceOver) seguem sem medição automatizável aqui.
