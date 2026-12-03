# 09 · Sistema de movimento do Korú

Data: 2026-11-03 · Branch: `stage` · Método: leitura estática de `koru-viewer/components`, `app/` e `app/globals.css` + skills `emil-design-eng`, `animate` e `apple-design`.
Escopo: benchmark, auditoria e especificação. Nenhum código foi alterado.
Decisão da autora que rege este documento: animações e interações leves e fluidas, nunca duras. Transições suaves, curvas ease-out, nada de saltos, `prefers-reduced-motion` respeitado.

---

## 1. Benchmark: regras extraídas das skills

### 1.1 Animar ou não

| Frequência de uso | Decisão | Exemplo no Korú |
|---|---|---|
| Mais de 100 vezes por dia, ação de teclado | Sem animação | ← → no segmentado, Esc, atalhos do editor |
| Dezenas de vezes por dia | Quase imperceptível (150ms, só cor ou opacidade) | hover de linha, item de sumário, setas do carrossel |
| Ocasional | Animação padrão | sheet, diálogo, toast, accordion |
| Rara, primeira vez | Pode ter capricho | fim de texto, primeiro acesso |

Toda animação precisa de propósito nomeado: retorno ao toque, consistência espacial, indicação de estado ou evitar troca brusca. "Fica bonito" em elemento frequente não é motivo.

### 1.2 Curvas

| Situação | Curva | Nunca |
|---|---|---|
| Entrada e saída (sheet, diálogo, toast, popover) | ease-out forte `cubic-bezier(0.23, 1, 0.32, 1)` | `ease-in` (começa devagar, parece travado) |
| Painel que sobe da base ou desce do topo | curva de gaveta iOS `cubic-bezier(0.32, 0.72, 0, 1)` | `ease` padrão em 300ms |
| Movimento na tela (indicador que desliza, altura do accordion) | ease-in-out forte `cubic-bezier(0.77, 0, 0.175, 1)` | `linear` |
| Hover e troca de cor | `ease` | curva forte (chama atenção demais) |
| Movimento constante (spinner, barra de progresso) | `linear` | curva com aceleração |

As curvas nativas do CSS são fracas. O Korú usa as três curvas fortes acima como tokens e não inventa outras.

### 1.3 Durações

| Elemento | Faixa das skills | Valor Korú (escala 150/200/300, IDV-07) |
|---|---|---|
| Retorno ao toque (press) | 100 a 160ms | 150ms |
| Hover, cor, ícone girando | 125 a 200ms | 150ms |
| Popover, menu, toast | 150 a 250ms | 200ms |
| Sheet, diálogo (entrada) | 200 a 500ms | 300ms |
| Sheet, diálogo (saída) | mais rápida que a entrada | 200ms |
| Troca de rota | até 200ms, só opacidade | 200ms |

Regra: interface fica abaixo de 300ms. Saída sempre mais curta que a entrada (o sistema responde rápido; a leitora decide devagar).

### 1.4 Propriedades

| Pode animar | Tolerado | Nunca |
|---|---|---|
| `transform`, `opacity` | `clip-path`; `height` só no accordion (não há equivalente em transform); `font-variation-settings` na assinatura de peso (IDV-07) | `width`, `margin`, `padding`, `top`, `left`; `transition: all`; `scale(0)` |

Entrada nunca parte do nada: `scale(0.96)` + `opacity: 0`, ou `translateY(100%)` para painéis. Popover cresce a partir do gatilho (`transform-origin` no gatilho); diálogo é exceção e fica centrado.

### 1.5 Retorno ao toque, interrupção, entrada e saída

| Regra | Origem | Aplicação |
|---|---|---|
| Retorno no pointer-down, não no clique | apple-design §1 | `:active { transform: scale(0.97) }` em todo pressionável |
| Escala de press entre 0.95 e 0.98 | emil | 0.97 em botões; 0.98 em cards e linhas grandes |
| Transição em vez de keyframes para o que dispara rápido | emil, animate §6 | toast, toggle, segmentado, cromo da leitura |
| Nunca travar a entrada durante a animação | apple-design §3 | sheet fechando pode ser reaberto na hora |
| Sai pelo mesmo caminho por onde entrou | apple-design §7 | sheet da base volta para a base; do topo, volta para o topo |
| Hover só com mouse de verdade | emil, mobile-native | `@media (hover: hover) and (pointer: fine)` (já vale para `hover:` do Tailwind) |
| Mola só com gesto (arrastar, jogar) | apple-design §4 | não há gesto hoje; se o sheet ganhar arrastar para fechar: amortecimento 1.0, resposta 0.3s |
| Escalonamento de lista de 30 a 80ms, nunca bloqueando | emil | 40ms, só em primeira aparição de grade |

