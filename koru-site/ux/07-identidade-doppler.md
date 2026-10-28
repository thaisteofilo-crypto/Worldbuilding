# Grafismo · Série Doppler no Korú

> **ATUALIZAÇÃO 2026-10-28 (série Faixas, prevalece sobre a emenda abaixo no que toca à estrutura):** a estrutura **não é mais o Doppler**. O grafismo é a série **Faixas** (`lib/grafismo/faixas.ts`, `gerarGrafismo`), com seis estilos tirados das referências da autora: **tijolos, colunas, cortina, barras, faixas e escada**. O estilo e a variação saem do hash da chave. Continuam valendo cor só do par A→B (`coresDe`, mais o papel como terceira parada), fundo claro, grão por cima e cobertura da área inteira. Nos PNG do `next/og` o grão entra como tile `public/grafismos/grao.png` (`scripts/gerar-grao.mjs`), porque Satori/resvg não aplicam `feTurbulence`. Helpers comuns em `lib/grafismo/base.ts`; `doppler.ts` foi removido. As menções a "listras", "modelos 1–8" e SVGs Doppler abaixo são histórico.
>
> **EMENDA 2026-10-28 (decisão da autora, prevalece sobre tudo abaixo):** do Doppler fica **só a estrutura** (as formas de listras dos 8 modelos). As **cores voltam a ser as da marca**, as de "Fundações" no Figma (página `20:2`, frame `20:86`), e o grafismo agora tem **degradê**.
>
> - **Preenchimento:** um degradê linear nas listras, da cor A (a mais clara, no topo, porque a luz vem do teto) até a cor B do par `capa` da obra em `lib/characters.ts` (`CORES_PERSONAGEM[slug].capa`). As obras que não são personagem usam pares da paleta Korú/Ilustração de Fundações.
> - **Fundo:** sempre **claro**, `paper #F9F9F7` ou `mist-50/100`. **Nunca fundo escuro ou preto.** Quando a cor A for clara demais sobre o papel, use fundo `mist-100` ou escureça o fim do degradê, mantendo as listras legíveis.
> - **Ruído/grão do switch-lit:** continua por cima, como na regra (g).
> - **Tamanho (ajuste 2026-10-28):** o grafismo **ocupa toda a área destinada a ele**, como faziam as capas anteriores, de ponta a ponta no espaço da capa do card, da abertura, do player ou do template. Use object-fit cover, sem moldura nem respiro interno, com o raio do componente. Quem define essa área são as margens dos componentes base.
> - **Cores:** use **as mesmas combinações** de par A/B que as capas anteriores usavam (`capa` em `lib/characters.ts`). Não invente pares novos.
> - **Variação única por card:** mantida.
> - **Tokens `dp-*`:** saem da UI. A bolinha de personagem e os rótulos voltam às cores da marca. Para descobrir a cor original de cada bolinha antes do pacote A, consulte o histórico do git.
> - As cores "da série" e o "bloco preto" descritos abaixo estão **revogados**. Os SVGs oficiais servem só como referência de forma.

Decisão da autora em 2026-10-27: os grafismos do Korú usam **a mesma estrutura e as mesmas cores** da "R-F — Série Doppler" (Figma `NIqrlNgrPYfFQeNfPvuDJO`, node `25:60`). O site continua com a base switch-lit: papel claro, tinta preta, tipografia de `05`. O Doppler entra sempre como **bloco preto com listras na cor da série**.

O grafismo Doppler substitui a capa granulada (IDV-05) em todos os lugares: cards, aberturas, player de áudio, OG e templates sociais.

## Arquivos

Os 16 SVGs oficiais, exportados do Figma, ficam em `koru-viewer/public/grafismos/doppler/`. São 8 modelos, cada um nas cores `-branco` e `-cor`, com viewBox de 256,339, fundo preto e um único path "Listras". Não redesenhe esses arquivos, não extraia paths deles nem os substitua. Use os SVGs como estão.

