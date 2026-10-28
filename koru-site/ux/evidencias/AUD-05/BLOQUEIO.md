# AUD-05 · bloqueio parcial (faixas publicadas)

Data: 2026-10-28 · frente leitura-audio, ciclo 1.

Nenhuma obra tem narração real: em produção aparece "Áudio em breve" (decisão travada, sem áudio
inventado). "100% das faixas publicadas com mapa" é vazio em produção (0 faixas).

O mecanismo foi medido com a faixa de demonstração (KORU_OFFLINE, `next dev` porta 3311, 5 s por parágrafo):
- destaque correto (±1) em 20/20 instantes, 0 roubos de foco, 0 parágrafos com opacidade < 1
  (`sincronia-chromium-390.json`, `sincronia-chromium-1440.json`);
- "Ouvir daqui" em ≤ 2 toques a ±1 parágrafo do visível; Ouvir simples começa no ponto de leitura;
- rolagem manual desliga o acompanhamento, "Voltar à voz" religa, pausar rola até a voz;
- destaque sem o modo imersivo (`c1-dev-audio-*.txt`: 7/7 verdes em 390 e 1440).
- mapa p-N válido em 34/34 obras (`mapa-publicacao.txt`).

Falta: narração real publicada para medir em build de produção (20 instantes em 3 faixas reais).