### 1.6 Movimento reduzido

| Regra | Origem |
|---|---|
| Reduzir é ter menos e mais suave, não zero | emil, apple-design §14 |
| Tira deslocamento, escala, inclinação, mola, rolagem suave | todas |
| Mantém opacidade e cor que ajudam a entender, até 150ms (A11Y-08) | CRITERIOS A11Y-08 |
| Nada de loop lento perto de 0,2 Hz nem salto de brilho | apple-design §14 |

---

## 2. Auditoria do movimento atual

Totais (grep em `components/` e `app/`): 0 ocorrências de `active:`, 0 de `@starting-style`, 0 de curva personalizada, 1 bloco de keyframes de sheet/diálogo em `globals.css`, 15 usos de `ease-[ease]`, 29 linhas com `hover:bg-*` e sem nenhuma transição.

### 2.1 O que já está certo

| Item | Onde |
|---|---|
| Variante `hover:` redefinida para só mouse fino | `app/globals.css:22` |
| Tokens de duração 150/200/300 | `app/globals.css:148-150` |
| Troca de rota só por opacidade, 200ms, partindo de 0.01 (LCP) | `app/globals.css:325-335`, `app/(viewer)/template.tsx:7` |
| Carrossel com scroll-snap nativo, sem autoplay, rolagem suave desligada sob reduce | `components/home/carrossel.tsx:68`, `components/home/hero-carrossel.tsx:120` |
| Bloco global de reduced-motion com fade de 150ms para overlay, diálogo e sheet | `app/globals.css:411-442` |
| Cromo da leitura some com transform + opacidade e volta com foco | `components/leitura/leitura.module.css:199-230` |

### 2.2 Problemas, por prioridade

P1 = a leitora sente salto ou dureza em uso diário. P2 = dureza em uso ocasional ou erro de regra. P3 = polimento.

