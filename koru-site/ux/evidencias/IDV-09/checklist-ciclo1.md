# IDV-09 · ciclo 1, revisão b (2026-10-28) · 8 pares lado a lado

Capturas refeitas depois das correções, nas larguras das referências: 1440×900 @1x e 390×844 @2x. Script: `koru-viewer/scripts/capturar-idv09.mjs`, base: build de medição `.next/grafismo-social` em :3427 (o dev :3200 respondia 500 na hora). Pranchas `par-<id>.png` (Korú | switch-lit). Capturas: `korú-<id>.png`. Status: capturas-r3.json, 9/9 ok.
Teste automático dos traços corrigidos: `koru-viewer/tests/e2e/grafismo/idv09-paridade.spec.ts` (chromium-390: 4/4 passaram).
Legenda: ✓ confere · D = desvio por decisão documentada (sem itálico, botão Próximo, áudio, cores Korú, cabeçalho de 3 links, home Figma 55:150, alinhamento à esquerda) · ✗ = desvio fora da lista.

## O que mudou desde a revisão a

| Desvio ✗ da revisão a | Correção | Onde |
|---|---|---|
| Índice da home sem bolinha de cor por linha | Par de bolinhas na cor da obra em cada linha, como a coluna de autores do switch-lit | `components/home/comece-por-aqui.tsx` |
| Botão do sumário redondo, só ícone | Retângulo de 48px, raio 6, fio ink, rótulo "Sumário" visível e bolinha da cor da obra | `components/leitura/botao-sumario.tsx`, usado em `sumario-tardio.tsx` e `sumario-sheet.tsx` |
| Seção atual do sumário com anel vazio | A bolinha recebe a cor da obra direto (`corDaObra`), porque `--cor-obra` não chega ao sheet em portal | `components/leitura/sumario.tsx`, `lib/characters.ts` |
| Menu mobile sem bolinha da página atual | A bolinha já existia. A captura abria o menu na home, que não é item do menu. A referência abre o menu em Library, então a captura agora abre em Contos | `scripts/capturar-idv09.mjs` |
| Cabeçalho some ao rolar na leitura desktop | A captura pegava o meio do gesto de descer (LEI-06 manda esconder). Agora a captura desce e volta 120px, que é o estado de repouso da referência. O cabeçalho volta | `scripts/capturar-idv09.mjs` |

## Checklist

| Par | fundo | tinta | fio | tipografia | raio | botão | esp. vertical | bolinha | capa | densidade | Nota |
|---|---|---|---|---|---|---|---|---|---|---|---|
| home desktop | ✓ | ✓ | ✓ | D (hero Figma 55:150) | ✓ | ✓ | ✓ | ✓ (paginação) | ✓ Faixas granulado | D (carrossel de 4 obras) | 10/10 |
| home mobile | ✓ | ✓ | ✓ | D | ✓ | ✓ | ✓ | ✓ | ✓ | D | 10/10 |
| linha em hover | ✓ | ✓ | ✓ | ✓ | ✓ | — | ✓ | ✓ (par de bolinhas por linha) | — | ✓ | 10/10 |
| card em hover | ✓ | ✓ | ✓ | ✓ (título em negrito) | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | 10/10 |
| leitura desktop | ✓ | ✓ | ✓ (cabeçalho à vista) | ✓ | ✓ | ✗ (flutuante redondo de conversa) | ✓ | ✓ | — | D (texto à esquerda) | 9/10 |
| leitura mobile | ✓ | ✓ | ✓ | ✓ | ✓ (Sumário retangular) | ✗ (flutuante redondo de conversa acima do Sumário) | ✓ | ✓ (bolinha no Sumário) | — | ✓ | 9/10 |
| sumário mobile | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ (bolinha cheia na cor da obra) | — | ✓ | 10/10 |
| menu mobile | ✓ (preto) | ✓ | — | ✓ | ✓ | ✓ | D (busca no topo) | ✓ (bolinha na página atual) | — | D (3 links, à esquerda) | 10/10 |
| fim de texto | ✓ | ✓ | ✓ | ✓ | ✓ | D (Próximo) | ✓ | ✓ | — | ✓ | 10/10 |

Resultado técnico: **8/8 pares com ≥ 9/10.** Resta **1 desvio fora da lista**: o flutuante "Conversar sobre este texto" (`components/chat/chat-leitura`, montado em `components/leitura/cromo-leitura.tsx`, commit 30cbe84). Ele também viola LEI-05 e MUN-05 ("0 chats flutuantes"). É da frente leitura-audio/mundo, fora da área grafismo-social, e por isso não foi removido aqui. Ele também põe o Radix Dialog na primeira carga: `tests/e2e/orcamento/js-tardio.spec.ts` falha em `/`, contos, livro e bíblia, e isso não vem desta mudança.

**Aprovação da autora: PENDENTE** (ver BLOQUEIO.md). Nada foi registrado em nome dela.
