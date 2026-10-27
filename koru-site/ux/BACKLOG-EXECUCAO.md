# Backlog de execução · Korú no padrão switch-lit

> **Emenda 2026-10-27 (autora):** sem ilustrações vetoriais. `Ilustracao` vira slot de imagem (next/image, proporção fixa, placeholder neutro, imagem editável no admin via Storage). Não criar SVGs em `public/ilustracoes`. No Figma e nos templates sociais, frames de imagem no lugar das ilustrações.

Data: 2026-10-27 · Base: `CRITERIOS-DE-SUCESSO.md` (68 critérios) e benchmarks `01` a `06` desta pasta.
Projeto: `koru-site/koru-viewer` (Next.js 16, App Router, Tailwind 4, Supabase novo). Caminhos abaixo são relativos a `koru-viewer/`, salvo quando começam com `<repo>/` (raiz do repositório).

---

## 0. Como o trabalho se divide

```
Onda 0 (sequencial)   P0 Fundação: tokens, fontes, layout base, primitivos, contratos e stubs
                         │
Onda 1 (paralela)     P1 Home/biblioteca      P2 Leitura + áudio      P3 Mundo: personagens, bíblia, galeria, perguntas
                      P4 Busca/navegação      P5 Admin/manutenção + métricas
                      P6 Supabase + analytics + segurança             P7 Templates sociais
                         │
Onda 2 (sequencial)   P8 Integração e portão: limpeza do legado, CI, auditorias finais, revisão lado a lado
```

### Regras de paralelismo

1. **Um arquivo, um dono.** Cada arquivo ou pasta tem exatamente um pacote dono por onda (tabela da §1). Nenhum pacote edita arquivo de outro. Se um pacote precisar de algo fora dos seus arquivos, ele registra o pedido no próprio PR e o dono resolve; nada de edição cruzada.
2. **Contratos congelados.** A P0 cria os tipos (`lib/contracts.ts`) e os stubs dos componentes e funções que cruzam pacotes, com props e assinaturas finais. Na onda 1 o dono do stub implementa sem mudar a assinatura; quem consome importa o stub desde o primeiro dia. Mudança de assinatura só acontece na P8.
3. **Arquivos globais só na P0 e na P8.** `app/globals.css`, `app/layout.tsx`, `app/(viewer)/layout.tsx`, `components/ui/**`, `package.json` e `package-lock.json` são da P0 na onda 0 e da P8 na onda 2. Na onda 1, estilos novos ficam em utilitários Tailwind ou em CSS Module dentro da pasta do pacote; dependência nova que não foi instalada pela P0 vira pedido para a P8.
4. **Legado se apaga no fim.** Componentes antigos usados por mais de um pacote (`hero-banner`, `toc`, `doc-nav`, `reading-*`, `back-to-top`, `keyboard-nav`, `font-scale-control`, `components/ui/sidebar.tsx`, `scroll-area.tsx`, `hooks/use-mobile.ts`) não são editados nem apagados na onda 1: os pacotes só param de importá-los. A P8 apaga.
5. **Conteúdo é só leitura.** Nenhum pacote altera `content/` (textos literários e bíblia). O epílogo não é editado; o bloco "Próximo" vem do layout.
6. **Testes por pacote.** Cada pacote escreve seus testes em `tests/e2e/<pacote>/` usando os helpers da P0 (`tests/e2e/_helpers/`). Evidências vão para `<repo>/koru-site/ux/evidencias/<ID>/`.
7. **Branches.** Uma branch por pacote (`claude/p0-fundacao`, `claude/p1-home`...), mergeadas em `stage` e apagadas depois. Ordem de merge sugerida na onda 1: P6 → P4 → P2 → P1 → P3 → P5 → P7 (os contratos garantem que qualquer ordem compila; essa só reduz telas provisórias). O hook de auto-publish commita sozinho no `stage`: combinar com a autora como ele se comporta durante a execução paralela antes de começar.
8. **Pronto = critérios medidos.** Um pacote só fecha quando os critérios de que é dono atingem 9/10 com evidência, e os critérios a que contribui não regridem.

---

## 1. Mapa de propriedade de arquivos

| Caminho | Onda 0 | Onda 1 | Onda 2 |
|---|---|---|---|
| `app/globals.css`, `app/layout.tsx`, `app/(viewer)/layout.tsx` | P0 | congelado | P8 |
| `components/ui/**`, `components/koru/{character-dot,capa-granulada,section-header,ilustracao}.tsx` | P0 | congelado | P8 |
| `lib/contracts.ts`, `lib/navigation.ts`, `lib/characters.ts`, `lib/fonts.ts`, `lib/utils.ts` | P0 | congelado | P8 |
| `package.json`, `package-lock.json`, `eslint.config.mjs`, `tsconfig.json`, `postcss.config.mjs`, `components.json`, `playwright.config.ts`, `tests/e2e/_helpers/**` | P0 | congelado | P8 |
| `app/page.tsx`, `app/loading.tsx`, `components/home/**`, `public/ilustracoes/**`, `tests/e2e/home/**` | stub P0 | **P1** | P8 |
| `app/(viewer)/livro/**` (exceto `opengraph-image.tsx`), `app/(viewer)/contos/**` (exceto `opengraph-image.tsx`), `components/leitura/**`, `components/audio/**`, `components/koru/mdx-components.tsx`, `components/koru/content-utils.ts`, `lib/mdx-options.ts`, `lib/reading/**`, `lib/audio/**`, `public/media/**`, `tests/e2e/leitura/**` | stub P0 | **P2** | P8 |
| `app/(viewer)/biblia/**`, `app/(viewer)/personagens/**`, `app/(viewer)/mundo/**` (todos exceto `opengraph-image.tsx`), `app/(viewer)/galeria/**`, `app/(viewer)/perguntas-ao-mundo/**`, `app/(viewer)/conversar/**`, `components/lore/**`, `components/galeria/**`, `components/perguntas/**`, `components/koru/{character-gallery,glossary-term,koru-chat,koru-chat-loader}.tsx`, `lib/glossary.ts`, `lib/glossary-remark.ts`, `tests/e2e/mundo/**` | stub P0 | **P3** | P8 |
| `components/nav/**`, `components/busca/**`, `app/api/search/**`, `app/api/docs/**`, `app/entrar/**`, `app/not-found.tsx`, `app/error.tsx`, `app/(viewer)/error.tsx`, `app/(viewer)/loading.tsx`, `app/manutencao/**`, `app/(viewer)/workflow/**`, `app/(viewer)/briefing/**`, `components/koru/{nav-sidebar,breadcrumb,search-modal,theme-toggle,theme-provider,home-nav}.tsx`, `tests/e2e/navegacao/**` | stub P0 | **P4** | P8 |
| `app/admin/**`, `components/admin/**`, `hooks/use-document-*.ts`, `app/api/{admin,editor,site-content,characters,gallery,banners,card-images,image-positions,documents,tasks,projects,analyze-universe,analyze-emotion,chat,suggest-tasks,settings,setup-buckets,media-images,analytics}/**`, `lib/markdown-to-html.ts`, `lib/production-guard.ts`, `tests/e2e/admin/**` | n/a | **P5** | P8 |
| `supabase/**`, `lib/supabase/**`, `lib/database.types.ts`, `lib/auth/**`, `lib/data/**`, `lib/analytics/**`, `lib/{content,site-content,local-state,document-publish,document-status,characters-db,banners,github-writer,revalidate}.ts`, `app/api/{e,revalidate,auth,debug,koru-chat}/**`, `app/auth/**`, `proxy.ts`, `next.config.mjs`, `scripts/**`, `.env.example`, `<repo>/.github/workflows/supabase-keepalive.yml`, `tests/e2e/dados/**` | stub P0 | **P6** | P8 |
| `app/og/**`, `app/opengraph-image.tsx`, `app/(viewer)/{livro/[capitulo],contos/[personagem],biblia/[parte],personagens/[nome],mundo}/opengraph-image.tsx`, `lib/social/**`, `components/social/**`, `public/og-fonts/**`, `tests/e2e/social/**` | stub P0 | **P7** | P8 |
| `<repo>/.github/workflows/ci.yml`, `lighthouserc.json`, `knip.json`, `README.md`, `tests/e2e/orcamento/**`, `tests/a11y/**`, legado restante em `components/koru/**`, `components/ui/{sidebar,scroll-area}.tsx`, `hooks/use-mobile.ts`, `components/sections/**` (se sobrar) | n/a | n/a | **P8** |
| `content/**` | só leitura | só leitura | só leitura |

