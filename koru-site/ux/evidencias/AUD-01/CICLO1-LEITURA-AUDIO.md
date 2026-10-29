# AUD-01 · ciclo 1 (frente leitura-audio) · 2026-10-28

Execução verde em produção (`next build` + `next start`, porta 3420), chromium-390 e chromium-1440:
`c1-next-start-audio-spec-chromium-390-1440.log` → audio.spec.ts + lei05-com-audio.spec.ts: **29 passed, 0 falhas**
(3 skips por desenho: teclado físico só no desktop; fim de faixa e MOB-02 só no mobile).
Inclui audio.spec.ts:48 (1 toque, mini-player ≤ 64px, ≤ 4 controles, segue no Próximo e na ficha, Media Session),
sem áudio (0 Ouvir), 404 (erro em português), rede lenta (carregando) e player fora do first-load.

Como há áudio em produção sem narração real: `KORU_AUDIO_DEMO_E2E=1` liga a faixa de demonstração
SÓ num build local de medição (`lib/audio/faixa.ts → demoDeAudio()`; nunca com `VERCEL` definido).
O site publicado continua sem áudio inventado ("Áudio em breve").

Defeito real corrigido: o `<audio>` vinha com o AudioRoot, baixado à parte (PERF-03). Um toque em
"Ouvir" antes de esse chunk chegar caía no vazio (`tocar()` saía sem elemento): botão Ouvir morto.
Era a causa dos vermelhos intermitentes (404, rede lenta, destaque). Agora a store cria o único
`<audio preload="none">` no primeiro uso (`garantirElemento`, dentro do próprio gesto) e o AudioRoot
só liga Media Session, navegação e mini-player.

Mobile na leitura: o mini-player funde-se ao Sumário (ver LEI-05): play/pausa + "Sumário"; o player
completo (trilho, −15/+15 s, velocidade, imersivo) fica no topo do sheet (`c1-390-sumario-com-player.png`).
Fora da leitura (ex.: ficha da personagem), o mini-player mantém os 4 controles.
