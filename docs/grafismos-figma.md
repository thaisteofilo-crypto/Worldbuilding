# Grafismos Korú e Thais 2.0 no Figma

Como os grafismos são produzidos, onde ficam e as regras de cor. Vale para novas levas.

## Onde ficam

- Arquivo: https://www.figma.com/design/DNxdEcRHKiVkWILOLhoQno/Thais---Kor%C3%BA (fileKey `DNxdEcRHKiVkWILOLhoQno`)
- Página **Grafismos**, dois quadros com auto-layout vertical:
  - **Korú — Grafismos** (`4:90`), em (0,0)
  - **Thais 2.0 — Grafismos** (`5:114`), sempre logo abaixo: `y = korú.y + korú.height + 120`
- Cada quadro tem linhas (`linha`, `linha 2`, `linha 3`...), auto-layout horizontal, 4 peças por linha, vão de 64.
- Cada peça é uma coluna com rótulo (texto clonado do rótulo existente) e um **componente 800×800** com fundo `base/paper` e `clipsContent`.
- Nome do componente: `Korú/NN Nome` ou `Thais 2.0/NN Nome`. Numeração contínua (01–44 hoje).

## Peças atuais

| Linha | Korú | Thais 2.0 |
|---|---|---|
| 1 | 01 Luz do teto, 02 Doppler, 03 Eco horizontal, 04 Arco Temiku | 01 Rede, 02 Curva, 03 Barras, 04 Pontos |
| 2 | 05 Cinco estados, 06 Passagem presa, 07 Ariku, 08 Memória que se desfaz | 05 Fluxo, 06 Medidor, 07 Faixas, 08 Dispersão |
| 3 | 09 Pulso do Bomi Veh, 10 Frequência, 11 Limiar, 12 Nós de memória | 09 Colunas, 10 Anel, 11 Progresso, 12 Calor |
| 4 (frios + quentes) | 13 Maré fria, 14 Azul-frio, 15 Oru do teto, 16 Calor do teto | 13 Área fria, 14 Rosca fria, 15 Pilha quente, 16 Pulso quente |
| 5 (misturados + gráficos) | 17 Encontro, 18 Espectro, 19 Linhas do ciclo, 20 Anéis do ano | 17 Comparação, 18 Dispersão mista, 19 Termômetro, 20 Matriz |
| 6 | 21 Véu lilás, 22 Sedimento, 23 Constelação de Ubomi, 24 Radar dos acordos | 21 Funil, 22 Bolhas, 23 Linha do tempo, 24 Barras divergentes |
| 7 | 25 Ondas de Temiku, 26 Degraus da luz, 27 Fio frio, 28 Brasa | 25 Indicadores, 26 Pizza quente, 27 Ondas frias, 28 Cronograma |
| 8 | 29 Ciclo Oru e Temu, 30 Estados do Bomi Veh, 31 Rosca das luzes, 32 Indicadores do Akwu | 29 Área empilhada, 30 Histograma, 31 Anéis de progresso, 32 Waffle |
| 9 | 33 Equilíbrio de Temiku, 34 Luz por mês, 35 Azuri e Onkweri, 36 Memória por ciclo | 33 Fluxo, 34 Intervalos, 35 Calendário de calor, 36 Pirulitos |
| 10 | 37 Três luzes, 38 Fluxo da memória, 39 Frequência sem receptor, 40 Luz e memória | 37 Mapa de blocos, 38 Projeção, 39 Raios, 40 Inclinação |
| 11 | 41 Luz por Akwu, 42 Cem Ubomi-chi, 43 Acordos respeitados, 44 Peso dos 13 acordos | 41 Barras 100%, 42 Degraus, 43 Antes e depois, 44 Velocímetro |

**Direção (feedback da Thais):** Korú também é gráfico com informação (eixos, legenda, rótulos, dados do mundo), não grafismo abstrato. As versões abstratas reprovadas (29–44 antigas, 22 Sedimento e 23 Constelação antigos) estão arquivadas no quadro **Korú — descartados** (`29:2`), à direita do quadro Korú. Dados e textos das peças são provisórios.

### Prontos para virar código (DS / muundo)

As peças são feitas só com o que um SVG tem: retângulo, elipse, arco, caminho, degradê linear ou radial, desfoque e opacidade. Os desenhos aleatórios usam semente fixa, nunca `Math.random`, como o `graphic.tsx` da muundo. Para portar, cada cor vira variável CSS do tema e o `glow` vira `filter: blur()` numa cópia atrás, com 40% de opacidade.

Famílias de temperatura: **frio** = `calendario/ago`, `jan`, `abr`, `mai`; **quente** = `destaque/*` + `calendario/set`, `out`; **misturado** = frio de um lado, quente do outro (ago × laranja é o par principal). Peças de gráfico usam grade tracejada `base/ink` 15%, rótulos em Geist Mono 13 e legenda com quadradinhos de 10px.