Observação: `lib/navigation.ts` hoje guarda as listas de itens e o `BANNER_CONFIG`; na P0 vira o catálogo de ordem canônica (livro, contos, bíblia) com `proximoDe(slug)`, mantendo os exports atuais (`BIBLIA_ITEMS`, `LIVRO_ITEMS`, `CONTOS_ITEMS`, `PERSONAGENS_ITEMS`, `BANNER_CONFIG`) até a P8, porque o admin e o leitor antigo ainda os importam. `lib/content.ts` passa para a P6 com as assinaturas atuais preservadas.

---

## 2. Pacotes

### P0 · Fundação (onda 0, sequencial)

**Objetivo:** trocar a identidade inteira pelo sistema switch-lit (tokens, fontes, primitivos) e deixar os contratos e stubs que permitem a onda 1 rodar em paralelo sem tocar nos mesmos arquivos.

**Arquivos-alvo exclusivos**
- Edita: `app/globals.css`, `app/layout.tsx`, `app/(viewer)/layout.tsx`, `lib/characters.ts`, `lib/navigation.ts`, `lib/utils.ts`, `package.json`, `package-lock.json`, `eslint.config.mjs`, `tsconfig.json`, `components.json`, `components/ui/{button,sheet,dialog,input,textarea,label,table,skeleton,separator,badge,tooltip,accordion,card}.tsx`.
- Cria: `lib/fonts.ts`, `lib/contracts.ts`, `components/ui/{segmented,floating-button,toast}.tsx`, `components/koru/{character-dot,capa-granulada,section-header,ilustracao}.tsx`, `playwright.config.ts`, `tests/e2e/_helpers/{count-taps,axe,viewports,measure,fixed-overlap}.ts`.
- Cria stubs (dono passa a ser outro pacote na onda 1): `components/nav/{site-header,site-footer,menu-sheet}.tsx` (P4), `components/audio/audio-root.tsx` (P2), `components/leitura/index.ts` com `LeituraShell`, `Sumario`, `FimDeTexto`, `mdxComponents` (P2), `components/lore/{neste-conto,glossario-termo}.tsx` e `lib/glossary-remark.ts` (P3), `components/social/gerar-post.tsx` (P7), `lib/analytics/{track,root}.ts(x)` (P6), `lib/auth/require-admin.ts` (P6), `lib/data/{catalog,progress,audio,images,audience,health}.ts` (P6), `components/home/index.ts` (P1).
- Apaga: `components/sections/**` (30 arquivos, 0 imports), `components/koru/{section-banner,timeline}.tsx`, os 11 primitivos sem uso de `components/ui/` (alert, avatar, checkbox, dropdown-menu, popover, radio-group, select, slider, switch, tabs, toggle-group) e `components/ui/glass-card.tsx` se não houver import.

**Critérios** · dono: IDV-01, IDV-02, IDV-03, IDV-04, IDV-05, IDV-07, IDV-08, A11Y-05, A11Y-07, A11Y-09, HEU-01 · contribui: MOB-01, A11Y-01, A11Y-02, A11Y-03, A11Y-08, PERF-02, PERF-03.