| # | P | Arquivo:linha | Problema | Correção |
|---|---|---|---|---|
| 1 | P1 | `components/ui/button.tsx:27-49` | Nenhum retorno ao toque: não existe `active:` em todo o código. No celular, o botão não responde até a navegação acontecer | `active:scale-[0.97]` na base do `cva`; transição inclui `transform` com `--ease-out` |
| 2 | P1 | `components/ui/accordion.tsx:67-71` | Conteúdo abre e fecha num salto (sem animação de altura) | keyframes com `--radix-accordion-content-height`, 200ms `--ease-in-out` (receita 4.4) |
| 3 | P1 | `components/ui/accordion.tsx:37` | Borda, raio e fundo do item aberto trocam num salto | `transition-[background-color,border-color] duration-150` |
| 4 | P1 | `components/ui/button.tsx:47`, `components/ui/segmented.tsx:82` | Opção marcada passa a `font-bold`: a largura muda e os vizinhos pulam (fere IDV-07); cor de texto e borda não estão na lista de transição | trocar `font-bold` por `font-variation-settings` com largura reservada (`.wght-reserve`) ou manter peso fixo; transição de `background-color, color, border-color` |
| 5 | P1 | `components/lore/glossario-sheet.tsx:86` + `app/globals.css:394-408` | `side="top"` não tem keyframe de entrada: o painel aparece num salto e sai por fade | criar entrada `translateY(-100%)` e saída para o topo |
| 6 | P1 | 29 pressionáveis feitos à mão sem `transition`: `components/nav/site-header.tsx:122`, `:176`; `components/audio/mini-player.tsx:29`, `:79`; `components/audio/velocidade.tsx:33`; `components/audio/player-sumario.tsx:40`; `components/busca/busca-campo.tsx:196`; `components/chat/chat-leitura.tsx:249`; `components/leitura/cromo-leitura.tsx:179`; `components/ui/dialog.tsx:76`; `components/ui/sheet.tsx:95`; `components/home/audio-em-breve.tsx:6`; `components/home/comece-por-aqui.tsx:31`; `components/lore/ficha.tsx:129`; `components/admin/abas.tsx:18`; `components/admin/docs-editor/editor-de-texto.tsx:658`, `:669`, `:694-700`, `:769` | Fundo troca no hover num salto e não há press | usar `buttonVariants`/`FloatingButton` ou a utilidade `.press` (receita 4.1) |
| 7 | P2 | `app/globals.css:338-408` | Sheet e diálogo por `@keyframes`: não são interrompíveis (fechar no meio da abertura recomeça do zero) e usam `ease`, curva fraca | transição com `@starting-style` + `data-state`, curva `--ease-drawer` (receita 4.2) |
| 8 | P2 | `app/globals.css:400-408` | Sheet lateral entra deslizando e sai só por fade: caminho assimétrico | sair pelo mesmo lado (`translateX(±100%)`) |
| 9 | P2 | `app/globals.css:386-393`, `components/ui/dialog.tsx:65` | Diálogo só faz fade; sem escala, parece "acender" em vez de chegar | `opacity 0 → 1` + `scale(0.96 → 1)`, 200ms `--ease-out`; saída 150ms |
| 10 | P2 | `components/ui/toast.tsx:15-36` | Sonner usa a transição própria de 400ms (acima do teto de 300ms) | sobrescrever `[data-sonner-toast]` com 300ms `--ease-out` na entrada (receita 4.5) |
| 11 | P2 | `components/nav/site-header.tsx:102` vs `components/leitura/leitura.module.css:200-202` | Duas durações para o mesmo cabeçalho (300ms fora da leitura, 200ms dentro) e curva `ease` | uma só: esconder 200ms `--ease-out`, voltar 300ms `--ease-out` |
| 12 | P2 | `components/ui/skeleton.tsx:12`, `components/ui/corpo-adiado.tsx:29`, `components/ui/skeletons.module.css:26` | Esqueleto some e o conteúdo surge num salto quando o Suspense resolve | conteúdo resolvido entra com `@starting-style` opacidade 0 → 1 em 200ms (receita 4.10) |
| 13 | P2 | IDV-07 (`ux/CRITERIOS-DE-SUCESSO.md:74`) e 15 usos de `ease-[ease]` | O critério exige "sempre `ease`", que conflita com a decisão de 2026-11-03 (curvas ease-out) | revisar IDV-07: "durações 150/200/300, curvas só dos tokens `--ease-*`" |
| 14 | P2 | `components/admin/docs-editor/editor-de-texto.tsx:694-700` | Menu do editor (role=menu) aparece e some num salto, sem origem no gatilho | receita 4.8 (popover), `transform-origin` no gatilho |
| 15 | P3 | `components/home/hero-carrossel.tsx:182` | Ponto ativo anima `width` (propriedade de layout) | `scaleX` num pseudo ou aceitar (8px a 24px, barato); trocar a curva por `--ease-in-out` |
| 16 | P3 | `components/audio/audio.module.css:60` | Indicador de carregamento pisca em 300ms alternado (~1,7 Hz): nervoso | `opacity` 1 → 0.4 em 900ms `ease-in-out` alternado (movimento constante não entra na escala de UI) |
| 17 | P3 | `components/ui/button.tsx:27`, `:36` | Primário sobe 5px no hover com `ease`; a lista de transição omite `color`, `border-color`, `opacity` | subir 3px (faixa IDV-07: 3 a 5px), `--ease-out`, lista completa |
| 18 | P3 | `components/lore/ficha.tsx:69`, `components/admin/lista-textos.tsx:141`, `app/(viewer)/mundo/page.tsx:247` | `<details>` gira o ícone, mas o conteúdo abre num salto | `::details-content` + `interpolate-size: allow-keywords` (Chrome) com queda limpa para salto nos outros |
| 19 | P3 | `app/globals.css:416-421` | Sob reduce, `transition-duration: 0ms` em `*` corta também trocas de cor e o aviso "Você parou aqui" | permitir `opacity, background-color, color` em 150ms sob reduce (A11Y-08 permite opacidade; cor não desloca) |
| 20 | P3 | `components/nav/item-menu.tsx:33` | Inclinação da nav em 300ms `ease` é lenta para hover frequente | 200ms `--ease-out` (continua na escala) |

