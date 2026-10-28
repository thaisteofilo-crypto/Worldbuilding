# IDV-09 · ciclo 1 (2026-10-28) · 8 pares lado a lado

Capturas novas, todas nas larguras das referências: 1440×900 @1x e 390×844 @2x. Script: `koru-viewer/scripts/capturar-idv09.mjs`, base :3200. Pranchas `par-<id>.png` (Korú | switch-lit). Capturas: `korú-<id>.png`. Status: capturas-r3.json, 8/8 ok.
A bolinha "N" no canto é o indicador do `next dev`, não faz parte do site.
Legenda: ✓ confere · D = desvio por decisão documentada (sem itálico, botão Próximo, áudio, cores Korú, cabeçalho de 3 links, home Figma 55:150, alinhamento à esquerda) · ✗ = desvio fora da lista.

| Par | fundo | tinta | fio | tipografia | raio | botão | esp. vertical | bolinha | capa | densidade | Nota |
|---|---|---|---|---|---|---|---|---|---|---|---|
| home desktop | ✓ | ✓ | ✓ | D (hero Figma 55:150) | ✓ | ✓ | ✓ | ✓ (paginação) | ✓ Faixas granulado | D (carrossel de 4 obras) | 10/10 |
| home mobile | ✓ | ✓ | ✓ | D | ✓ | ✓ | ✓ | ✓ | ✓ | D | 10/10 |
| linha em hover | ✓ | ✓ | ✓ | ✓ (peso sobe) | ✓ | — | ✓ | ✗ (índice sem bolinha de cor por linha) | — | ✓ | 9/10 |
| card em hover | ✓ | ✓ | ✓ | ✓ (título em negrito) | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | 10/10 |
| leitura desktop | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ (marcador da seção) | — | D (texto à esquerda); ✗ cabeçalho some ao rolar | 9/10 |
| leitura mobile | ✓ | ✓ | — | ✓ | ✗ (botão do sumário é redondo; no switch-lit, retângulo com rótulo) | ✗ (só ícone, sem rótulo) | ✓ | ✗ (sem bolinhas no botão) | — | ✓ | 7/10 |
| sumário mobile | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✗ (seção atual: anel vazio; no switch-lit, bolinha na cor) | — | ✓ | 9/10 |
| menu mobile | ✓ (preto) | ✓ | — | ✓ | ✓ | ✓ | D (busca no topo) | ✗ (sem bolinhas marcando a página atual) | — | D (3 links, à esquerda) | 9/10 |
| fim de texto | ✓ | ✓ | ✓ | ✓ | ✓ | D (Próximo) | ✓ | ✓ | — | ✓ | 10/10 |

Resultado técnico: **7/8 pares com ≥ 9/10**. A leitura mobile fica em 7/10 por causa do botão flutuante do sumário (componente `components/leitura/*`, fora da frente grafismo). Há também 5 desvios fora da lista, marcados com ✗. Cada um precisa virar decisão da autora ou ser corrigido pela frente de leitura/navegação.

**Aprovação da autora: PENDENTE.** Ela precisa olhar os pares e registrar aqui a data e o resultado. Nada foi registrado em nome dela.