**Passos**
1. Reescrever `app/globals.css` a partir de `05` §8: bloco `@theme` com o núcleo (`#F9F9F7`, `#000`, `#1C1C1C`, `#F0F3EE`, `#EDF0E9`, `#D2DDD2`, overlay sage), cores de personagem e de Korú, raios (6, 12, 24, pílula), sombras (pílula, flutuante, sheet), durações (150, 200, 300ms), breakpoints e escala tipográfica. Corrigir a escala para os limiares da matriz: leitura 18px/27px no mobile e 25/34 no desktop, legenda mínima de 12px (não 11). Remover a paleta teal, a escala `--color-gray-*`, `--heading`, `--gold`, `--surface` e o import de `tw-animate-css`.
2. Base global no mesmo arquivo: `body` com fundo e tinta do núcleo, `:focus-visible` (2px, offset 2px, versão clara sobre escuro), `scroll-padding` com as alturas fixas, `.wght-hover` dentro de `@media (hover:hover) and (pointer:fine)`, bloco `prefers-reduced-motion` (só opacidade até 150ms), grid de 24 colunas e gutter de 18px.
3. `lib/fonts.ts` com `next/font/google`: Instrument Sans, Newsreader (só estilo normal, eixo `opsz`), Bricolage Grotesque 800 e DM Mono 400; `latin` + `latin-ext`, `display: 'swap'`, `adjustFontFallback`. Sem Marcellus, sem itálico.
4. `app/layout.tsx`: aplicar as fontes, `lang="pt-BR"`, `viewport` com `viewportFit: 'cover'`, `metadataBase`, `<Toaster/>` do novo `components/ui/toast.tsx` (8 s, `aria-live`), e retirar `ThemeProvider`, `ThemeToggle` e o `KoruChatLoader` global.
5. `app/(viewer)/layout.tsx`: retirar a sidebar shadcn, o `ScrollArea` e o header de 48px; montar `<SiteHeader/>`, `<main id="conteudo">`, `<SiteFooter/>`, `<AudioRoot/>` (fora de `children`) e `<AnalyticsRoot/>`, todos stubs. Link "Pular para o texto" como primeiro focável. Transição de página por CSS (fade ≤ 200ms, 0 com reduced-motion); `ViewTransitions` sai.
6. Primitivos em `components/ui/`: `Button` com exatamente 3 variantes (`primaria` pílula preta h-12, `secundaria` sage, `segmentado`) e alvo ≥ 44px; `FloatingButton` 44–48px com safe-area; `Sheet` e `Dialog` sobre Radix com foco preso, Esc, retorno de foco, `inert` no fundo, raio 24px no topo e overlay sage; `Input`, `Textarea` e `Label` com fonte ≥ 16px, erro por `aria-describedby` e validação no `blur`; `Table` com fio 2px no cabeçalho, 1px nas linhas, hover `#F0F3EE` e contêiner rolável rotulado; `Skeleton` em `#EDF0E9`; `Accordion` no padrão FAQ. Botões com estado de carregamento (≤ 100ms) e bloqueio de duplo envio.
7. Identidade compartilhada: `CharacterDot` (12px, borda 1px preta, prop `label` obrigatória no tipo), `CapaGranulada` (componente determinístico de `05` §10, com véu claro de cima e variante "dissolução" para Amara), `SectionHeader` (título com fio de 1px), `Ilustracao` (carrega `public/ilustracoes/<nome>.svg`, com quadro estático sob reduced-motion e fallback neutro enquanto a P1 não entrega o arquivo).
8. `lib/characters.ts` como fonte única de cor por personagem (bolinha, capa A/B, rótulo) e `lib/navigation.ts` como catálogo de ordem canônica: livro (capítulos + epílogo → contos), contos (amara → oruku → beku → obaru → kemdi → temi → orike → demais contos publicados → livro), bíblia (N → N+1 → Mundo), com `proximoDe(slug)` e tabela de verdade exportada para os testes.
9. `lib/contracts.ts`: tipos `Obra`, `TipoObra`, `ProgressoLeitura`, `FaixaAudio`, `MapaParagrafos`, `EventoLeitura` (nomes da taxonomia de ANL-01), `ResumoLeitoras`, `EstadoSaude`. Stubs com as assinaturas finais e retorno neutro (ex.: `getProgresso()` devolve `null`, `track()` não faz nada, `requireAdmin()` nega tudo).
10. `package.json`: adicionar `sonner`, `server-only`, `tus-js-client`, `@playwright/test`, `@axe-core/playwright`, `@next/bundle-analyzer`, `knip`, `@lhci/cli`, `supabase` (CLI), `tesseract.js`; mover `shadcn` para `devDependencies`; remover `framer-motion` e `tw-animate-css` (0 imports). Scripts `test:e2e`, `test:db`, `analyze`, `knip`, `lhci`.
11. `eslint.config.mjs`: regras que barram cor literal em `className`/`style` fora dos arquivos de token, `outline-none` sem `focus-visible`, `100vh`/`h-screen`, `italic` e `opacity-*` em texto.
12. `playwright.config.ts` (projetos Chromium e WebKit, 390×844 e 1440×900) e helpers: `countTaps()`, varredura axe, medição de alvos, interseção de fixos, contagem de focáveis e de números visíveis.

**Pronto quando:** `next build` e `tsc` passam com os stubs; IDV-01 a IDV-05, IDV-07, IDV-08 medidos nos primitivos e nas telas que ainda existem; um storybook mínimo em `tests/e2e/_helpers` mostra cada primitivo em 390 e 1440.

---

### P1 · Home / biblioteca (onda 1)

**Objetivo:** home no modelo da biblioteca switch-lit, com 1 ação na primeira dobra, e as ilustrações em traço do site.

**Arquivos-alvo exclusivos:** `app/page.tsx`, `app/loading.tsx`, `components/home/**` (`hero.tsx`, `comece-por-aqui.tsx`, `indice.tsx`, `continuar.tsx`, `index.ts`), `public/ilustracoes/**` (`inicio.svg`, `livro.svg`, `contos.svg`, `mundo.svg`, `vazio.svg`, `nao-encontrado.svg`, `manutencao.svg`, `entrar.svg`), `tests/e2e/home/**`. Deixa de importar `components/koru/{card-carousel,continue-reading-card,home-nav,hero-banner}.tsx` (a P8 apaga).

**Critérios** · dono: HOME-01, HOME-02, IDV-06 · contribui: LEI-01, LEI-02, MUN-01, IDV-05, IDV-09, MOB-01, A11Y-01, A11Y-04.

**Passos**
1. `components/home/hero.tsx`: título em caixa alta (Bricolage 800 ou Newsreader 500 com tracking), ilustração "Início", 1 frase e 1 botão primário. "Ler" leva a `livro/capitulo-01`; com progresso salvo (contrato `getProgresso()` + `localStorage`), vira "Continuar: [título]". Medir a dobra em 320×568 e 390×844. Sem vídeo, sem 100svh.
2. `components/home/comece-por-aqui.tsx`: carrossel com scroll-snap nativo (`05` §9.7), 4 a 5 cards com `CapaGranulada` (livro, conto de amara, Mundo...), espiada no mobile, setas só ≥ 992px, sem clones, sem loop, sem autoplay.
3. `components/home/indice.tsx`: tabela com 1 linha por obra (O Livro, os contos na ordem do catálogo, Mundo), linha inteira como único `<a>`, `CharacterDot` com `label`, selo "lido" a partir do progresso, colunas extras escondidas abaixo de 768px, hover de peso e fundo. O nome do personagem entra no nome acessível do link.
4. `app/page.tsx`: compor hero, carrossel e índice; tirar `BRAND`, `BIBLIA_COLORS`, `CHAR_COLORS`, `LIVRO_COLORS` (cor vem de `lib/characters.ts`); contar ≤ 25 focáveis nos 2 viewports.
5. Ilustrações em `public/ilustracoes/`: produzir as 8 com as regras de `05` §11 (traço 2px, chapado, face branca, sombra preta, 3/4, quadrúpedes com chifres, sem mãos, luz do teto, Bomi Veh horizontal, Oruku ausente); vetorizar e limpar a paleta; rodar o checklist de 9 itens e o k-means de IDV-06; aprovação da autora.
6. `app/loading.tsx` com skeleton nas proporções reais da home.
7. Testes: tarefas 1, 2 e 10 da §4 da matriz, contagem de focáveis, dobra, ausência de autoplay e de clones.