## Referências visuais (estilo)

Colunas desfocadas sobre curva com pontos; faixas verticais em degradê com cartão; pílulas com brilho ligadas por curvas tracejadas e nós quadrados; medidor em arco com número grande em mono. Korú respeita a bíblia (luz vem do teto, Bomi Veh é eco horizontal, nunca de baixo para cima).

## Cores: só variáveis da coleção "Korú DS"

| Grupo | Variáveis |
|---|---|
| `calendario/*` | jan #9EC4BA, fev #B5373A, mar #E0563B, abr #B3A0C8, mai #1E8B45, jun #EADFD0, jul #A8977F, ago #0B86BF, set #C27F2E, out #DCD77F, nov #7D6058, dez #D99C97 |
| `base/*` | paper #F6F0E4, ink #2A2420, mist-50 #F0E8DA, mist-100 #EADFD0, mist-200 #DCCDB9 |
| `destaque/*` | rosa #D47C87, amarelo #E2BC5A, laranja #D9733F, vermelho #B93A35 |

- Os destaques dão contraste, mas no tom terroso do DS. A primeira versão (#F0619A, #F5C518, #F26B1D, #D7261E) foi reprovada por saturação excessiva. Não usar cores vivas fora da paleta.
- Semântica Korú: Oru = `calendario/set`, Temu = `calendario/abr`, Bomi Veh = `dez`, solidificado = `nov`, azul-frio = `jan`, cinza permanente = `base/mist-200`.
- Cinza/preto sempre `base/ink` com opacidade, nunca hex solto.

### Armadilha: degradê com transparência

Ligar uma parada de degradê a uma variável faz o Figma forçar o alfa dela para 1. Regra:

- Parada opaca (alfa 1): ligar à variável (`boundVariables.color`).
- Parada com alfa < 1: deixar **solta**, com o hex da variável e o alfa desejado.
- Ao mudar o valor de uma variável, atualizar à mão as paradas soltas com o hex antigo.
- Os 16 grafismos das linhas 1 e 2 ainda estão com todas as paradas ligadas (alfa 1) desde a troca para o DS; pendente restaurar o esfumado.

### Armadilha: sólido ligado perde a opacidade

`setBoundVariableForPaint({...,opacity:0.3},'color',v)` devolve 0.3, mas ao aplicar em `fills`/`strokes` o Figma grava 1. Regra:

- Opacidade 1: sólido ligado à variável.
- Opacidade < 1: sólido **solto** com o hex da variável e a opacidade, ou ligado com `opacity` no nó.
- As linhas 8–11 de Korú e as peças 22 e 23 já foram refeitas com a regra. As demais peças antigas ainda têm grade, rótulos suaves e bolhas com opacidade 1 (revisar).

## Glow: sempre um pouquinho

Pedido fixo da Thais: todo grafismo leva um glow sutil. Regra aplicada em todas as peças desde a linha 3:

- Todo elemento colorido sem desfoque ganha uma cópia logo atrás, chamada `glow`.
- A cópia tem `LAYER_BLUR` com raio de metade do menor lado, limitado entre 8 e 22, e opacidade de 40% da original.
- Texto e elementos em ink, paper ou mist ficam sem glow. Os elementos que já têm desfoque (`brilho`, colunas desfocadas) também.
- O efeito é discreto: borda que brilha de leve, não halo forte. Peças com destaque (coluna, pílula, ponto final) podem ter um `brilho` maior, como já existe.
- Em peça nova, rodar o mesmo passo no fim. Antes, remover os `glow` antigos, para o script poder rodar de novo sem duplicar.

## Técnica (Figma MCP, `use_figma`)

- Sessão: `create_session` com o fileKey; skills `resource:figma-use,resource:figma-generate-design`.
- Sólido ligado: `figma.variables.setBoundVariableForPaint(paint,'color',variável)`.
- Degradê vertical: `gradientTransform [[0,1,0],[-1,0,1]]`; horizontal: identidade; radial: `GRADIENT_RADIAL` com identidade.
- Desfoque: `effects=[{type:'LAYER_BLUR',blurType:'NORMAL',radius,visible:true}]`. Brilho = cópia da forma atrás, desfoque 20–30, opacidade 0,3–0,7.
- Curvas e tracejados: `createNodeFromSvg` com SVG 800×800 e `path`, depois troca o stroke por variável e `dashPattern`. Curva suave por Catmull-Rom.
- Arcos: `arcData {startingAngle, endingAngle, innerRadius}` (começa em −π/2).
- Fontes: Hanken Grotesk Regular/Medium (texto), Geist Mono Light (números).
- Scripts idempotentes: antes de criar uma linha, remover a `linha N` existente do mesmo nome.
- Conferir sempre com `screenshot` de cada linha.

## Texto dentro das peças

Provisório (pílulas, porcentagens, "Luz Limiar"). Seguir regras globais: sem viúva/órfã, headline sem ponto final, descrição com ponto final.