Fora de escopo (correto como está): `animate-spin` do editor (`components/admin/docs-editor/editor-de-texto.tsx:549`, constante, linear), pulso de esqueleto 2s (só enquanto carrega; desligado sob reduce), rolagem do carrossel por scroll-snap.

---

## 3. Tokens propostos para `app/globals.css`

Curvas no `@theme` para o Tailwind gerar `ease-out`, `ease-in-out`, `ease-drawer` e `ease-suave`. `--ease-in` é removido para ninguém usar.

```css
@theme {
  --ease-in: initial; /* proibido em interface */
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);      /* entrada e saída */
  --ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);  /* movimento na tela, altura */
  --ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);   /* sheet, cromo da leitura */
  --ease-suave: ease;                              /* hover, cor */
}

:root {
  --duration-fast: 150ms;  /* press, hover, cor, saída de diálogo */
  --duration-base: 200ms;  /* popover, toast, accordion, troca de rota, saída de sheet */
  --duration-slow: 300ms;  /* entrada de sheet, volta do cabeçalho */
  --press-scale: 0.97;
  --press-scale-grande: 0.98; /* cards e linhas inteiras */
  --enter-scale: 0.96;
  --hover-lift: -3px;
  --stagger: 40ms;
}
```

| Token | Valor | Uso | Utilidade Tailwind |
|---|---|---|---|
| `--ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` | entrada, saída, press | `ease-out` |
| `--ease-in-out` | `cubic-bezier(0.77, 0, 0.175, 1)` | indicador, altura | `ease-in-out` |
| `--ease-drawer` | `cubic-bezier(0.32, 0.72, 0, 1)` | sheet, cromo | `ease-drawer` |
| `--ease-suave` | `ease` | hover e cor | `ease-suave` |
| `--duration-fast` | 150ms | press, hover | `duration-150` |
| `--duration-base` | 200ms | popover, toast, accordion | `duration-200` |
| `--duration-slow` | 300ms | entrada de sheet | `duration-300` |
| `--press-scale` | 0.97 | `:active` | `active:scale-[0.97]` |
| `--enter-scale` | 0.96 | diálogo, popover | — |

Nenhuma duração nova fora de 150/200/300 (mantém IDV-07). Loops constantes (spinner, pulso) ficam fora da escala.

---

## 4. Receitas por componente

### 4.1 Botão (pílula, círculo, flutuante, pressionável feito à mão)

| Estado | Propriedade | Valor |
|---|---|---|
| base | `transition-property` | `transform, background-color, color, border-color, box-shadow, opacity` |
| base | duração / curva | 150ms `--ease-out` (transform) e 150ms `--ease-suave` (cor) |
| hover (só mouse) | primário | `translateY(var(--hover-lift))` |
| hover (só mouse) | secundário, segmentado, flutuante | fundo `mist-100 → mist-200` |
| `:active` | todos | `scale(var(--press-scale))`; combinado com o hover: `translateY(-3px) scale(0.97)` |
| `disabled`, `aria-busy` | todos | sem hover, sem press |
| reduce | todos | sem `translate`/`scale`; cor em 150ms |

Utilidade única sugerida para os 29 pressionáveis feitos à mão:

```css
@layer utilities {
  .press {
    transition: transform var(--duration-fast) var(--ease-out),
      background-color var(--duration-fast) var(--ease-suave),
      color var(--duration-fast) var(--ease-suave),
      border-color var(--duration-fast) var(--ease-suave);
  }
  .press:active:not(:disabled):not([aria-disabled="true"]) {
    transform: scale(var(--press-scale));
  }
}
```

Atualizar `stories/ui/botoes.stories.tsx` com um estado "pressionado" (pseudo-estado `:active` no Storybook).

### 4.2 Sheet (base, topo, lateral)

| Fase | Transform | Opacidade | Duração | Curva |
|---|---|---|---|---|
| Entrada base | `translateY(100%) → 0` | 1 | 300ms | `--ease-drawer` |
| Saída base | `0 → translateY(100%)` | 1 | 200ms | `--ease-out` |
| Entrada topo | `translateY(-100%) → 0` | 1 | 300ms | `--ease-drawer` |
| Saída topo | `0 → translateY(-100%)` | 1 | 200ms | `--ease-out` |
| Lateral | `translateX(±100%) ↔ 0` (sai pelo mesmo lado) | 1 | 300 / 200ms | `--ease-drawer` / `--ease-out` |
| Véu | — | `0 ↔ 1` | 300 / 200ms | `--ease-out` |
| reduce | nenhum | `0 ↔ 1` | 150ms | `--ease-suave` |