---

### P2 · Leitura + áudio (onda 1)

**Objetivo:** página de leitura switch-lit (texto na primeira tela, sumário com progresso, interface que some, "Próximo" sempre) e o áudio persistente com sincronização por parágrafo.

**Arquivos-alvo exclusivos:** `app/(viewer)/livro/[capitulo]/{page,loading,error}.tsx`, `app/(viewer)/contos/[personagem]/{page,loading,error}.tsx`, `components/leitura/**` (`leitura-shell.tsx`, `capa-leitura.tsx`, `rotulo-capitulo.tsx`, `sumario.tsx`, `sumario-sheet.tsx`, `progresso-linha.tsx`, `cromo-leitura.tsx`, `fim-de-texto.tsx`, `retomada.tsx`, `imersivo.tsx`, `ajuste-texto.tsx`, `index.ts`), `components/audio/**` (`audio-root.tsx`, `audio-store.ts`, `ouvir-botao.tsx`, `mini-player.tsx`, `player-sumario.tsx`, `velocidade.tsx`), `components/koru/mdx-components.tsx`, `components/koru/content-utils.ts`, `lib/mdx-options.ts`, `lib/reading/**` (`progresso-local.ts`, `observador-paragrafos.ts`), `lib/audio/**` (`media-session.ts`, `sincronia.ts`), `public/media/**` (apagar), `tests/e2e/leitura/**`.

**Critérios** · dono: LEI-01, LEI-02, LEI-03, LEI-04, LEI-05, LEI-06, LEI-07, AUD-01, AUD-02, AUD-05, MOB-02 · contribui: LEI-08, MUN-01, MUN-03, ANL-01, A11Y-01, A11Y-03, A11Y-04, A11Y-06, A11Y-08, PERF-02.

**Passos**
1. `mdx-components.tsx` e `mdx-options.ts`: ids estáveis `p-N` em cada parágrafo, rótulo de capítulo como `h2` (caixa alta, sublinhado, número na margem no desktop, bolinha), tabelas dentro de contêiner rotulado, `<audio>` cru proibido no MDX, plugin `glossaryRemark` (stub da P3) ligado.
2. `leitura-shell.tsx`: rolagem do documento (sem `ScrollArea` nem `calc(100vh…)`), capa `CapaGranulada` sangrando a tela e limitada a 55svh, título Newsreader 500 (38 → 63px), coluna de 45–75 caracteres (60–75 ≥ 1024px), respiro de 130–180px entre seções. Primeiro parágrafo dentro da primeira tela a 390×844.
3. `sumario.tsx` (painel sticky sage no desktop, `top` = header + 21px) e `sumario-sheet.tsx` (sheet no mobile com véu): `<nav aria-label="Sumário">`, item atual em negrito com bolinha e `aria-current="location"`, linha de progresso decorativa (`aria-hidden`) observando a janela, sem porcentagem. Fechar sem escolher preserva `scrollY`. Dentro do sheet: A−/A+ (`ajuste-texto.tsx`, 5 passos, persistido), modo imersivo e voltar ao topo.
4. `cromo-leitura.tsx`: cabeçalho compacto (usa o `SiteHeader` em modo `compacto`) e os 2 flutuantes "Sumário" e "Ouvir" com safe-area; tudo some ao rolar para baixo (≤ 300ms) e volta ao rolar para cima ou tocar no centro; sem animação de deslocamento sob reduced-motion.
5. `fim-de-texto.tsx`: 1 frase, pílula preta "Próximo: [título]" de largura total no mobile (≥ 48px) com destino de `proximoDe(slug)`, link "Voltar", sem números. Vale para capítulos, epílogo, contos e bíblia (exportado para a P3).
6. `retomada.tsx` + `lib/reading/progresso-local.ts`: grava `{slug, p-N, pct, audioT, atualizadoEm}` a cada ~5 s parado; lê o mais recente entre `localStorage` e `getProgresso()` (contrato P6); regras de 3% e 95%; aviso "Você parou aqui" por 3 s.
7. Áudio: `audio-root.tsx` com um único `<audio preload="none">` e store via `useSyncExternalStore`; `ouvir-botao.tsx` só renderiza quando `getFaixa(doc)` devolve faixa publicada; `mini-player.tsx` (≤ 64px + safe-area, 4 controles, trilho 1px); `player-sumario.tsx` no topo do sumário no desktop; `velocidade.tsx` cíclico 0,75–2×; `media-session.ts` com metadata e handlers de `04` §a.2; estados carregando e erro; import dinâmico do player; fim da faixa oferece o próximo sem tocar.
8. `lib/audio/sincronia.ts` + `imersivo.tsx`: lê o `MapaParagrafos` da faixa; "Ouvir daqui" a partir do parágrafo visível; ao pausar, rola até a voz; imersivo marca o parágrafo atual com fio lateral de 2px ou fundo `#F0F3EE`, sem opacidade nos demais, sem roubar foco; rolagem manual desliga, "Voltar à voz" religa.
9. Chamar `track()` (contrato P6) nos pontos da taxonomia: início, 25/50/75%, conclusão, `next_clicked`, eventos de áudio e heartbeat.
10. Páginas `livro/[capitulo]` e `contos/[personagem]`: compor o shell, o painel "Neste conto" (stub P3) e o fim de texto; deixar de importar `hero-banner`, `toc`, `doc-nav`, `reading-position`, `reading-progress`, `back-to-top`, `keyboard-nav` e `font-scale-control`. O arquivo do epílogo em `content/` não é tocado.
11. Apagar os 7 arquivos de teste de `public/media`.
12. Testes: tarefas 1 a 7 da §4, LEI-01 a LEI-07, AUD-01, AUD-02 e AUD-05 em Chromium e WebKit, com o perfil iPhone 13.

