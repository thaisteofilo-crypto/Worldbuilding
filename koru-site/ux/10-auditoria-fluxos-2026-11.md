# 10. Auditoria real dos fluxos de clique e da parcimônia (2026-11-03)

| Campo | Valor |
|---|---|
| Data | 2026-11-03 |
| Ambiente | `next dev` em http://localhost:3200, `KORU_OFFLINE=1` (Supabase fora; admin sem login; escritas vão para o stub em memória) |
| Método | Scripts Playwright próprios (chromium), 390×844 com toque (`isMobile`) e 1440×900. Toque = clique/tap/Enter que muda o estado (regra da §4). |
| Evidências | `koru-site/ux/evidencias/auditoria-2026-11-03/` (100 capturas: `<rota>-m.png` / `<rota>-d.png` de 31 rotas + capturas dos fluxos) |
| Limitação | Medido em dev, não em build de produção (regra 4 da §1). Login, upload real de áudio/imagem e IA não são executáveis offline. |

Efeito colateral: o teste da tarefa 18 tirou do ar "O que ela é" e "Manhãs" no stub em memória; os dois foram publicados de volta pela própria lista (verificado: nenhum rascunho restante). Uma pergunta de teste ("Por que a luz vem do teto?") ficou na fila de moderação do stub.

---

## 1. Tarefas da §4: toques medidos

Legenda: ✅ dentro do limite · ❌ acima do limite · ⚠️ dentro do limite com ressalva · — fora do escopo offline.