| Modelo | Arquivo | Construção | Cor da série |
|---|---|---|---|
| 01 | `01-esfera-dipolar` | dois focos de anéis Doppler em XOR dentro de um disco | salmão `#DC625E` → marrom `#872526` (radial) |
| 02 | `02-lente-horizontal` | 22 listras verticais com espessura modulada, ponto e anel no centro | ocre `#D6A461` |
| 03 | `03-losango` | 20 listras horizontais, faixa central lisa, lentes encadeadas | amarelo `#FBDD7A` |
| 04 | `04-x-xadrez` | 22 listras verticais em XOR com anéis, X em xadrez | coral `#F87C56` |
| 05 | `05-funil-de-ondas` | 22 listras horizontais em XOR com anéis Doppler, funil em V | ocre `#D6A461` → céu `#BFE3ED` (vertical) |
| 06 | `06-ampulheta` | 24 listras com deslocamento hiperbólico, lente central | sálvia `#79876D` → floresta `#3E695C` (radial) |
| 07 | `07-ondulacao-central` | 22 listras deslocadas por ondas circulares, ponto central | rosa `#F4C3CC` |
| 08 | `08-ondas-deslocadas` | 20 listras, V superior e ondas que crescem para baixo | rosa `#F4C3CC` → ameixa `#8B355F` (vertical) |

## Tokens de cor (adicionar ao `@theme`)

As cores do grafismo são exatas, nunca alteradas. Já o texto, quando colocado sobre essas cores ou ao lado delas, segue a regra de contraste ≥7:1 (A11Y), conforme a tabela abaixo.

| Token | Hex | Contraste sobre preto | Texto sobre preto (≥7:1) | Texto sobre papel `#F9F9F7` (≥7:1) |
|---|---|---|---|---|
| `--color-dp-salmao` | `#DC625E` | 5,95 | `#E17875` | `#883D3A` |
| `--color-dp-marrom` | `#872526` | 2,32 | `#BE898A` | `#872526` |
| `--color-dp-ocre` | `#D6A461` | 9,34 | `#D6A461` | `#674F2F` |
| `--color-dp-amarelo` | `#FBDD7A` | 15,73 | `#FBDD7A` | preto |
| `--color-dp-coral` | `#F87C56` | 8,01 | `#F87C56` | `#81402D` |
| `--color-dp-ceu` | `#BFE3ED` | 15,43 | `#BFE3ED` | preto |
| `--color-dp-salvia` | `#79876D` | 5,50 | `#8E9A84` | `#4D5646` |
| `--color-dp-floresta` | `#3E695C` | 3,38 | `#809C93` | `#375C51` |
| `--color-dp-rosa` | `#F4C3CC` | 13,52 | `#F4C3CC` | preto |
| `--color-dp-ameixa` | `#8B355F` | 2,77 | `#BC8AA2` | `#8B355F` |
| `--color-dp-fundo` | `#000000` | — | — | — |

Regras:
1. O grafismo fica sempre sobre preto puro.
2. Texto em cor sobre preto usa a coluna "texto sobre preto".
3. Sobre papel, o texto padrão é preto. A cor da obra só aparece em detalhe (bolinha, fio) ou na coluna "texto sobre papel".
4. As cores de personagem e de Korú definidas na P0 (`coral`, `pinho`, `oru`, `temu` etc.) saem do grafismo. Para qualquer cor de obra, a fonte única passa a ser a paleta Doppler acima. `lib/characters.ts` mapeia cada obra para um modelo e uma cor.

## Mapa obra → modelo

O mapeamento é determinístico e guardado em `lib/characters.ts` / `lib/grafismo.ts`. A sugestão abaixo segue o sentido do mundo, mas o dono do pacote pode refinar desde que documente a escolha.

