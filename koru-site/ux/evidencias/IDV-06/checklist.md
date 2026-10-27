# IDV-06 · checklist das 8 ilustrações (P1, 2026-10-27)

Arquivos: `koru-viewer/public/ilustracoes/{inicio,livro,contos,mundo,vazio,nao-encontrado,manutencao,entrar}.svg`.
Prancha: `ilustracoes-640.png`. Medidas: `kmeans-contorno.json` (k-means k=12 em Lab, clusters > 1% da área; contorno medido com os preenchimentos trocados por branco, quantis 10/30/50/70/90 das larguras de traço em px CSS).

| Item | inicio | livro | contos | mundo | vazio | nao-encontrado | manutencao | entrar |
|---|---|---|---|---|---|---|---|---|
| E1 contorno preto único 2px (`vector-effect: non-scaling-stroke`) | sim | sim | sim | sim | sim | sim | sim | sim |
| E2 só cor chapada da paleta, sem gradiente nem textura | sim | sim | sim | sim | sim | sim | sim | sim |
| E3 uma face branca para volume | dorso | topo e páginas | brilho das pedras | copas | dorso | topo da placa | dorso | batente |
| E4 sombra de chão preta deslocada para baixo-direita | sim | sim | sim | sim | sim | sim | sim | sim |
| E5 perspectiva 3/4, cantos arredondados | sim | sim | sim | sim | sim | sim | sim | sim |
| M1 quadrúpedes com chifres, sem mãos | sim | n/a | n/a | sim | sim | sim | sim | sim |
| M2 contato pela testa ou pelo focinho | testa | n/a | n/a | n/a | focinho | n/a | n/a | n/a |
| M3 luz desce do teto do Akwu; Bomi Veh como mancha horizontal | sim | sim | sim | sim | sim | sim | sim (luz apagada, cinza) | sim |
| M4 Oruku nunca desenhado (só a cor azul na pedra dele em "contos") | sim | sim | sim | sim | sim | sim | sim | sim |

Pixels (clusters > 1% a ΔE ≥ 6 da paleta):
- mobile 354px, DPR 3: 0 em 8/8;
- desktop 640px, DPR 2: 0 em 7/8 (livro: 1 cluster de 1,1%, antisserrilhado de traço sobre sólido, ΔE 13,9);
- desktop 640px, DPR 1: 0 em 5/8 (livro, contos, entrar: clusters de 1,2–2,2% de cinza de antisserrilhado do traço).

Contorno: mediana 2,00px em todas; quantis 10–70% entre 1,98 e 2,24px; o quantil 90% chega a 2,3–3,6px só onde dois traços se encostam (junções).

Pendente: aprovação da autora por ilustração (BACKLOG P1, passo 5).