| # | Tarefa | Mobile medido | Limite m | Desktop medido | Limite d | Caminho medido | Resultado |
|---|---|---|---|---|---|---|---|
| 1 | Primeira leitura até o 1º parágrafo do cap. 1 | 2 | 1 | 1 | 1 | m: aba "A História de Temiku (4 de 4)" → "Começar a ler" (ou Menu → Livro). d: cabeçalho "Livro". 0 rolagem nos dois. | ❌ m / ✅ d |
| 2 | Retomar no parágrafo exato | 1 | 1 | 1 | 1 | O CTA do slide 1 vira "Continuar: X"; o slide 4 leva a `/livro/03#p-40`. Só no mesmo aparelho (sem conta offline). | ✅ |
| 3 | Ir ao próximo texto | 1 | 1 | 1 | 1 | "Próximo: …" no fim (alvo 354×48 m, 181×48 d). Epílogo → "Próximo: Amara". | ✅ |
| 4 | Ir à seção/capítulo N (meio do texto) | 2 | 2 | rolagem até o topo + 1 | 1 | m: Sumário → item. d: o painel lateral só é sticky quando cabe na janela (`painel-fixo.tsx`); no livro (13 itens) não cabe, então no meio do texto não há nenhum controle. O Menu do desktop não tem sumário. | ✅ m / ❌ d |
| 5 | Ajustar o tamanho do texto | 2 + rolagem na folha | 2 | rolagem até o topo + 1 | 2 | m: Sumário → (rolar 14 itens) → A+. d: A−/A+ no painel lateral, que some no meio do texto. | ⚠️ m / ❌ d |
| 6 | Ouvir o texto | 1 | 1 | 1 | 1 | Botão flutuante "Ouvir <título>" (m) / "Ouvir" no painel (d). Dev toca o som demo; produção mostra "Áudio em breve". | ✅ |
| 7 | Ouvir a partir do parágrafo visível | 2 | 2 | rolagem até o topo + 1 | 2 | m: Sumário → "Ouvir daqui". d: "Ouvir daqui" só no painel lateral (some no meio). | ✅ m / ❌ d |
| 8 | Significado de um termo | 1 | 1 | 1 | 1 | Toque no termo sublinhado → popover. Alvo 77×47 (m). | ✅ |
| 9 | Ficha de um personagem citado | 2 | 2 | 2 | 2 | Termo "Temiku" → "Ver no Mundo" (leva a `/personagens/temiku?de=…`). Alternativa m: Sumário → "Neste capítulo: Temiku". | ⚠️ rótulo errado |
| 10 | Ficha de qualquer personagem a partir de `/` | 3–4 | 2 | 3 (ou 2 + digitação pela busca) | 2 | m: Menu → Bíblia → Sumário → Personagens → ficha, ou rolagem de ~7 000 px em `/mundo`. d: Bíblia → âncora "Personagens" → ficha. O slide "Nove personagens" da home leva ao conto de Temiku, não aos personagens. | ❌ |
| 11 | Ler o conto do personagem a partir da ficha | 1 | 1 | 1 | 1 | "Ler o conto de X" na dobra. | ✅ |
| 12 | Buscar e abrir resultado | 3 + digitação | 3 | 2 (home, mundo, ficha) / 3 (leitura) | 2 | m: não existe busca global; só Menu → Bíblia → campo de `/mundo` → resultado. d: "Buscar" no cabeçalho da home; nas páginas de leitura o cabeçalho é outro (Menu + "Livro"), então Menu → "Buscar no Korú" → resultado. | ⚠️ m / ❌ d em leitura |
| 13 | Perguntar ao mundo | 1 + digitação | 2 | 1 + digitação | 2 | Campo + "Enviar". m offline: fica em "O mundo está respondendo…" sem fim e sem erro. d: mostra a resposta de teste. | ✅ (estado de erro ausente no m) |
| 14 | Abrir e fechar imagem da galeria | — | — | — | — | Decisão travada: galeria fora do site. `/galeria` → 404. | — |
| 15 | Entrar no admin | — | 1 login | — | 1 login | Offline o proxy libera tudo. `/admin/login` → 404 (correto). | — |
| 16 | Publicar um texto | 1 | 3 | 1 | 3 | Linha do rascunho → "Publicar" → toast "Publicado. Desfazer". No documento: "Publicar" no rodapé fixo. | ✅ |
| 17 | Agendar um texto | inexistente | 5 | inexistente | 5 | "Opções" do documento só tem: Ver como leitora, Tirar do ar, Arquivar. | ❌ |
| 18 | Desfazer publicação/arquivamento | 1 | 1 | 1 | 1 | Toast "Saiu do ar. Desfazer" / "Publicado. Desfazer". | ✅ |
| 19 | Subir e publicar áudio | ≥1 + arquivo (não concluível offline) | 3 ações | idem | 3 ações | Documento → rolar o texto inteiro (≈28 mil caracteres) → "Escolher áudio". | ⚠️ |
| 20 | Gerar post | 1 até a prévia + 1 por download | 2 + 1 | 1 + 1 | 2 + 1 | "Gerar post" no rodapé → folha com Feed/Story/Link, "Baixar os três", "Copiar link" com UTM. | ✅ |
| 21 | Trocar qualquer imagem | 3 + arquivo | 4 | 3 + arquivo | 4 | Arquivo → Imagens → toque na capa → seletor. Banners: Arquivo → "Enviar imagem" (2). Upload não concluível offline. | ✅ (não concluído) |
| 22 | Abrir painel de leitoras | 1 | 1 | 1 | 1 | Aba "Leitoras". | ✅ |
| 23 | Quantas terminaram a história X | 1 | 2 | 1 | 2 | A barra de cada história já diz "7 terminaram". Só 3 histórias aparecem (dados demo); uma história fora das 3 não tem caminho. | ⚠️ |
| 24 | Onde abandonam a história X | 2 | 2 | 2 | 2 | Leitoras → barra da história → `/admin/leitoras/livro/01?periodo=7d` com marcas na margem. | ✅ |
| 25 | Aprovar/ocultar conversa pública | 3 | 3 | 3 | 3 | Arquivo → "Perguntas e cadastros" → "Aprovar". | ✅ |
| 26 | Ver se o site está saudável | 0 | 0 | 0 | 0 | "Tudo no ar" logo abaixo da saudação. | ✅ |

Placar: 15 ✅, 5 ⚠️, 5 ❌ (1 m, 4 d, 10, 12 d em leitura, 17), 1 fora do escopo (14) e 1 não medível (15).

---

## 2. Varredura automática por rota

Medidas em cada rota e viewport: interativos visíveis, interativos na dobra, alvos < 44 px (m) / < 24 px (d), botões com fundo/borda e raio < metade da altura, caixas com borda/fundo sem canto, transições `linear`/`ease-in`/> 600 ms, erros de console.

