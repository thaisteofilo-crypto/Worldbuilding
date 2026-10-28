# IDV-05 · ciclo 1 grafismo (2026-10-28)

Série Faixas (`lib/grafismo/faixas.ts`), 44 chaves do catálogo.

| Item da definição de 9/10 | Resultado | Evidência |
|---|---|---|
| (a) 0 capas granuladas/placeholders | sem regressão nesta rodada (ver notas-r2) | notas-r2.md |
| (b) Doppler/Faixas único por card, por hash | 44/44 hashes distintos (hash agora cobre cores + todas as formas) | teste-grafismo.json |
| Mesmo slug = mesma peça | 44/44 SVG idênticos em 3 processos separados (sha256) | teste-grafismo.json |
| ΔE médio ≥ 10 entre todos os pares | 946 pares, mínimo 11,49, médio 27,98, 0 abaixo de 10 | delta-e.json |
| (c) fidelidade aos 8 modelos Doppler | REVOGADO pela autora em 2026-10-28 (estrutura passou a ser Faixas; topo de 07). Substituído por conformidade: 6/6 estilos no catálogo, cor só no triângulo A–B–papel (desvio máx. ≤ 3/255), fundo mist-100 (lum. ≥ 0,7), sem preto | teste-grafismo.json |
| (e) SVG ≤ 60 KB, sem JS no cliente | maior 9,7 KB; o cliente só recebe `<img>` da rota estática | teste-grafismo.json |
| (g) grão sobre 100% | feTurbulence em 44/44 (next/og usa tile grao.png) | teste-grafismo.json |
| Revisão lado a lado com a autora | **PENDENTE** – prancha pronta: folha-catalogo-ciclo1.png. Nada registrado em nome dela. | — |

Mudança: 8 chaves com semente fixa (`SEMENTES_CATALOGO`, gerada por `scripts/buscar-sementes.mts`) para tirar os pares da mesma seção abaixo de ΔE 10 (bíblia 02×08 era 3,59; livro 02×08, 5,66). `VERSAO_GRAFISMO` 7 e `VERSAO_LAYOUT` 9 invalidam o cache.
Reproduzir: `npm run test:grafismo` (jiti; sai com 1 se falhar). `fidelidade-pixelmatch.txt` é histórico (Doppler).