Implementação: transição com `@starting-style` em `[data-state="open"]` e estado final em `[data-state="closed"]` (o Radix espera o fim da transição antes de desmontar). Assim, fechar no meio da abertura volta do ponto atual em vez de recomeçar. Se um dia houver arrastar para fechar: rastreio 1:1 com `setPointerCapture`, decisão pela velocidade (> 0,11 px/ms fecha), mola amortecimento 1.0 e resposta 0,3s, borracha no topo.

### 4.3 Diálogo

| Fase | Transform | Opacidade | Duração | Curva |
|---|---|---|---|---|
| Entrada | `translate(-50%,-50%) scale(0.96) → scale(1)` | `0 → 1` | 200ms | `--ease-out` |
| Saída | `scale(1) → scale(0.96)` | `1 → 0` | 150ms | `--ease-out` |
| Origem | centro (diálogo não tem gatilho ancorado) | — | — | — |
| reduce | nenhum | `0 ↔ 1` | 150ms | `--ease-suave` |

### 4.4 Accordion (Radix) e `<details>`

| Parte | Propriedade | Valor |
|---|---|---|
| Conteúdo (abrir) | `height: 0 → var(--radix-accordion-content-height)` + `opacity 0 → 1` | 200ms `--ease-in-out` |
| Conteúdo (fechar) | inverso | 150ms `--ease-out` |
| Item | `background-color`, `border-color` | 150ms `--ease-suave` |
| Ícone | `rotate(180deg)` | 200ms `--ease-out` |
| `<details>` | `::details-content` com `interpolate-size: allow-keywords`, `block-size` e `content-visibility allow-discrete` | 200ms `--ease-in-out`; sem suporte, abre num salto (aceitável) |
| reduce | sem altura animada; só opacidade do conteúdo | 150ms |

`height` é a única exceção de propriedade de layout permitida (§1.4).

### 4.5 Toast (Sonner)

| Fase | Transform | Opacidade | Duração | Curva |
|---|---|---|---|---|
| Entrada | `translateY(100%) → 0` (de baixo, posição `bottom-center`) | `0 → 1` | 300ms | `--ease-out` |
| Saída | volta para baixo | `1 → 0` | 200ms | `--ease-out` |
| Empilhar | transição (o Sonner já usa transição, não keyframes) | — | 300ms | `--ease-out` |
| reduce | o Sonner desliga a transição sozinho; manter só opacidade 150ms | — | 150ms | — |

Sobrescrever em `globals.css`: `[data-sonner-toast] { transition-duration: var(--duration-slow); transition-timing-function: var(--ease-out); }` e `[data-sonner-toast][data-removed="true"] { transition-duration: var(--duration-base); }`. Pausar o tempo com a aba oculta já é do Sonner.

### 4.6 Segmentado

| Parte | Valor |
|---|---|
| Troca de opção | fundo e cor em 150ms `--ease-suave`; sem deslizar indicador (parcimônia: 2 a 4 opções, uso frequente) |
| Peso da opção marcada | fixo, ou `font-variation-settings` com largura reservada; nunca `font-bold` que muda a largura |
| Teclado (← →) | troca instantânea do foco; a cor pode transicionar, nada se move |
| Press | receita 4.1 |

### 4.7 Carrossel (home e hero)

| Parte | Valor |
|---|---|
| Rolagem | scroll-snap nativo; `behavior: smooth` só sem reduce (já está assim) |
| Setas | receita 4.1 (círculo); desabilitada sem press |
| Ponto ativo | `scaleX` de 1 a 3 num pseudo, 200ms `--ease-in-out`; cor 150ms |
| Card | `:active` `scale(var(--press-scale-grande))`, 150ms `--ease-out`; sem levantar no hover |
| Autoplay | nunca (A11Y-08) |

### 4.8 Menu e popover