| Rota | Status | Interativos (m/d) | Na dobra (m/d) | Números no texto | Observação automática |
|---|---|---|---|---|---|
| `/` | 200 | 71 / 74 | 14 / 17 | 30 | 3 CTAs na dobra mobile ("Começar pelo Mundo", "Ouvir as regras", "Ler") + 4 abas + 2 setas |
| `/entrar` | 200 | 11 / 14 | 8 / 11 | 0 | checkbox "Não contar minhas leituras" 24×24 no mobile |
| `/livro/01` | 200 | 29 / 49 | 9 / 9 | 0 | — |
| `/livro/epilogo` | 200 | 20 / 40 | 8 / 7 | 0 | — |
| `/contos/amara` | 200 | 27 / 38 | 8 / 8 | 0 | — |
| `/biblia/parte-01` | 200 | 39 / 47 | 9 / 17 | 15 | d: A−/A+, Topo, "Conversar sobre este texto" na dobra |
| `/biblia/glossario-de-koru` | 200 | 70 / 79 | 5 / 14 | 75 | — |
| `/mundo` | 200 | 20 / 30 | 5 / 15 | 21 / 22 | página de 9 441 px (m); 1º link de personagem a 7 680 px (d) |
| `/personagens/temiku` | 200 | 11 / 14 | 4 / 12 | 0 | d: 4 links de conexão sem nome acessível |
| `/personagens/oruku` | 200 | 10 / 13 | 4 / 11 | 0 | idem (3 links) |
| `/galeria`, `/workflow`, `/briefing`, `/admin/login` | 404 | 6 / 9 | 5 / 8 | 0 | 404 na identidade (correto) |
| `/perguntas-ao-mundo` | 200 | 10 / 13 | 8 / 11 | 0 | — |
| `/perguntas-ao-mundo/abc` | **200** | 6 / 9 | 4 / 7 | 0 | renderiza "Este caminho não existe" com status 200 (soft 404) |
| `/conversar` | 200 → `/perguntas-ao-mundo` | — | — | — | redireciona (correto) |
| `/manutencao` | 200 | 12 / 12 | 6 / 4 | 0 | — |
| `/admin` | 200 | 79 / 79 | 10 / 18 | 15 | d: 4 "Tirar do ar" na dobra; 34 no total |
| `/admin/arquivo` | 200 | 38 / 38 | 7 / 16 | 0 | página de 3 414 px: cartões + todos os banners com upload e descrição |
| `/admin/arquivo/home` | 200 → configurações | — | — | — | redireciona |
| `/admin/arquivo/banners`, `/admin/banners` | 200 → `/admin/arquivo` | — | — | — | redireciona; durante o carregamento o skeleton do admin é `rounded-none` |
| `/admin/arquivo/imagens` | 200 | 53 / 53 | 12 / 16 | 1 | 7 748 px de altura (m) |
| `/admin/arquivo/cadastros` | 200 | 8 / 8 | 7 / 7 | 0 | — |
| `/admin/arquivo/conversas` | 200 | 11 / 11 | 10 / 10 | 9 | — |
| `/admin/arquivo/configuracoes` | 200 | 15 / 15 | 9 / 9 | 1 | — |
| `/admin/leitoras` | 200 | 13 / 13 | 11 / 11 | 29 | 4 números grandes + 5 números por barra |
| `/admin/texto/novo` | 200 | 11 / 11 | 10 / 10 | 0 | — |
| `/admin/texto/livro/01` | 200 | 32 / 32 | 10 / **28** | 3 | d: 28 ações na dobra; barra de ferramentas transborda à direita; barra fixa do rodapé sem canto |

Sem erros de console além do 404 esperado. Nenhum botão quadrado encontrado nas rotas (todos com raio ≥ metade da altura). Nenhuma transição `linear`, `ease-in` ou > 600 ms detectada em runtime.

---

## 3. Problemas por tela

### 3.1 Leitor

