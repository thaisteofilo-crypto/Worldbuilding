# Stories do Korú

O Storybook é a fonte da identidade (Emenda 5, 2026-11-03). Todo componente
de `components/**` que renderiza no navegador tem story aqui. A cobertura é
medida por `node scripts/storybook-cobertura.mjs` (SB-01).

## Fora do Storybook

Componentes que não rodam no navegador do Storybook (Server Components
assíncronos que leem dados no servidor). A parte visual deles está coberta
pelas stories dos filhos indicados.

- `components/home/hero.tsx` — Server Component assíncrono (lê imagens e faixas no servidor). Visual em Home/HeroCarrossel.
- `components/home/secoes.tsx` — Server Component assíncrono (`SecoesDaHome`). Visual em Home/Carrossel, Koru/CharacterDot e Grafismos/GrafismoDoppler.

## Verificadores (scripts/)

Com o Storybook rodando em http://localhost:6006:

- `node scripts/storybook-cobertura.mjs [--diff]` — componentes x stories (SB-01); com `--diff`, todo `components/**` alterado desde o último commit precisa de story alterada.
- `node scripts/storybook-verificar.mjs` — abre toda story e coleta pageerror, console.error e falha de render (SB-01).
- `node scripts/storybook-cantos.mjs` — elementos com borda ou fundo sem canto arredondado (FORM-02).
- `node scripts/storybook-forma.mjs` — botões que não são pílula nem círculo (FORM-01), famílias de fonte fora da Inter (TIP-01), transições duras (`linear`, `ease-in`, `all`, > 500ms) e movimento sob `prefers-reduced-motion` (MOV-01, MOV-03).