---

### P3 · Mundo: personagens, bíblia, galeria e perguntas (onda 1)

**Objetivo:** porta "Mundo" com índice único, bíblia no esqueleto de leitura, fichas enxutas e fiéis à morfologia, galeria leve, perguntas ao mundo com moderação e glossário dentro do texto.

**Arquivos-alvo exclusivos:** `app/(viewer)/mundo/{page,loading}.tsx` (nova), `app/(viewer)/biblia/[parte]/{page,loading,error}.tsx`, `app/(viewer)/personagens/[nome]/{page,loading,error}.tsx`, `app/(viewer)/galeria/**`, `app/(viewer)/perguntas-ao-mundo/**`, `app/(viewer)/conversar/page.tsx` (vira redirecionamento 308), `components/lore/**` (`neste-conto.tsx`, `glossario-termo.tsx`, `glossario-sheet.tsx`, `ficha.tsx`), `components/galeria/**`, `components/perguntas/**`, `components/koru/{character-gallery,glossary-term,koru-chat,koru-chat-loader}.tsx` (substituir e apagar), `lib/glossary.ts`, `lib/glossary-remark.ts`, `tests/e2e/mundo/**`.

**Critérios** · dono: MUN-01, MUN-02, MUN-03, MUN-04, MUN-05, LEI-08 · contribui: LEI-03, LEI-04, LEI-07 (na bíblia), IDV-05, A11Y-05, A11Y-07, HEU-02.

**Passos**
1. `app/(viewer)/mundo/page.tsx`: três blocos em linhas de índice (Personagens com `CharacterDot` + nome, Bíblia em ordem, Galeria), campo de busca no topo (componente da P4 importado pelo contrato `components/busca`), ≤ 32 focáveis.
2. `biblia/[parte]`: usar `LeituraShell`, `Sumario` e `FimDeTexto` do contrato da P2; tabelas em contêiner `role=region` rotulado com `th scope`; parar de importar `hero-banner`, `toc` e `doc-nav`.
3. `personagens/[nome]` + `components/lore/ficha.tsx`: primeira dobra com nome, bolinha, imagem ou capa e uma frase, mais "Ler o conto de [nome]"; resto em `<details>` fechados; rótulos com acento; vocabulário de quadrúpede; ficha de Oruku sem imagem, só a cor azul-fria e o rastro. Verificar as 9 fichas com a regex de termos proibidos.
4. `components/lore/neste-conto.tsx`: sheet com os personagens citados no texto (lista gerada do MDX), 1 toque até a ficha; ao voltar, a posição do texto se mantém.
5. Glossário: `lib/glossary.ts` como fonte única (nome, frase, slug no Mundo); `lib/glossary-remark.ts` marca só a primeira ocorrência por texto; `glossario-sheet.tsx` com altura ≤ 40% no mobile e popover no desktop, sem navegar.
6. Galeria: `next/image` com `sizes` e dimensões, lazy abaixo da dobra; filtro em sheet no mobile e seletor segmentado no desktop; lightbox como `Dialog` com swipe e setas só enquanto aberto; `alt` em 100% das imagens.
7. Perguntas ao mundo: acordeão de FAQ (primitivo `Accordion`), campo "Pergunte ao mundo" no topo (2 toques + digitação), lista só com conversas aprovadas (`is_hidden` passa a ser o padrão), sem contadores. `/conversar` redireciona com 308. Apagar `koru-chat.tsx` e `koru-chat-loader.tsx` (a montagem global já saiu na P0).
8. Testes: tarefas 8 a 11, 13 e 14 da §4, MUN-01 a MUN-05, LEI-08, diálogo acessível no glossário, "Neste conto" e lightbox.

---

### P4 · Busca e navegação (onda 1)

**Objetivo:** cabeçalho de 3 portas, menu sheet escuro, rodapé curto, busca em até 3 toques, login opcional e as telas globais (404, erro, carregando, manutenção).

**Arquivos-alvo exclusivos:** `components/nav/**` (`site-header.tsx`, `menu-sheet.tsx`, `site-footer.tsx`), `components/busca/**` (`busca-campo.tsx`, `busca-sheet.tsx`, `resultados.tsx`), `app/api/search/route.ts`, `app/api/docs/route.ts` (apagar), `app/entrar/page.tsx`, `app/not-found.tsx`, `app/error.tsx`, `app/(viewer)/error.tsx`, `app/(viewer)/loading.tsx`, `app/manutencao/page.tsx` (nova), `app/(viewer)/workflow/**` e `app/(viewer)/briefing/**` (apagar), `components/koru/{nav-sidebar,breadcrumb,search-modal,theme-toggle,theme-provider,home-nav}.tsx` (apagar depois de confirmar 0 imports), `tests/e2e/navegacao/**`.

**Critérios** · dono: NAV-01, MUN-06, HEU-02 · contribui: A11Y-04, A11Y-05, A11Y-09, ANL-02 (aviso em `/entrar`), IDV-06, IDV-09, MOB-01, MOB-02.

**Passos**
1. `site-header.tsx`: 53–60px, fio de 1px, marca à esquerda; modo padrão com Livro · Contos · Mundo + 1 ação de conta ("Entrar" ou a inicial da conta); modo `compacto` (marca, menu, conta) para as leituras; item ativo em negrito ou sublinhado com `aria-current="page"`; inclinação `skewX(-8deg)` só no hover; safe-area no topo.
2. `menu-sheet.tsx`: `Sheet` `#1C1C1C` vindo da base, raio 24px, campo de busca no topo, 3 grupos e ≤ 9 itens (Ler: Livro, Contos · Mundo: Personagens, Bíblia, Galeria, Perguntar · Conta), sem `workflow`, `briefing` nem `conversar`.
3. `site-footer.tsx`: marca, 1 linha e Instagram, em `#1C1C1C`.
4. Busca: `busca-sheet.tsx` em tela cheia com `dvh` no mobile, atalho "/" e Ctrl+K no desktop, resultados agrupados (Livro, Contos, Mundo) com bolinha, estado vazio com 1 frase; `app/api/search/route.ts` com índice em memória cacheado (`'use cache'`) para p95 ≤ 300ms; combobox e listbox acessíveis.
5. `app/entrar/page.tsx`: login opcional (e-mail e senha ou Google), campos do primitivo, `autocomplete`, erros anunciados, aviso de medição em até 2 frases com o controle de opt-out (contrato P6), ilustração "Entrar". Sem abas de cadastro desnecessárias: criar conta é um link secundário.
6. Telas globais: `not-found.tsx` e `error.tsx` com ilustração, 1 frase e 1 ação ("Voltar ao início", "Tentar de novo"); `app/(viewer)/loading.tsx` com skeleton; `app/manutencao/page.tsx` com ilustração e a lista dos textos disponíveis em cache (a P6 liga o redirecionamento no `proxy.ts`).
7. Remover `workflow` e `briefing` do leitor (o conteúdo segue em `content/` para o admin) e apagar `app/api/docs` e os componentes de navegação antigos.
8. Testes: tarefa 12 da §4, NAV-01, MUN-06, HEU-02 (matriz de estados das rotas globais), diálogos do menu e da busca.

