# 08 · Skills e referências para tornar o Korú um case

Data: 2026-11-03 · Branch: `stage` · Escopo: `koru-site/koru-viewer` + `koru-site/ux/`.
Objetivo: definir quais skills usar em cada frente, quais referências públicas seguir e o que falta para o projeto funcionar como case de portfólio.
Restrições que valem para todo o documento: decisões da autora de 2026-11-03 (só Inter, botões redondos, cantos arredondados, movimento leve, parcimônia, Storybook como fonte da identidade) e "Decisões travadas" de `GOAL-META-69.md`.

---

## 1. Skills instaladas

### 1.1 Inventário relevante

| Skill | Origem | O que entrega | Uso no Korú |
|---|---|---|---|
| `emil-design-eng` | emilkowalski/skills | Critério de animação e polimento (quando animar, curva, duração, interrupção) | Base de todo movimento. Ler antes de qualquer transição |
| `animate` | emilkowalski/skills | Constrói uma animação do zero, na ordem certa de decisões | Implementar transições novas (carrossel, sheet, player) |
| `improve-animations` | emilkowalski/skills | Auditoria do código de movimento + planos executáveis | Rodar uma vez por ciclo na F1 |
| `find-animation-opportunities` | emilkowalski/skills | Lista onde falta movimento e onde não deve haver | Antes de animar; filtra excesso |
| `review-animations` | emilkowalski/skills | Revisão estrita contra as regras do autor | Instalada em `~/.claude/skills`, só carrega se chamada pelo nome |
| `animation-vocabulary` | emilkowalski/skills | Glossário de termos de movimento | Escrever pedidos precisos aos agentes |
| `apple-design` | emilkowalski/skills | HIG traduzido para web: springs, gestos, materiais, reduced-motion | Sheets, gestos no mobile, tipografia (tracking, leading) |
| `mobile-native` | emilkowalski/skills | Correções de mobile: 100vh, safe-area, tap highlight, zoom em input | F2/F3 (auditoria mostrou 0 `safe-area-inset`, 28 `100vh`) |
| `ask-sonner` | emilkowalski/skills | Toasts com Sonner | Admin (salvar, publicar, desfazer) |
| `pick-ui-library` / `prototype` | emilkowalski/skills | Escolha de biblioteca / variações alternáveis de um componente | Só por nome. `prototype` serve para gerar antes/depois |
| `impeccable` | comunidade | Crítica, auditoria, polimento, hierarquia, carga cognitiva, a11y, copy | Revisor geral de tela; F2, F3, F4 |
| `ui-ux-pro-max` | comunidade | Base pesquisável de estilos, paletas, padrões UX, a11y | Consulta de padrões (busca, estados vazios, formulários) |
| `design-taste-frontend` | comunidade | Anti "cara de template", checagem pré-entrega | Revisão de home e capas |
| `redesign-existing-projects` | comunidade | Auditoria de padrões genéricos de IA em projeto existente | Passe final antes de capturar "depois" |
| `frontend-design` | anthropics/skills | Direção visual intencional | Só para telas novas; identidade já está travada |
| `design-system` | comunidade | Tokens em 3 camadas (primitivo, semântico, componente) | Documentar tokens no Storybook |
| `ui-styling` | comunidade | shadcn/Radix + Tailwind acessível | Componentes do admin (dialogs, menus, tabelas) |
| `koru-design` | projeto | Design System Korú | Fonte local; ler antes de qualquer UI |
| `voz-thais` | projeto | Voz da autora | Microcopy literário, estados vazios do leitor, textos do case |
| `humanizer` | comunidade | Remove marcas de texto de IA | Revisar o texto do case e o copy do admin |
| `dataviz` | built-in | Gráficos coerentes e acessíveis | Painel do admin (leituras, leads) e gráficos do case |
| `ponytail-review` / `ponytail-audit` | comunidade | Caça excesso de código | F4 (editor do admin tem 1.592 LOC e 40 botões) |
| `slides` | comunidade | Apresentação HTML | Versão em slides do case |

Não servem a este projeto: família `market-*`, `banner-design`, `brand` (identidade já fechada), `overlens-graficos` (outro cliente), `design` (geração de logo; logo travado).

### 1.2 Mapa frente → skills

