# HEU-02 · ciclo 1 (2026-10-28)

- matriz.json / matriz.md regeradas com tests/e2e/navegacao/heu02-matriz.mjs contra next dev próprio (porta 3461, para incluir o admin): sem Galeria, com /mundo (loading.tsx próprio, error.tsx herdado de (viewer), /mundo/xyz → 404). CLS máximo 0,014 (< 0,05).
- /personagens/xyz respondia 200 (o ?de= da ficha tornava a página dinâmica e o loading.tsx fazia stream antes do notFound). Agora a ficha é estática (o ?de= é lido no cliente em components/lore/voltar-ao-texto.tsx) e responde 404 de verdade; tests/e2e/navegacao/status-404.spec.ts verde em 390 e 1440.
- medida-chromium-390/1440.json + mundo-carregando-*.png: navegação para /mundo com o RSC e o prefetch segurados 3 s: 0 spinners, 0 tela em branco (a página anterior continua até o conteúdo chegar), CLS 0 na troca. Observação: com /mundo estático o Next mantém a tela anterior em vez de mostrar o SkeletonMundo; o skeleton aparece em carga dinâmica.
- Vazio de /mundo (EstadoVazio quando nada está publicado, app/(viewer)/mundo/page.tsx:170) não foi capturado neste ciclo: exige despublicar tudo.