---

### P5 · Admin, manutenção e métricas (onda 1)

**Objetivo:** admin em 3 portas, publicar em 3 toques com desfazer, áudio pelo celular, imagens num só lugar, linha de saúde do site e o painel "Leitoras".

**Arquivos-alvo exclusivos:** `app/admin/**` (todas as telas, incluindo apagar `documents`, `escrever` placeholder, `login`, e fundir `homepage`, `conteudo`, `banners`, `card-images`), `components/admin/**`, `hooks/use-document-publishing.ts`, `hooks/use-document-statuses.ts`, `app/api/{admin,editor,site-content,characters,gallery,banners,card-images,image-positions,tasks,projects,analyze-universe,analyze-emotion,chat,suggest-tasks,settings,media-images}/**`, `app/api/{documents,setup-buckets,analytics}/**` (apagar), `lib/markdown-to-html.ts`, `lib/production-guard.ts`, `tests/e2e/admin/**`.

**Critérios** · dono: ADM-01, ADM-02, ADM-03, ADM-04, AUD-04, ANL-03, HEU-03 · contribui: SEG-02, SOC-02, IDV-08, HEU-01, HEU-05, A11Y-09, MOB-01.

**Passos**
1. Estrutura: `app/admin/(protected)/layout.tsx` com navegação de 3 portas (Escrever · Leitoras · Arquivo) usando os primitivos da P0 e sheet no mobile; entrada = Escrever com 1 botão primário ("Novo texto") e a lista de documentos com rascunhos primeiro; linha de saúde (ADM-04) abaixo, lendo `getSaude()` (contrato P6). "Arquivo" agrupa Home do site, Imagens, Personagens, Galeria, Conversas, Cadastros, Tarefas e Configurações.
2. Página do documento (substitui `editor` e `publicacao`): editor Tiptap só no admin, autosave a cada ~2 s com indicador "Salvo", botão único "Publicar" com Agora · Agendar (fuso America/Sao_Paulo) · Ver como leitora (Draft Mode); toast "Publicado. Desfazer" (8 s); estados "Rascunho / Agendado / No ar / Arquivado"; dispara `revalidateTag('doc:<id>')` pela função do contrato P6.
3. Lista de publicação: 1 controle por linha; texto novo nasce rascunho; arquivar em vez de apagar, com desfazer; exclusão definitiva só em "Arquivados", com diálogo nominal.
4. Área "Áudio" na página do documento: arraste ou seleção (WAV, MP3, M4A), upload TUS com retomada (`tus-js-client`) por URL assinada da P6, estado numa linha ("Enviando N% → Preparando → Pronto para ouvir → Publicado"), prévia no mesmo player do leitor (import do contrato P2), "Publicar áudio", mensagens humanas para arquivo inválido ou grande. Marcação manual do mapa por parágrafo quando o alinhamento automático não existir.
5. Montar `components/social/gerar-post.tsx` (stub da P7) na página do documento.
6. "Arquivo · Imagens": uma tela para capas, personagens, home e galeria (≤ 4 toques até trocar), com a capa gerada como padrão quando não há imagem. "Arquivo · Home do site": uma única tela para os textos da home.
7. Tela "Leitoras" (`app/admin/(protected)/leitoras/page.tsx`): 4 números rotulados, seletor Hoje / 7 dias / 30 dias, lista de histórias com funil horizontal e "ouviram", detalhe recolhido com o mapa de abandono por parágrafo na margem do texto, 5 origens, tabela equivalente para todo gráfico, uma coluna até 767px. Dados de `getResumoLeitoras()` (contrato P6), só no servidor.
8. Conversas: aprovação prévia (padrão oculta) e 3 toques no máximo para aprovar ou ocultar. Leads vira "Cadastros". Tarefas e Configurações dentro de Arquivo.
9. API do admin: cada handler que muda dados ou chama IA começa com `await requireAdmin()` (contrato P6); mensagens de erro sem código HTTP; apagar `documents`, `setup-buckets` e `analytics` (contagem de palavras).
10. Copy em português sem jargão (HEU-05) em todas as telas do admin.
11. Testes: tarefas 15 a 19 e 21 a 26 da §4, ADM-01 a ADM-04, AUD-04, ANL-03 (contra o seed da P6), HEU-03.

---

### P6 · Supabase, analytics e segurança (onda 1)

**Objetivo:** projeto Supabase novo 100% versionado, RLS testada, modelo editorial tipado, coleta de eventos própria e conforme a LGPD, áudio em storage seguro, e o fechamento das brechas de segurança.

**Arquivos-alvo exclusivos:** `supabase/**` (`config.toml`, `migrations/*.sql`, `seed.sql`, `tests/*.sql`), `lib/supabase/**`, `lib/database.types.ts` (apagar), `lib/auth/require-admin.ts`, `lib/data/**`, `lib/analytics/**`, `lib/{content,site-content,local-state,document-publish,document-status,characters-db,banners,github-writer,revalidate}.ts`, `app/api/e/route.ts` (nova), `app/api/revalidate/route.ts` (nova), `app/api/auth/**` (apagar `site-login`), `app/api/debug/**` (apagar), `app/api/koru-chat/**`, `app/auth/**`, `proxy.ts`, `next.config.mjs`, `scripts/**` (aposentar `migrate.mjs`, `run-migration.mjs`, `seed-characters.mjs` e os `.sql`; criar `scripts/test-authz.ts`), `.env.example`, `<repo>/.github/workflows/supabase-keepalive.yml`, `tests/e2e/dados/**`.

**Critérios** · dono: SUP-01, SUP-02, SUP-03, SUP-04, SEG-01, SEG-02, SEG-03, ANL-01, ANL-02, AUD-03 · contribui: LEI-01, LEI-02, ANL-03, ADM-02, ADM-04, SOC-02, PERF-02, HEU-02.