Todos aceitam `--base=<url>` (por exemplo o site em http://localhost:3200 com `--rotas`) e `--saida=<pasta>` para gravar JSON em `ux/evidencias/<ID>/`.

## Notas

- Fonte: o `@font-face` que o `@storybook/nextjs-vite` gera para `lib/fonts.ts` sai com a url sem aspas e o caminho com espaços, e o navegador descarta. `.storybook/fonte-inter.css` declara a mesma Inter com a url entre aspas e aponta `--font-inter` para ela (TIP-01). A checagem `fonte` reprova o nó de texto em Inter quando `document.fonts` não tem face Inter com status `loaded`.
- Tag `erro-esperado`: a story registra um `console.error` de propósito (ErroMundo) ou o React avisa de algo que só vale no cliente (o `<script>` inline de `mundo/casca-dica.tsx`, que no site vem do servidor). O verificador ignora o console dessas stories.
- Registro 2026-11-04 (F5, rodada 2), Storybook dev: 362 stories, 0 com erro; fonte 0; botões 0; cantos retos só em faixas de largura total. JSON em `ux/evidencias/F5-r2/` e `ux/evidencias/TIP-01/`. Build estático não refeito nesta rodada.

## Pareamento componente → story (2026-11-04, rodada 3)

Componentes alterados pelas frentes F1–F4 nesta rodada e a story revista
(SB-01). Conferido por mtime e leitura do diff; enquanto `stories/` não
estiver versionado, esta lista é a prova do pareamento.

| Componente | Story | O que mudou na story |
|---|---|---|
| `components/ui/accordion.tsx` | UI/Accordion, UI/Botões | `FocoNoGatilho`; gatilho pressionado e em foco na galeria (F1) |
| `components/ui/input.tsx`, `textarea.tsx`, `table.tsx`, `skeletons.tsx` | UI/Input, UI/Textarea, UI/Table, UI/Skeletons | notas: transição de fio/sombra/fundo 150ms; linha selecionada em negrito; parágrafo em 4 linhas de raio 6px (F1) |
| `components/home/hero-carrossel.tsx`, `carrossel.tsx` | Home/HeroCarrossel, Home/Carrossel, UI/Botões | story `Volta`; setas sage; pontos ink 60% (F2) |
| `components/home/audio-em-breve.tsx` | Home/AudioEmBreve | nota MOB-01 (quebra em duas linhas) |
| `components/nav/site-header.tsx`, `item-menu.tsx`, `menu-sheet.tsx` | Nav/*, UI/Botões | "Buscar" fora; "Entrar" em pílula e em círculo (F2) |
| `components/koru/section-header.tsx` | Koru/SectionHeader | título e setas em linhas separadas (F2) |
| `components/leitura/painel-leitura.tsx` | Leitura/PainelLeitura | story `MaisFechando` (F3) |
| `components/leitura/cromo-leitura.tsx` | Leitura/CromoLeitura | nota A11Y-03 (`inert` no fim) |
| `components/leitura/sumario-tardio.tsx` | Leitura/SumarioTardio | nota A11Y-05 (`aria-controls`, `aria-busy`) |
| `components/perguntas/pergunte.tsx` | Perguntas/Pergunte | story `Offline` (F3) |
| `components/lore/ficha.tsx`, `glossario-botao.tsx` | Lore/Ficha, Lore/GlossarioBotao | notas: DETALHES_SUAVE, `.press-grande`, `aria-busy` |
| `components/admin/menu-opcoes.tsx` | Admin/MenuOpcoes | story `ComItemDesabilitado` (F4) |
| `components/admin/grade-imagens.tsx` | Admin/GradeImagens | story `ComBusca` (F4) |
| `components/admin/docs-editor/editor-de-texto.tsx` | Admin/EditorDeTexto, UI/Botões | nota da prop `controle`; "Salvo" na galeria (ADM-05) |
| `components/admin/documento.tsx` | Admin/Documento, UI/Botões | story `SalvoAbreHistorico` (ADM-05) |
| `components/admin/configuracoes.tsx` | Admin/Configuracoes | story `SalvarFalhaTentarDeNovo` (HEU-01); nota do h2 (A11Y-06) |
| `components/admin/lista-conversas.tsx` | Admin/ListaConversas | nota "Desfazendo…" (HEU-03) |
| `components/admin/lista-textos.tsx`, `banners.tsx`, `primeiros-passos.tsx`, `leitoras.tsx` | Admin/ListaTextos, Admin/Banners, Admin/PrimeirosPassos, Admin/Numeros | notas: DETALHES_SUAVE; legenda com a personagem (A11Y-07) |
| `components/admin/cartoes-painel.tsx`, `admin-nav.tsx`, `novo-texto.tsx`, `publicar-controle.tsx` | Admin/CartoesArquivo, Admin/AdminNav, Admin/NovoTexto, Admin/PublicarControle | notas da rodada |
| — | Fundamentos/Movimento | receitas novas: painel "Mais", campos, pontos do carrossel |

- Registro 2026-11-04 (F5, rodada 3): cobertura 107/107; Storybook dev 387 stories, 0 com erro fora das 7 marcadas `erro-esperado`; cantos retos só nas faixas de largura total (fim de texto e rodapé). Build estático refeito em 2026-11-04 (`storybook-static/`), 392 stories, 0 com erro e 0 capas vazias depois de acrescentar as 11 capas de Admin/GradeImagens › ComBusca em `.storybook/grafismos.json`. Registros em `ux/evidencias/F5-r3/`.

## Pareamento componente → story (2026-11-04, rodada 4)

| Componente | Story | O que mudou na story |
|---|---|---|
| `components/home/hero-carrossel.tsx`, `hero.tsx` | Home/HeroCarrossel | docs e story `Volta`: o script antes da 1ª pintura passa o `inert` e a pílula preta para o Livro (F2) |
| `components/home/continuar.tsx` | Home/Continuar | nota do `suppressHydrationWarning` (classe trocada pelo script do hero) |
| `components/nav/site-header.tsx` | Nav/SiteHeader, Fundamentos/Movimento | nota: só translate anima (IDV-03); receita "Cabeçalho na leitura" |
| `components/chat/chat-global.tsx`, `chat-global.module.css`, `use-arrastar.ts` | Chat/ChatGlobal, Fundamentos/Movimento | story `AcimaDoSumario` (F3); receita "Chat sobre a pilha" |
| `components/leitura/painel-leitura.tsx` | Leitura/PainelLeitura | story `MundoSemChat` (F3) |
| `components/leitura/rotulo-capitulo.tsx` | Leitura/RotuloObra | story `RotuloDeIndice` (CLASSE_ROTULO, DIAG-01) |
| `components/admin/abas.tsx` | Admin/Abas, UI/Botões | story `PaginasDoSite` (F4); abas `encaixar` na galeria |
| `components/admin/docs-editor/editor-de-texto.tsx` | Admin/EditorDeTexto, UI/Botões, Fundamentos/Movimento | story `MaisNaLinhaVazia` (F4); "+" fechado e aberto na galeria; receita "+ da linha vazia" |

- Registro 2026-11-04 (F5, rodada 4): cobertura 107/107; Storybook dev 398 stories, 0 com erro fora das 7 `erro-esperado` (a `nav-estadotela--nao-encontrado` herdou o console da story anterior; isolada, 0). Build estático refeito (`storybook-static/`, 16:24): 398 stories, 0 com erro, 0 capas vazias, 0 grafismos 404. Servido em host http não seguro, Leitura/CromoLeitura quebra em `crypto.randomUUID` (lib/analytics); em localhost/https não. Cantos retos só em faixas de largura total: fim de texto (F3), rodapé (F2) e o espaçador do mini-player em Audio/AudioRoot (F3). Registros em `ux/evidencias/F5-r4/`.