| Tela | Problema | Tipo | Arquivo provável | Frente |
|---|---|---|---|---|
| `/` mobile | Tarefa 1 exige 2 toques: "Começar a ler" só aparece no slide 4. A dobra tem 3 CTAs do slide 1 + 4 abas + 2 setas. A decisão travada (o Mundo vem primeiro) se mantém; falta um caminho de 1 toque para o livro que não tire o protagonismo do Mundo. | toques, parcimônia | `components/home/hero.tsx`, `components/home/hero-carrossel.tsx` | F2 |
| `/` | O slide "Nove personagens (3 de 4)" tem "Ler" → `/contos/temiku`: promete personagens e entrega um conto. Mesmo erro em "Comece por aqui". | hierarquia | `components/home/hero.tsx:83`, `components/home/comece-por-aqui.tsx:16` | F2 |
| `/` | Rótulos "(1 de 4)" nas abas e "01 · Mundo" no cartão são números que não ajudam a leitora. | parcimônia | `components/home/hero-carrossel.tsx` | F2 |
| Leitura desktop | O painel lateral (Ouvir, Ouvir daqui, Sumário, A−/A+, Neste capítulo) só fica fixo se couber na janela. No livro não cabe a 900 px, então no meio do texto não há sumário, áudio a partir daqui nem tamanho da letra (tarefas 4, 5 e 7 ❌). | toques | `components/leitura/painel-fixo.tsx`, `components/leitura/leitura-shell.tsx:147` | F3 |
| Leitura desktop | O painel lateral traz "Modo imersivo", "Topo" e "Conversar sobre este texto" além do essencial. A lista do sumário fica cortada no rodapé da dobra. | parcimônia | `components/leitura/painel-leitura*` | F3 |
| Leitura (todas) | Faixa "Comece pelo Mundo → Leia as regras antes das obras" acima do título em todo capítulo, conto e epílogo, inclusive para quem já leu o Mundo. Empurra o 1º parágrafo e repete a mesma mensagem. | parcimônia | `components/mundo/dica-mundo.tsx` | F3 |
| Leitura desktop | O cabeçalho de leitura (Menu + "Livro") difere do da home (Bíblia · Contos · Livro · Buscar). Sem "Buscar" visível, a tarefa 12 vira 3 toques. | consistência, toques | `components/nav/site-header.tsx` | F2 |
| Sumário mobile | A−/A+ ficam depois de 13 capítulos + epílogo (rolagem dentro da folha). Na folha ainda aparecem "Topo" e "Conversar sobre este texto". | hierarquia, parcimônia | `components/leitura/cromo-leitura*`, `painel-leitura*` | F3 |
| Popover de termo | Para personagem, o link diz "Ver no Mundo" mas abre a ficha. No mobile há um botão "Fechar" a mais (o toque fora já fecha). | rótulo | `components/lore/glossario-sheet.tsx:49` | F3 |
| Mini-player mobile | Ancorado embaixo, dividindo a faixa com "Sumário". O estado "carregando o áudio" só aparece no `aria-label`, sem nenhum sinal visual além do ícone. | estado | `components/audio/*` | F3 |
| `/mundo` | 9 441 px no mobile; personagens a ~7 000 px. Sem atalho de personagens na dobra, a tarefa 10 dá 3–4 toques. A dobra mobile só tem o campo de busca e "Sumário". | parcimônia, toques | `app/(viewer)/mundo/page.tsx` | F2 |
| Menu mobile | Sem "Buscar" (o desktop tem "Buscar no Korú"), sem Personagens e sem Perguntas ao mundo. "Bíblia" leva a `/mundo` (decisão travada, mas sem nenhuma pista). | navegação | `components/nav/menu-sheet.tsx` | F2 |
| `/personagens/[nome]` | Os links de conexões (avatares) não têm nome acessível: o leitor de tela ouve só "link". Os 5 acordeões vêm fechados, então a ficha mostra só a frase e o botão. | a11y | `components/lore/ficha.tsx` | F2 |
| `/perguntas-ao-mundo` mobile | Sem banco/IA, fica em "O mundo está respondendo…" sem fim, sem erro e sem nova tentativa. | estado de erro | `components/perguntas/pergunte.tsx` | F3 |
| `/perguntas-ao-mundo/[id]` | Id inexistente devolve 200 com o texto de 404 (soft 404). | erro | `app/(viewer)/perguntas-ao-mundo/[id]/page.tsx` (`notFound()`) | F3 |
| `/entrar`, `/perguntas-ao-mundo` | h1 em caixa alta ("ENTRAR", "PERGUNTAS AO MUNDO"), enquanto `/mundo` e as fichas usam caixa normal. | consistência | `app/entrar/page.tsx`, `app/(viewer)/perguntas-ao-mundo/page.tsx` | F2 / F3 |
| `/entrar` mobile | Checkbox "Não contar minhas leituras" com 24×24 (alvo < 44). | alvo | `app/entrar/*` | F2 |
| Busca (dialog) | Mostra "Buscando…" por ~2 s antes de "11 resultados", sem skeleton. | movimento/estado | `components/busca/busca-dialogo.tsx` | F3 |