- **Temiku:** 01 esfera dipolar. Dois focos, Amara e Oruku, e uma origem de evento.
- **Amara:** 05 funil de ondas. Ocre que vira céu frio, a dissolução azul-fria.
- **Oruku:** 01 na variante `-branco`. Ele nunca aparece com cor: só rastro e frequência.
- **Beku:** 03 losango, em amarelo.
- **Obaru:** 06 ampulheta, em sálvia e floresta, como a densidade solidificada.
- **Kemdi:** 07 ondulação central, em rosa.
- **Temi:** 08 ondas deslocadas. Nômade, ondas que se deslocam.
- **Orike:** 02 lente horizontal, em ocre.
- **Kairo:** 04 X xadrez, em coral. É o sinal de Era VI.
- **Livro:** cap. I a XII e epílogo percorrem os modelos 01 a 08 em ordem e recomeçam. O epílogo usa o 08.
- **Bíblia:** as partes 00 a 08 usam a variante `-branco` do modelo de mesmo índice (ciclo), porque a bíblia é documento técnico, em linha branca.
- **Mundo:** 05.

## Estrutura do cartaz (templates sociais e OG)

O cartaz replica o "RF · Cartaz Doppler" (node `25:100`). O original tem 538×761, proporção ~1:1,414, e o layout é escalado para cada formato.

- O fundo é preto.
- O grafismo fica no canto superior esquerdo e ocupa cerca de 65% da largura, sangrando levemente da borda (−0,8%).
- O título vem em caixa alta, numa linha, em cor de texto sobre preto. A fonte é a display da identidade, peso regular e grande (cerca de 9% da largura).
- O subtítulo tem até 2 linhas, na mesma cor, em corpo menor (cerca de 3,4% da largura). Nos templates, é a frase ou trecho do Korú.
- O rodapé leva à esquerda "Korú · {obra}". À direita vão um dado curto (por exemplo "Cap. III" ou "12 min") e dois círculos de contorno: um com o símbolo e outro com a numeração "n/8" ou "n/13".
- Formatos: 1080×1350 (retrato, o padrão), 1080×1080, 1080×1920 (story) e 1200×630 (OG). No story e no OG o grafismo e o texto se reorganizam, mas mantêm a mesma hierarquia.

## Uso no site

- **Card de obra:** bloco preto quadrado com o Doppler da obra e o título abaixo, em preto sobre papel. Na home, no índice do livro, nos contos e no Mundo.
- **Abertura de capítulo ou conto:** faixa preta com o Doppler. O texto da obra continua sobre papel claro.
- **Player de áudio:** miniatura do Doppler da obra.
- **Movimento opcional:** deslocamento lento do padrão (por exemplo, transform de 2–4px em loop ou leve rotação de fase) quando o áudio toca. Desligado com `prefers-reduced-motion`.
- **Acessibilidade:** o grafismo é decorativo (`alt=""`, `aria-hidden`). O título da obra sempre aparece em texto real fora do grafismo.
- **Espaços para imagem (IDV-06)** continuam existindo. Na ausência de imagem, o placeholder pode ser o Doppler da seção em vez de um fundo neutro.

## Variações · um grafismo por card (pedido da autora, 2026-10-27)

Cada card do site recebe um grafismo **único**, da mesma família Doppler. Os 16 SVGs oficiais servem de referência visual e de teste de fidelidade. Em produção, os grafismos saem de um **gerador procedural**: `lib/grafismo/doppler.ts`, renderizado no servidor como SVG inline ou como rota `app/grafismo/[slug]/route.ts` com cache imutável.

O gerador:
- **Modelos:** implementa os 8 modelos com os parâmetros da construção descrita no Figma (tabela acima e descrições dos componentes `25:66`–`25:96`), ou seja, número de listras, período, λ, β, focos, XOR com anéis, envelopes e rupturas.
- **Saída:** cada listra é uma forma fechada, numa grade de 400×400 com fundo preto.
- **Variação:** recebe `slug` e gera, de forma determinística, sem `Math.random` (hash do slug como semente), uma variação dentro de faixas que preservam o caráter do modelo:
  - posição dos focos (±15%);
  - número de listras (16–26);
  - período e λ (±20%);
  - β entre 0,3 e 0,7;
  - orientação (0°/90°, espelhamentos);
  - escala do envelope;
  - deslocamento de fase.