| Parte | Valor |
|---|---|
| Menu principal (sheet escura) | receita 4.2 |
| Popover, menu do editor | entrada `scale(0.96) + opacity 0 → 1`, 200ms `--ease-out`; saída 150ms; `transform-origin` no gatilho (`var(--radix-popper-transform-origin)` quando for Radix) |
| Aberto por atalho de teclado | sem animação |
| Itens | sem escalonamento (aparece junto) |

### 4.9 Troca de rota

| Parte | Valor |
|---|---|
| Página | `opacity 0.01 → 1`, 200ms `--ease-out` (`.page-fade`, só trocar a curva) |
| Sem deslocamento | nada desliza nem escala entre rotas |
| reduce | 150ms |
| View Transitions API | não adotar agora (custo e risco no LCP; ganho pequeno para um fade) |

### 4.10 Esqueleto → conteúdo

| Parte | Valor |
|---|---|
| Esqueleto | pulso de opacidade 2s (constante, permitido); desligado sob reduce |
| Conteúdo que chega | `@starting-style { opacity: 0 }` → `opacity 1`, 200ms `--ease-out` no contêiner resolvido (ex.: `[data-slot="conteudo-resolvido"]`) |
| Altura | esqueleto com a mesma altura do conteúdo para CLS = 0 (já é a regra de PERF) |
| LCP | partir de 0.01 no bloco do título e do 1º parágrafo, como em `.page-fade` |
| reduce | troca direta ou 150ms de opacidade |

### 4.11 Cromo da leitura e cabeçalho

| Fase | Valor |
|---|---|
| Esconder ao rolar para baixo | `translateY(-100%)` (cabeçalho) ou `translateY(100%)` (flutuantes), 200ms `--ease-out` |
| Voltar ao rolar para cima | 300ms `--ease-drawer` |
| Uma única definição | `site-header.tsx` e `leitura.module.css` passam a usar os mesmos tokens |
| reduce | só opacidade, 150ms (hoje some sem animação: aceitável) |

---

## 5. Regra de movimento reduzido

```css
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto !important; }
  *, ::before, ::after {
    animation-duration: 0ms !important;
    animation-iteration-count: 1 !important;
    transition-property: opacity, background-color, color, border-color !important;
    transition-duration: var(--duration-fast) !important;
    scroll-behavior: auto !important;
  }
  /* overlay, diálogo, sheet, toast, conteúdo resolvido: fade de 150ms (já existe) */
}
```

| Fica | Sai |
|---|---|
| opacidade até 150ms | `translate`, `scale`, `rotate`, `skew` |
| troca de cor e fundo até 150ms | subida do botão preto, press em escala |
| fade de overlay, diálogo, sheet, toast | sheet deslizando, cromo deslizando |
| indicador de carregamento parado (estado estático legível) | pulso, spinner girando, rolagem suave |

Verificação (A11Y-08): Playwright com `emulateMedia({ reducedMotion: "reduce" })`, coletar `document.getAnimations()` e `getComputedStyle().transitionProperty` em navegação, menu, sheet, toast e hover; meta de 0 animações com transform e 0 transições acima de 150ms.

---

## 6. Ordem de execução sugerida

| Passo | Itens da §2.2 | Arquivos |
|---|---|---|
| 1. Tokens | 13 | `app/globals.css`, `ux/CRITERIOS-DE-SUCESSO.md` (IDV-07) |
| 2. Press em tudo | 1, 6, 17 | `components/ui/button.tsx`, `floating-button.tsx`, utilidade `.press`, pressionáveis à mão |
| 3. Accordion e segmentado | 2, 3, 4, 18 | `components/ui/accordion.tsx`, `segmented.tsx`, `<details>` |
| 4. Sheet, diálogo, toast | 5, 7, 8, 9, 10 | `app/globals.css`, `components/ui/toast.tsx` |
| 5. Cromo, esqueleto, menu | 11, 12, 14 | `site-header.tsx`, `leitura.module.css`, `skeleton*`, editor |
| 6. Polimento e reduce | 15, 16, 19, 20 | `hero-carrossel.tsx`, `audio.module.css`, `globals.css`, `item-menu.tsx` |

Cada passo atualiza a story do componente em `stories/` (decisão 6) e passa por `npx tsc --noEmit -p .` e `npx eslint` nos arquivos alterados.