| Frente | Primárias | Secundárias | Revisão |
|---|---|---|---|
| **F1 · movimento + UI base** (botões, cantos, transições, tokens, Storybook) | `emil-design-eng`, `animate`, `koru-design` | `apple-design`, `animation-vocabulary`, `design-system` | `review-animations`, `improve-animations` |
| **F2 · home, nav, mundo** (carrossel por obra, nav Bíblia·Contos·Livro, 13 regras) | `koru-design`, `impeccable`, `mobile-native` | `apple-design` (gesto do carrossel), `find-animation-opportunities`, `design-taste-frontend` | `redesign-existing-projects` |
| **F3 · leitura, áudio, busca** (`LeituraShell`, "Áudio em breve", busca) | `impeccable`, `mobile-native`, `voz-thais` | `ui-ux-pro-max` (busca, estados vazios), `apple-design` (tipografia, sheet) | `emil-design-eng` (player e progresso sem saltos) |
| **F4 · admin** (sem jargão, editor estilo Docs) | `impeccable`, `ui-styling`, `ask-sonner` | `ponytail-review`, `dataviz`, `humanizer` (copy) | `ui-ux-pro-max` (formulários) |
| Transversal · acessibilidade | `impeccable` (harden/audit) | `ui-ux-pro-max`, `apple-design` (reduced-motion) | testes `@axe-core/playwright` já no projeto |
| Transversal · case | `humanizer`, `voz-thais`, `slides`, `dataviz` | `prototype` (antes/depois) | `redesign-existing-projects` |

### 1.3 Skills externas recomendadas (não instaladas)

| Skill | Repositório | Por quê | Instalação (só documentado) |
|---|---|---|---|
| `break-ui` | emilkowalski/skills | Testa telas com dados extremos (títulos longos, listas vazias, contagens altas). Útil para personagens, busca e admin | `npx skills@latest add emilkowalski/skills --skill break-ui` |
| `animation-performance` | emilkowalski/skills | Diagnostica queda de quadros; liga movimento à meta de desempenho (prioridade nº 1 do GOAL-META-69) | `npx skills@latest add emilkowalski/skills --skill animation-performance` |
| `remove-animations` | emilkowalski/skills | Corta movimento desnecessário; reforça a decisão (5) de parcimônia | `npx skills@latest add emilkowalski/skills --skill remove-animations` |
| `web-design-guidelines` | vercel-labs/agent-skills | Revisão contra as Web Interface Guidelines (~100 regras: interações, animação, layout, conteúdo, formulários, desempenho) | `npx skills add https://github.com/vercel-labs/agent-skills --skill web-design-guidelines` |

Alternativa sem instalar: baixar o `AGENTS.md` de `vercel-labs/web-interface-guidelines` e citá-lo nos prompts de revisão.

---

## 2. Referências públicas

### 2.1 Práticas de interface e movimento

| Fonte | Ideia central | Regra aplicável ao Korú |
|---|---|---|
| Emil Kowalski (`emilkowalski/skills`, animations.dev) | Animar só com propósito; UI rápida | Animação de UI < 300 ms; nunca `ease-in` em entrada; não partir de `scale(0)` (usar 0.95 + opacidade); stagger 30–80 ms |
| Rauno Freiberg, "Invisible Details of Interaction Design" (rauno.me), Devouring Details | Detalhes invisíveis: tempo, física, previsibilidade de gesto | Movimento nasce de onde o gesto começa; gesto interrompível; nada anima em atalho de teclado |
| Vercel Web Interface Guidelines | Lista verificável de regras | `prefers-reduced-motion` sempre; animar só `transform`/`opacity`; nunca `transition: all`; input do usuário interrompe animação; `:focus-visible`; alvo ≥ 24 px (44 px no mobile); estado na URL; restaurar scroll no voltar; `aria-live` em toasts |
| Apple HIG (Motion, Accessibility) | Movimento físico, com propósito, opcional | Springs sem bounce em UI de leitura; reduced-motion troca deslocamento por fade; feedback imediato ao toque |
| Material 3 Motion | Tokens de curva e duração | Entrada `cubic-bezier(0.05, 0.7, 0.1, 1)` (emphasized decelerate); curtos 50–200 ms; entrada ~400 ms, saída ~200 ms (saída mais curta que entrada) |
| WCAG 2.2 (2.3.3, 2.5.8, 1.4.6) | Acessibilidade formal | Animação de interação desativável; alvo mínimo; contraste ≥ 7:1 (já travado) |

### 2.2 Tokens de movimento propostos (síntese das fontes, compatível com a decisão 4)

| Token | Valor | Uso |
|---|---|---|
| `--ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` | Padrão de entrada e hover |
| `--ease-in-out` | `cubic-bezier(0.77, 0, 0.175, 1)` | Elemento que muda de lugar na tela (carrossel) |
| `--dur-press` | 120–160 ms | Pressionar botão (`scale(0.97)`) |
| `--dur-ui` | 200 ms | Popover, menu, toast |
| `--dur-sheet` | 300–400 ms | Sheet, drawer, troca de slide |
| `--dur-page` | ≤ 400 ms, só opacidade | Troca de rota no leitor |
| reduced-motion | só opacidade, ≤ 150 ms | Qualquer item acima |