**Passos**
1. `supabase init` e migrations na ordem: extensões e `pg_cron`; `profiles` (com `role` e `analytics_opt_out`); `documents_catalog` (enum `rascunho/agendado/no_ar/arquivado`, `publish_at`, ordem, cores, caminho do markdown); `site_content` só com as chaves da home; `characters` com `order_index`; `koru_chat_conversations` (006 + 007, `is_hidden` padrão `true`); `image_positions`; `tasks`; `reading_progress`; `audio_tracks` (índice parcial de uma publicada por documento) e mapa por parágrafo; `events` particionada por mês + `sessions` + salt diário; views materializadas do funil, do abandono por parágrafo e das origens; jobs pg_cron (refresh horário, partição, retenção de 13 meses, apagar salt, publicar agendados a cada 5 min chamando `/api/revalidate`). Não criar `images`, `gallery_metadata`, `documents` nem `exec_sql`.
2. RLS em todas as tabelas com policies `to authenticated`/`to anon`, `(select auth.uid())` e índices; buckets `banners`, `card-images`, `characters`, `gallery` (leitura pública, escrita admin) e `audio` (privado) com policies de storage; RPC `ingest_events` `security definer` com `search_path`.
3. `supabase/seed.sql` idempotente (personagens, catálogo a partir de `content/`, seed determinístico de leitoras para os testes de ANL-03) e testes pgTAP por tabela, bucket e papel, mais os 5 checks de ANL-02.
4. `supabase gen types` em `lib/supabase/database.types.ts`; clientes `createClient<Database>` por request; `import 'server-only'` no cliente admin e em tudo que lê segredo.
5. `lib/auth/require-admin.ts` com `getClaims()` + `profiles.role='admin'`; `proxy.ts` com `getClaims()`, sem gate para leitoras (todo texto publicado abre sem conta), `/admin` exigindo papel, `/api/banners` fora da exceção, matcher excluindo `api/e`, áudio e estáticos, redirecionamento para `/manutencao` quando a flag estiver ligada ou o banco falhar; remover `ADMIN_TOKEN`, `ADMIN_PASSWORD`, `SITE_PASSWORD`, `SITE_TOKEN`.
6. `scripts/test-authz.ts`: percorre todos os `route.ts` e métodos exportados como anônimo e como leitora; falha com rota não classificada. Rate limit no `koru-chat` (429 na 21ª chamada em 10 min). Apagar `app/api/debug`.
7. `next.config.mjs`: host do Supabase lido de `NEXT_PUBLIC_SUPABASE_URL` em `remotePatterns` e CSP; `media-src 'self' blob: <host>`, `worker-src 'self'`, `report-to`, sem `unsafe-eval` em produção; HSTS, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `frame-ancestors 'none'`; `cacheComponents: true`.
8. Camada de dados (`lib/data/*`) implementando os contratos: catálogo com `'use cache'` + `cacheTag('doc:<id>')`; progresso (upsert, mais recente vence); faixas e signed URL de áudio com `cacheLife` de 5 h; URLs de imagem (substitui `lib/banners.ts`); `getResumoLeitoras()` ("Hoje" dos eventos brutos, 7/30 das MVs, só depois de `requireAdmin()`); `getSaude()` (banco, keep-alive, última publicação, falhas de ingestão e de áudio, relatórios de CSP); funções de publicar, agendar e desfazer com `revalidateTag`.
9. Analytics: `lib/analytics/track.ts` (≤ 2 KB gzip, lote, `sendBeacon` no `visibilitychange`, `event_id` UUID, fila em IndexedDB sem conexão, respeita opt-out), `lib/analytics/root.tsx` (`page_viewed` com referrer e UTM, heartbeat, `useReportWebVitals`), `app/api/e/route.ts` (valida, deduplica, grava país, tipo de aparelho e família de navegador, nunca IP nem user agent).
10. Áudio no servidor: endpoint de URL assinada para upload TUS (só admin), validação de mime, duração e bitrate, e transcodificação para AAC 64 kbps mono −18 LUFS (Edge Function ou fila; se pesado, aceitar só M4A já exportado com mensagem humana).
11. `.env.example` 1 para 1 com o código; `gitleaks` no histórico com os achados antigos documentados como revogados; keep-alive apontando para o projeto novo; README com o comando único de recriação.
12. Testes: SUP-01 a SUP-04, SEG-01 a SEG-03, ANL-01, ANL-02, AUD-03.

---

### P7 · Templates sociais (onda 1)

**Objetivo:** peças de redes sociais e `og:image` geradas por código na identidade switch-lit, com "Gerar post" em 2 toques e UTM rastreado.

**Arquivos-alvo exclusivos:** `app/og/[formato]/[slug]/route.tsx` (feed 1080×1350, story 1080×1920, og 1200×630, citação), `app/opengraph-image.tsx`, `app/(viewer)/{livro/[capitulo],contos/[personagem],biblia/[parte],personagens/[nome],mundo}/opengraph-image.tsx` (arquivos novos nessas pastas; os demais arquivos delas são de P2 e P3), `lib/social/**` (`layouts.tsx`, `fontes.ts`, `utm.ts`, `alt-sugerido.ts`), `components/social/gerar-post.tsx`, `public/og-fonts/**` (TTF de Instrument Sans, Newsreader 500 e Bricolage 800), `tests/e2e/social/**`.

**Critérios** · dono: SOC-01, SOC-02 · contribui: IDV-05, IDV-09, A11Y-02, ANL-01.

**Passos**
1. `lib/social/layouts.tsx`: composições em `ImageResponse` usando `CapaGranulada` (mesmo componente da P0), fundo `#F9F9F7`, fios de 1px, título em Newsreader 500, marca em Bricolage 800, bolinha do personagem, sem itálico; corpo mínimo de 32px a 1080; zonas seguras do story (250px em cima e embaixo, 120px nas laterais); quebra de título que nunca corta.
2. Rotas `app/og/...` com cache por slug e versão do documento; meta de ≤ 1,5 s a frio no p95; formato de citação com trecho escolhido.
3. `opengraph-image.tsx` em cada segmento, com `export const alt` (vira `og:image:alt`).
4. `lib/social/utm.ts` (`utm_source` padrão instagram, `utm_medium=social`, `utm_campaign=<slug>`) e `alt-sugerido.ts`.
5. `components/social/gerar-post.tsx`: abre a prévia dos 3 formatos em ≤ 2 toques, frase editável opcional, download por formato ou dos três, Web Share API no celular, copiar link com UTM e alt sugerido.
6. Testes: dimensões, hash determinístico, OCR do título na zona segura, contraste ≥ 7:1 no pior pixel, tempo a frio, validação no Sharing Debugger e no Post Inspector, e o caminho UTM até o painel (depende do seed da P6).

