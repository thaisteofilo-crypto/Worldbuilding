# ADMIN-UX · ciclo 1 (frente admin, 2026-10-28)

Rubrica: nota de 0 a 10. O 9 exige que a autora, que não é técnica, entenda cada tela sem ajuda. Para isso contam: hierarquia clara, uma ação principal por tela, rótulos sem jargão, estados vazio, carregando, erro e sucesso bem resolvidos, nenhuma rolagem horizontal a 390px, alvos de pelo menos 44px, o mesmo visual do leitor, nenhuma violação séria no axe e nenhum teste do admin quebrado.

As capturas estão em `antes/` e `depois/`, com 14 telas a 390px e 14 a 1440px. As medidas por tela ficam em `antes/medidas*.json` e `depois/medidas.json`: status, rolagem horizontal, h1, alvos pequenos, pílulas pretas e axe (serious e critical).

## Crítica (antes)

| # | Tela | Problema | Peso |
|---|---|---|---|
| 1 | Início | Nenhuma ação principal: "Novo texto" usava o mesmo estilo dos 34 botões "Tirar do ar" da lista (pílula sage), e a medida dava 0 pílulas pretas. A tela não dizia o que fazer primeiro. | alto |
| 2 | Início | O passo "Conectar o banco" dizia "ligar o banco na hospedagem", jargão técnico logo no primeiro bloco que a autora vê. | alto |
| 3 | Imagens | A seção e a aba **Galeria** mandavam imagens para uma página que não existe mais (`/galeria` dá 404 por decisão da autora). Era trabalho que não aparecia em lugar nenhum. | alto |
| 4 | Imagens | O título de cada grupo era um link de 20px de altura, abaixo do alvo de 44px. | médio |
| 5 | Todas as internas | O "voltar" era uma seta "←" digitada (fora do Phosphor) e mudava de nome: "← Escrever" levava à porta que a navegação chama de "Início". | médio |
| 6 | Início | O campo de busca e os filtros eram estilos só do admin: input cru e filtro preto, enquanto o leitor usa o `Input` e o botão segmentado sage. Isso fere o IDV-08. A seta "▾" de Arquivados também era um caractere digitado. | médio |
| 7 | Header | A marca "Korú" do admin era uma cópia da do leitor, com 57px de altura contra 56px no leitor. | médio |
| 8 | Banners e Configurações | O campo de descrição mostrava "Vazio: imagem decorativa" como placeholder, frase que parece valor salvo e usa termo técnico de acessibilidade. | médio |
| 9 | Imagens (offline) | Depois de enviar uma imagem, a prévia continuava mostrando o grafismo, sem confirmação visual de que a troca tinha dado certo. | baixo |
| 10 | Imagens a 320px | Com imagem enviada, "Arquivar imagem" estourava a coluna e criava 8px de rolagem horizontal. "Arquivar" também é vocabulário de sistema. | médio |

Medido antes: axe 0 sérios em 28 de 28 telas, rolagem 0 a 390 e 1440, 0 pílulas pretas na entrada.

**Nota antes: 7,5.** A base era boa, mas faltava uma ação principal na entrada, havia jargão no primeiro bloco, uma área que não fazia nada (Galeria) e estilos próprios do admin.

## O que mudou

1. **Início**: "Novo texto" virou a única pílula preta da tela, com o ícone `PlusIcon`. O teste ADM-01 agora exige exatamente 1 pílula preta, e ela tem de ser "Novo texto". Arquivo: `app/admin/(protected)/page.tsx`.
2. **Sem jargão**: o passo se chama "Guardar o site na internet", com a ajuda "Peça a quem cuida do site para fazer essa ligação. Até lá, o que você muda fica só neste computador." Arquivo: `app/admin/_lib/passos.ts`.
3. **Galeria fora do admin**: saiu da página Imagens, das abas e da legenda do cartão. `/admin/arquivo/imagens/galeria` redireciona para Imagens, e o espaço "Galeria vazia" passou a se chamar "Aviso de lista vazia". Os testes ADM-03 e de orçamento não medem mais a galeria.
4. **Voltar único**: o componente `components/admin/voltar.tsx` usa o `ArrowLeftIcon` do Phosphor e o mesmo nome da porta ("Início", "Leitoras", "Arquivo") nas 9 telas internas.
5. **Mesmo sistema do leitor (IDV-08)**: a busca usa o `Input` e os filtros usam o `Button variant="segmentado"`. Arquivados usa o `CaretDownIcon`. A marca está extraída em `components/nav/marca.tsx` e é usada pelo header do leitor e pelo do admin, que tem a mesma altura (`--header-h`).
6. **Alvos**: o título dos grupos de Imagens tem agora 44px.
7. **Descrição da imagem**: o placeholder virou "Ex.: luz dourada caindo do teto da floresta", e a ajuda diz "Se ela for só enfeite, deixe em branco."
8. **Remover**: "Arquivar imagem" virou "Remover", o mesmo verbo dos Banners. O botão cabe na coluna a 320px (`max-w-full`).
9. **Prévia real offline**: a imagem enviada aparece na grade do admin e no site (ver IDV-06).

## Depois (medido em `next dev` próprio, KORU_OFFLINE=1, porta 3297)

- axe: 0 violações sérias ou críticas em 28 de 28 telas (390 e 1440).
- Rolagem horizontal: 0px em todas as telas a 390 e 1440. A 320px, o teste ADM-01 cobre o caso do item 10.
- Pílulas pretas: exatamente 1 na entrada ("Novo texto") e 1 em Novo texto ("Criar rascunho"). As outras telas não têm nenhuma: a ação delas é trocar ou editar no próprio lugar, e Publicar só aparece como pílula preta quando um texto pode ser publicado.
- Alvos menores que 44px: nenhum visível. Os 1x1 da medida são o "Pular para o conteúdo" e os inputs de arquivo escondidos, que ficam atrás de rótulos de 44px ou mais.
- IDV-08: `tests/e2e/admin/idv08-admin-leitor.spec.ts` compara marca, item de menu, botão primário, botão secundário e campo do admin com os do leitor, com diferença menor que 0,1% de pixels, e confere a barra do header (altura, fio e fundo). Passa em chromium-390 e chromium-1440.

**Nota depois (autoavaliação): 9.** Cada tela tem um título que diz o que é, uma ação clara, rótulos em português comum e o mesmo visual do leitor. Pendências que um revisor pode cobrar:

- **Lista do Início:** 34 linhas com um botão "Tirar do ar" cada. São botões secundários, mas o volume pesa. Uma melhora possível é mostrar o botão só ao abrir a linha.
- **Configurações:** cada seção repete a explicação no cabeçalho e no campo.