Registrar estes tokens em `stories/fundamentos/` com demonstração viva (decisão 6).

### 2.3 Plataformas literárias e narrativas imersivas premiadas

| Projeto | Reconhecimento | O que aproveitar | O que evitar |
|---|---|---|---|
| Nomadic Tribe (makemepulse) | Site of the Year 2019, FWA e Awwwards | Conto ilustrado com ritmo de leitura controlado; som como camada opcional | WebGL pesado no carregamento inicial |
| My Little Storybook (Lusion) | Awwwards SOTD, 2021 | Virada de página como gesto físico; áudio ambiente | Dependência de shader; peso do bundle |
| Storia (Awwwards) | Listado no Awwwards | Mistura leitura e imagem sem trocar de contexto | Excesso de cena entre parágrafos |
| "What If Orwell Had a Website?" (Mathias Holm) | Designrush | Tema da obra traduzido em interface (vigilância → UI). Paralelo: física da memória → luz e Bomi Veh na UI | Efeito que compete com o texto |
| Coleção "Interactive Narratives" (Awwwards, Mireia Ortega) | Curadoria de SOTDs (Gucci Beauty Wishes, Kerrygold Magical Pantry) | Repertório de transições narrativas | Linguagem publicitária |
| switch-lit.com/library | Referência de destino do projeto (ver `01`–`05`) | Biblioteca literária limpa, leitura primeiro | (já analisado) |

Leitura para o Korú: os premiados ganham pela coerência entre tema e interface, não pela quantidade de efeito. A física de memória (luz do teto, Bomi Veh, frequência azul-fria de Temiku) pode virar linguagem de UI com recursos leves: gradiente de luz vindo de cima, fosforescência lateral discreta, sem WebGL no caminho crítico. Isso protege a meta de LCP e a decisão 5.

---

## 3. O que transforma o projeto em case

### 3.1 Elementos de um case de design

| Elemento | O que é | Estado no Korú | Falta |
|---|---|---|---|
| Problema e contexto | Por que o projeto existe, para quem | `CLAUDE.md`, `01`–`05` | Resumo de 1 parágrafo para leitor externo |
| Papel e equipe | Quem fez o quê | Autora + agentes Claude Code | Explicar o fluxo autora + agentes (é diferencial) |
| Pesquisa | Benchmarks e referências | `01`–`05`, este `08` | Síntese visual (1 painel) |
| Decisões registradas | Escolha, alternativa, motivo | Espalhadas: GOAL-META-69, decisões de 2026-11-03 | Registro único no formato ADR curto (decisão, contexto, consequência, data) |
| Sistema de design | Tokens, componentes, regras | Storybook com 100 stories, `koru-design` | Página "Introdução" no Storybook; tokens de movimento; build estático publicado |
| Antes/depois | Mesma tela, mesma viewport, dois estados | `ux/evidencias/`, `_pw-visual` | Pares padronizados por tela do inventário (§5 de CRITERIOS) |
| Métricas | Números comparáveis | Rubrica 0–10 (70 critérios), LCP ~4 s, A11y 100, CLS 0, LOC do admin, limite de toques | Tabela única antes → depois |
| Processo | Ciclos, revisão, regressão | `orquestracao/`, BACKLOG | Linha do tempo de 1 tela |
| Aprendizados | O que mudou de ideia | Não existe | 3–5 pontos honestos (ex.: Doppler descartado, galeria fora) |

### 3.2 Métricas que o projeto já consegue medir

| Métrica | Fonte | Antes (registrado) | Como medir depois |
|---|---|---|---|
| LCP mobile | `scripts/medir-perf.mjs` | ~4 s | Mediana de 3, Lighthouse mobile |
| JS inicial gzip | build | ~258 KB | Mesmo script |
| Acessibilidade Lighthouse | idem | 100 | Manter |
| Violações axe por tela | `@axe-core/playwright` | ver `evidencias/A11Y-*` | Suite e2e |
| Nota média da rubrica | `CRITERIOS-DE-SUCESSO.md` §2 | por frente | Regressão final dos 70 critérios |
| Toques por tarefa | §4 dos critérios | limites definidos | Roteiro Playwright contando cliques |
| Botões no editor do admin | `06-auditoria-atual.md` | 40 botões, 1.592 LOC | Contagem estática |
| Textos 8–11 px / alvos < 32 px | `06` | 139 / 74 | grep |
| `100vh` vs `svh/dvh`, `safe-area` | `06` | 28 vs 9; 0 | grep |
| Componentes sem canto arredondado | `cantos.mjs` | a medir | Mesmo script |
| Stories com erro | `verificar.mjs` | a medir | Mesmo script, meta 0 |