- **Cor:** escolhe a cor entre as 8 combinações oficiais da série (sólidas e gradientes OKLab, exatamente os hex da tabela) e a variante `-branco`, seguindo o mapa obra → modelo/cor.
- **Unicidade:** nenhum par de cards visíveis na mesma tela pode ter o mesmo par (modelo, cor). Dentro da mesma coleção (ex.: os 13 do livro), todos os grafismos diferem visualmente. O teste compara hashes dos paths, que têm de ser todos distintos.
- **Desempenho:** SVG de no máximo 60 KB por grafismo (polilinhas com passo ≤2px simplificadas), gerado no build ou com cache. Sem custo de JS no cliente.
- **Fidelidade:** um teste visual renderiza os parâmetros-base de cada modelo e compara com os 16 SVGs oficiais. A diferença perceptual precisa ficar abaixo de 10% (pixelmatch).

**Contagem atual de cards que precisam de grafismo próprio:**

| Coleção | Quantidade |
|---|---|
| Livro (cap. I–XII + epílogo) | 13 |
| Contos (amara, oruku, beku, obaru, kemdi, temi, orike, temiku, kairo) | 9 |
| Personagens | 9 |
| Bíblia (partes 00–08 + glossários) | ~12 |
| Mundo, seções e home | ~4 |

O total passa de 45 e cresce sozinho a cada obra nova publicada, porque o grafismo nasce do slug. No admin, a autora pode trocar a variação de um card ("outra variação") com 1 toque. Isso grava uma semente alternativa em `site_content`.

O Figma recebe uma página com todas as variações geradas (exportadas como SVG pelo próprio gerador), organizadas por coleção, e os cartazes de redes sociais usando essas variações.

## Ruído · manter o grão (pedido da autora, 2026-10-27)

O grão das capas granuladas do switch-lit **continua** no grafismo e se aplica por cima do Doppler, nas listras e no fundo preto. O resultado é uma impressão serigráfica granulada.

- **Implementação:** dentro do próprio SVG, um filtro `feTurbulence` (`type="fractalNoise"`, `baseFrequency` ≈ 0,8–0,9, `numOctaves` 2–3, `stitchTiles="stitch"`, semente derivada do slug) seguido de `feColorMatrix` para alfa. Ele entra composto em `soft-light`/`overlay` com opacidade entre 0,18 e 0,28 sobre as listras. Sobre o preto, o ruído aparece como poeira clara sutil, com opacidade de 0,06 a 0,10. Os parâmetros exatos do grão vêm de `05-identidade-switch-lit.md` §10 (capa granulada), para manter o mesmo grão.
- **Fallback:** se o filtro custar desempenho no mobile, use um tile PNG de ruído de 128px, com no máximo 8 KB e `image-rendering: pixelated`, como `background-image` sobre o bloco preto com `mix-blend-mode`.
- **Movimento:** o grão é estático. Com o áudio tocando, ele pode "ferver" com uma troca de semente a 8–12 fps, que fica desligada em `prefers-reduced-motion`.
- **Contraste:** o grão nunca passa por baixo de texto. Título e subtítulo dos cartazes ficam sobre preto sem ruído, ou sobre ruído de no máximo 0,06, e mantêm ≥7:1.
- **Figma e templates:** o efeito Noise não funciona pela API. Por isso os cartazes e as variações enviados ao Figma levam o grão já embutido, como imagem PNG gerada pelo gerador com o mesmo ruído, ou como camada de textura PNG sobre o vetor.
- **Critério:** IDV-05 só chega a ≥9 se o grão estiver presente em 100% dos grafismos do site, do OG e dos templates, com a mesma textura das capas switch-lit (comparação visual lado a lado).