### 3.2 Admin

| Tela | Problema | Tipo | Arquivo provável | Frente |
|---|---|---|---|---|
| Entrada `/admin` | 34 botões "Tirar do ar" sempre visíveis, um por linha: ação destrutiva repetida e pouca parcimônia. Basta o estado (ponto) e uma ação discreta, ou a ação só na página do documento. | parcimônia | `components/admin/lista-textos.tsx` | F4 |
| Entrada mobile | O bloco "Seu site em 3 passos" ocupa a dobra e empurra a lista para baixo. "Guardar o site na internet" é tarefa técnica fora do alcance da autora. | parcimônia, jargão | `components/admin/primeiros-passos.tsx`, `app/admin/_lib/passos.ts` | F4 |
| Documento desktop | 28 ações na dobra: barra estilo Docs com 4 alinhamentos, justificar, limpar formatação etc. A barra transborda à direita (último botão cortado) e "⋮"/histórico ficam numa fileira separada. | parcimônia, layout | `components/admin/docs-editor/editor-de-texto.tsx` | F4 |
| Documento mobile | Por ~1 s o editor aparece como um retângulo cinza vazio (sem skeleton nem texto). | estado | `components/admin/docs-editor/*` | F4 |
| Documento | "Áudio" fica no fim da página, depois do texto inteiro (tarefa 19). O passo a passo da entrada manda "usar a parte Áudio, no fim da página". | toques/rolagem | `components/admin/area-audio.tsx` | F4 |
| Documento | Não existe agendar (tarefa 17). "Opções": Ver como leitora, Tirar do ar, Arquivar. | funcionalidade | `components/admin/publicar-controle.tsx` | F4 |
| Documento | A barra fixa do rodapé (`sticky bottom-0 … border-t`, 960 px) não tem canto arredondado e não é faixa de página inteira. | cantos | `components/admin/publicar-controle.tsx` / página do texto | F4 |
| `/admin/arquivo` | Cartões + todos os banners com upload e campo de descrição na mesma página (3 414 px, 12 "Enviar imagem"). "Os banners estão logo abaixo" vira rolagem longa. | parcimônia | `app/admin/(protected)/arquivo/page.tsx` | F4 |
| `/admin/arquivo/imagens` | 7 748 px no mobile; cada capa repete "enviar imagem (agora com a capa gerada)". | parcimônia | `app/admin/(protected)/arquivo/imagens/*` | F4 |
| `/admin/leitoras` | 4 números grandes + "abriram, começaram, metade, terminaram, ouviram" por barra (29 números na dobra). Só 3 histórias listadas, sem "ver todas". | parcimônia | `app/admin/(protected)/leitoras/page.tsx` | F4 |
| Loading do admin | Skeleton `rounded-none` (`app/admin/(protected)/loading.tsx:15`). Idem em `perguntas-ao-mundo/loading.tsx:19`, `page.tsx:59` e `components/ui/skeletons.tsx:89`. | cantos | arquivos citados | F1 |

### 3.3 Movimento (transversal)

| Achado | Arquivos | Frente |
|---|---|---|
| Nada em runtime com `linear`/`ease-in`/> 600 ms. Mesmo assim, 14 componentes usam `ease-[ease]` (curva padrão, simétrica no início) em vez da ease-out da decisão 4. | `components/ui/button.tsx`, `floating-button.tsx`, `accordion.tsx`, `table.tsx`, `nav/site-header.tsx`, `nav/item-menu.tsx`, `home/carrossel.tsx`, `home/hero-carrossel.tsx`, `leitura/proximo-link.tsx`, `leitura/botao-sumario.tsx`, `lore/ficha.tsx`, `koru/mdx-components.tsx`, `app/(viewer)/mundo/page.tsx` | F1 |
| No mobile, o cromo de leitura some ao rolar para baixo e volta ao rolar para cima (correto). No desktop o painel some de vez (ver 3.1). | `painel-fixo.tsx` | F3 |
| `prefers-reduced-motion` tratado em `globals.css`, template, carrosséis, cabeçalho, áudio e skeletons. | — | — |