### 3.3 Storybook como peça do case

| Item | Estado | Ação |
|---|---|---|
| Stories | 100 em 14 grupos (`fundamentos`, `ui`, `leitura`, `admin`...) | Manter atualizado a cada mudança (decisão 6) |
| Addons | Nenhum configurado em `.storybook/main.ts` | Avaliar `@storybook/addon-a11y` (axe por story) e `@storybook/addon-docs` (página MDX de introdução). Instalação só com aprovação da autora |
| Build estático | Script `build-storybook` existe; capas do grafismo ficam vazias no estático | Resolver antes de publicar como vitrine |
| Teste visual | Não há | Opcional: Chromatic (cobra por snapshot) ou capturas Playwright próprias (já usadas) |

---

## 4. As 10 práticas mais importantes

| # | Prática | Fonte | Verificação |
|---|---|---|---|
| 1 | Animar só com propósito; ações frequentes e atalhos de teclado não animam | Emil, Vercel | `find-animation-opportunities` / `review-animations` |
| 2 | UI < 300 ms, entrada com ease-out, saída mais curta que entrada, nunca `ease-in` em entrada | Emil, Material 3 | grep por `ease-in` e `duration-` > 300 |
| 3 | Animar só `transform` e `opacity`; nunca `transition: all` | Vercel, Emil | grep `transition-all` |
| 4 | `prefers-reduced-motion` em toda animação: troca deslocamento por fade curto | Apple HIG, WCAG 2.3.3 | Playwright com `reducedMotion: "reduce"` |
| 5 | Animação interrompível; o gesto e o clique sempre vencem | Rauno, Apple, Vercel | Teste manual em carrossel e sheet |
| 6 | Alvo ≥ 44 px no mobile, `:focus-visible` visível, semântica nativa (`<a>`, `<button>`) | Vercel, WCAG 2.5.8 | axe + grep `h-6/7/8` |
| 7 | Mobile nativo: `svh/dvh`, `safe-area-inset`, sem zoom em input (≥ 16 px), sem tap highlight | `mobile-native` | grep + aparelho real |
| 8 | Estado na URL e scroll restaurado ao voltar (capítulo, posição, busca) | Vercel | e2e de voltar/avançar |
| 9 | Parcimônia: uma ação principal por tela, menos números e botões; destrutivo com desfazer | Decisão 5, Vercel, `impeccable` | Contagem de botões por tela; limite de toques §4 |
| 10 | Toda mudança registrada: story atualizada, decisão com data, captura antes/depois, métrica | Prática de case | Checklist de PR: story + evidência em `ux/evidencias/<ID>/` |

---

## 5. Fontes

- emilkowalski/skills: https://github.com/emilkowalski/skills
- Vercel Web Interface Guidelines: https://github.com/vercel-labs/web-interface-guidelines · skill: https://github.com/vercel-labs/agent-skills
- anthropics/skills (frontend-design): https://github.com/anthropics/skills
- Rauno Freiberg, Invisible Details of Interaction Design: https://rauno.me/craft/interaction-design · https://devouringdetails.com
- Material 3 Motion: https://m3.material.io/styles/motion/easing-and-duration
- Apple HIG Motion: https://developer.apple.com/design/human-interface-guidelines/motion
- Awwwards Interactive Narratives: https://www.awwwards.com/mireia_ortega/collections/interactive-narratives/
- Nomadic Tribe (Site of the Month): https://awwwards.com/nomadic-tribe-by-makemepulse-wins-site-of-the-month-february.html
- My Little Storybook: https://www.awwwards.com/sites/my-little-storybook
- Storia: https://www.awwwards.com/sites/storia-original-short-story
- What If Orwell Had a Website: https://www.designrush.com/best-designs/websites/what-if-orwell-had-a-website-website-design
- Case de UX (estrutura): https://careerfoundry.com/en/blog/ux-design/ux-case-study/ · https://blog.uxfol.io/ux-case-study-template/
- Storybook visual testing: https://storybook.js.org/docs/writing-tests/visual-testing · Porsche tech radar: https://opensource.porsche.com/porschedigital-technology-radar/tools/storybook/

Ressalva: contagens de skills, datas e prêmios de terceiros vieram em parte de espelhos e agregadores; conferir na fonte primária antes de citar no case público.
