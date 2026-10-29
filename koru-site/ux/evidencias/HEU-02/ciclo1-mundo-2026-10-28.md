# HEU-02 · frente mundo · ciclo 1 (2026-10-28, base 3489626)

Vazio de /mundo (mock)
- Mock: `KORU_MOCK_MUNDO_VAZIO=1` (só fora de produção) em app/(viewer)/mundo/page.tsx trata regras, personagens e Bíblia como não publicados.
- No vazio a página mostra só o EstadoVazio (grafismo do slot, 1 frase, 1 ação "Ler o Livro"); somem "Por onde começar", a busca e o bloco de fim com 3 links.
- Teste: tests/e2e/mundo/heu02-vazio.spec.ts (1 `<p>`, 1 ação → /livro/01, 0 spinners, texto à esquerda, axe sem violação grave em main). Verde em chromium-390 e chromium-1440.
- Capturas: mundo-vazio-chromium-390.png, mundo-vazio-chromium-1440.png.

Manutenção nas 3 rotas
- Servidor próprio sem KORU_OFFLINE e com KORU_MANUTENCAO=1 (porta 3471, distDir .next/mundo). curl /mundo → 307 para /manutencao.
- Teste: tests/e2e/mundo/heu02-manutencao.spec.ts abre /, /mundo e /contos/amara: as 3 terminam em /manutencao com 200, h1 "manutenção", h2 "Estes textos continuam abertos", > 3 links, h1 ≥ 16px sem itálico, 0 spinners, axe sem violação grave. 6/6 verde (chromium-390 e 1440).
- Capturas: manutencao-via-{home,mundo,conto}-chromium-{390,1440}.png.

Como reproduzir: comandos no cabeçalho de cada spec (pulam sem HEU02_VAZIO=1 / HEU02_MANUTENCAO=1).