---

### P8 · Integração e portão (onda 2, sequencial)

**Objetivo:** apagar o legado, ligar o CI como portão de merge, rodar as auditorias transversais e a revisão lado a lado com o switch-lit.

**Arquivos-alvo exclusivos:** `<repo>/.github/workflows/ci.yml`, `lighthouserc.json`, `knip.json`, `README.md`, `tests/e2e/orcamento/**`, `tests/a11y/**`, legado restante de `components/koru/**` (`hero-banner`, `toc`, `doc-nav`, `reading-position`, `reading-progress`, `back-to-top`, `keyboard-nav`, `font-scale-control`, `card-carousel`, `continue-reading-card`), `components/ui/{sidebar,scroll-area}.tsx`, `hooks/use-mobile.ts`, e, de volta, os arquivos globais da P0 (`app/globals.css`, `app/layout.tsx`, `app/(viewer)/layout.tsx`, `package.json`) para ajustes finais.

**Critérios** · dono: HEU-04, HEU-05, IDV-09, MOB-01, A11Y-01, A11Y-02, A11Y-03, A11Y-04, A11Y-06, A11Y-08, A11Y-10, PERF-01, PERF-02, PERF-03, PERF-04 · contribui: todos (verificação final dos 68).

**Passos**
1. Apagar o legado listado, conferindo 0 imports; `npx knip` até 0 arquivos, exports e dependências sem uso; podar `package.json` (mammoth, `@uiw/react-md-editor` se sem uso) e conferir a redução de ≥ 6.000 linhas desde `73876f2`.
2. `tests/e2e/orcamento/`: as 26 tarefas da §4 da matriz com `countTaps()` nos 2 viewports.
3. `tests/a11y/`: axe em todas as rotas e estados, alvos de toque, foco coberto, teclado nas 9 tarefas, reduced-motion, contraste ≥ 7:1, varredura de linguagem (HEU-05).
4. `ci.yml`: `npm ci` → typecheck → lint (0 avisos) → build → diff de tipos Supabase → `supabase test db` → `test-authz` → E2E (smoke + orçamento + a11y) → Lighthouse CI; checks obrigatórios em `main` e `stage`; o auto-publish passa pelo mesmo pipeline. Meta ≤ 12 min.
5. `lighthouserc.json` com as assertions de PERF-01 nas 8 rotas do leitor e nas 2 do admin.
6. Varredura de overflow em 7 larguras × todas as rotas, com zoom de texto 200% e reflow em 320px.
7. Roteiro manual: NVDA + Firefox, VoiceOver + Safari iOS e aparelhos reais (iPhone e Android) nas 6 tarefas de A11Y-10; registro em `ux/evidencias/A11Y-10/`.
8. Revisão lado a lado dos 8 pares de IDV-09 com a autora.
9. Planilha final com a nota de cada um dos 68 critérios e a evidência; aprovação só com ≥ 67 critérios em 9 ou mais e a trava complementar respeitada.

---

## 3. Cobertura: critério → pacote dono

| Pacote | Critérios de que é dono | Nº |
|---|---|---|
| P0 Fundação | IDV-01, IDV-02, IDV-03, IDV-04, IDV-05, IDV-07, IDV-08, A11Y-05, A11Y-07, A11Y-09, HEU-01 | 11 |
| P1 Home/biblioteca | HOME-01, HOME-02, IDV-06 | 3 |
| P2 Leitura + áudio | LEI-01, LEI-02, LEI-03, LEI-04, LEI-05, LEI-06, LEI-07, AUD-01, AUD-02, AUD-05, MOB-02 | 11 |
| P3 Mundo | MUN-01, MUN-02, MUN-03, MUN-04, MUN-05, LEI-08 | 6 |
| P4 Busca/navegação | NAV-01, MUN-06, HEU-02 | 3 |
| P5 Admin/manutenção + métricas | ADM-01, ADM-02, ADM-03, ADM-04, AUD-04, ANL-03, HEU-03 | 7 |
| P6 Supabase + analytics + segurança | SUP-01, SUP-02, SUP-03, SUP-04, SEG-01, SEG-02, SEG-03, ANL-01, ANL-02, AUD-03 | 10 |
| P7 Templates sociais | SOC-01, SOC-02 | 2 |
| P8 Integração e portão | HEU-04, HEU-05, IDV-09, MOB-01, A11Y-01, A11Y-02, A11Y-03, A11Y-04, A11Y-06, A11Y-08, A11Y-10, PERF-01, PERF-02, PERF-03, PERF-04 | 15 |
| **Total** | | **68** |

Os critérios transversais da P8 (alvos, contraste, foco, teclado, movimento, overflow, performance) valem para todos os pacotes dentro dos próprios arquivos; a P8 só mede o conjunto e corrige o que sobrar nos arquivos globais.

## 4. Riscos e dependências

| Risco | Efeito | Mitigação |
|---|---|---|
| Hook de auto-publish commitando no `stage` durante a onda 1 | Commits misturando pacotes | Combinar com a autora antes de começar; cada pacote em branch própria |
| Contrato insuficiente descoberto na onda 1 | Pacote bloqueado | Implementar atrás do stub com assinatura atual e registrar o pedido para a P8; nunca editar o arquivo de outro pacote |
| Transcodificação de áudio pesada demais para Edge Function | AUD-03 falha | Aceitar só M4A já exportado, validando no servidor, com mensagem humana (alternativa de `04` §c.3) |
| Mapa por parágrafo do áudio sem alinhamento automático | AUD-05 falha | Marcação manual na área "Áudio" do admin (P5) como caminho mínimo |
| Ilustrações dependem de produção criativa | IDV-06 e HOME-01 atrasam | `Ilustracao` com fallback neutro desde a P0; aprovação da autora por ilustração |
| Projeto Supabase pausar sem atividade | Testes de dados falham | Keep-alive apontado para o projeto novo logo no início da P6 |
| Conteúdo do epílogo ainda é placeholder | LEI-03 no epílogo | O bloco "Próximo" vem do layout; o arquivo não é editado |
