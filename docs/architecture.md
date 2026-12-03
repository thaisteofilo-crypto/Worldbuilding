# Korú · Arquitetura de dados e engenharia

Documento de planejamento (Agente C). Escopo: modelar entidades e relações da plataforma literária, URLs estáveis, spoilers, progresso, mídia e fluxo editorial, sobre a aplicação existente em `koru-site/koru-viewer`. Nenhum código foi alterado.

Data da leitura do repositório: 2026-10-30, branch `stage`, commit `1f62863`.

Convenções deste documento:

- Caminhos de código são relativos a `koru-site/koru-viewer/`.
- "Obra" = unidade legível com URL própria (capítulo, epílogo, conto, parte da bíblia), igual ao contrato `Obra` de `lib/contracts.ts`.
- Exemplos de cânone vêm de `content/`. Quando um exemplo não existe no conteúdo, está marcado como **[fictício substituível]**.

---

## 1. Stack atual e por que mantê-la

### 1.1 O que está instalado (`package.json`)

| Camada | Tecnologia | Versão | Papel hoje |
|---|---|---|---|
| Framework | Next.js (App Router) | ^16.2.3 | Rotas do leitor, admin, API, OG. Build com `--webpack`; dev com `--turbopack`. |
| UI | React / React DOM | ^19.2.4 | Server Components por padrão; cliente só onde há estado (player, retomada, admin). |
| Estilo | Tailwind CSS 4 + `prettier-plugin-tailwindcss` | ^4.2.1 | Tokens de cor em `app/globals.css`, gerados por `scripts/gerar-cores.mjs` (checado no `prebuild`). |
| Componentes | Radix UI, shadcn, Phosphor, Sonner | — | Primitivos acessíveis; ícones só Phosphor (decisão travada). |
| Markdown | `next-mdx-remote` 6, `gray-matter`, `remark-gfm` | — | Render dos `.md` de `content/` com plugins próprios (`lib/mdx-options.ts`, `lib/glossary-remark.ts`). |
| Editor | Tiptap 3 (`@tiptap/markdown`) | 3.22.x | Editor estilo documento no admin, grava markdown. |
| Banco/Auth/Storage | Supabase (`@supabase/ssr`, `supabase-js`) | ^0.10 / ^2.103 | Catálogo editorial, progresso, áudio, analytics, perfis, buckets de imagem e áudio. |
| Upload grande | `tus-js-client` | ^4.3 | Upload retomável de áudio acima de 6 MB direto para o Storage. |
| Escrita de conteúdo em produção | GitHub Contents API (`lib/github-writer.ts`) | — | O admin commita o `.md`; o commit dispara redeploy. |
| IA | `@anthropic-ai/sdk` | ^0.88 | Chat "perguntas ao mundo" e ajudas do admin. |
| Testes | Playwright, axe, pgTAP (196 testes), PGlite, Lighthouse CI, knip | — | E2E, acessibilidade, banco sem Docker, orçamento de desempenho, código morto. |

### 1.2 Por que manter

| Motivo | Evidência no repositório |
|---|---|
| Já resolve a parte difícil: leitura, retomada, áudio com sincronia, publicação agendada, RLS. | `lib/reading/*`, `lib/audio/*`, `supabase/migrations/*` (9 migrações), `supabase/tests/*` (7 arquivos pgTAP). |
| Segurança já auditada | Advisors (splinter) 0 ERROR / 0 WARN em Postgres 17 real (`ux/SUPABASE-SETUP.md`, ciclo 2); RLS em todas as tabelas de `public`. |
| Contratos congelados entre pacotes | `lib/contracts.ts` (Obra, ProgressoLeitura, FaixaAudio, MapaParagrafos, EventoLeitura). O modelo novo estende esses tipos, não troca. |
| Markdown versionado já é a fonte do texto | 34 obras em `content/`; agentes `bible-keeper`, `conto-writer`, `book-writer` operam sobre esses arquivos. Trocar por CMS externo quebraria esse fluxo. |
| Sem custo fixo novo | Supabase free, Vercel, GitHub. Nada do modelo proposto exige serviço pago adicional. |
| Mudança de stack custaria os 70 critérios já medidos | `ux/CRITERIOS-DE-SUCESSO.md`, placar 50/70 no último commit. |

Conclusão: manter Next.js 16 + Supabase + markdown em git. As mudanças propostas são de modelo de dados e de convenção, não de plataforma.

`koru-site/BRIEFING.md` está desatualizado (descreve Next.js 15, "sem banco", "sem autenticação", "sem editor"). Não serve como referência de arquitetura; este documento o substitui nessa função.

---

## 2. Mapa do que existe

### 2.1 Entidade → onde mora hoje → lacunas

| Entidade pedida | Onde mora hoje | Lacunas |
|---|---|---|
| **Universo** | Implícito. Não há entidade; "Korú" é constante de interface. | Sem lacuna funcional enquanto houver um universo só. Não modelar tabela agora (ver §3). |
| **História** | Não existe. Há seções fixas: `livro` (uma história, de Temiku), `contos` (cada conto é uma história de um capítulo), `biblia`. `lib/navigation.ts` (`LIVRO_ITEMS`, `CONTOS_ITEMS`) e `documents_catalog.secao` (enum `livro \| contos \| biblia`). | Impossível ter um segundo livro: rota `/livro/[capitulo]` e regex `^(livro\|contos\|biblia)/…` em 6 lugares assumem um livro só. Sem título, sinopse nem estado da história como um todo. |
| **Capítulo** | Arquivo `content/livro/capitulo-NN.md`, `content/contos/conto-<slug>.md`, `content/biblia/<parte>.md`. Linha em `documents_catalog` (seed de 34 linhas). Lista estática em `lib/navigation.ts`. | Três fontes para título e ordem (frontmatter, `navigation.ts`, `documents_catalog`). `criarTexto()` (`app/admin/_lib/textos.ts`) grava o `.md` mas **não insere** a linha no catálogo: `definirEstado()` faz `select … eq slug`, não acha e devolve `ok: false`. O texto novo não aparece na lista do admin nem no site. Rotas com `dynamicParams = false` e `generateStaticParams()` lendo o `CATALOGO` estático: obra nova responde 404 até alguém editar `lib/navigation.ts`. |
| **Personagem** | Quatro lugares: `components/lore/fichas.ts` (`FICHAS`, texto da ficha, "fonte única" segundo o comentário), `lib/characters.ts` (slugs, ordem, cores, tipo `CharacterSlug` fechado), tabela `characters` (só `image_url` é escrito, por `app/api/admin/imagens/route.ts`), `content/biblia/parte-05-personagens.md` (cânone). | Adicionar personagem exige editar dois arquivos `.ts` e passar no typecheck (`CharacterSlug` é união literal). Tabela `characters` tem 14 colunas que ninguém lê. Sem "em quais histórias aparece" além de detecção por nome (`personagensCitados()` em `components/koru/content-utils`). |
| **Local** | `content/biblia/glossario-de-lugares.md` (17 entradas `###`, ex.: Rimba Ngozi, Círculo Azul-Frio, Orunjó) e entradas `category: "lugar"` em `lib/glossary.ts`. | Não é entidade: sem slug, sem URL, sem ligação com eventos ou capítulos. |
| **Evento cronológico** | Prosa em `content/biblia/parte-08-linha-do-tempo.md` (6 Eras; ex.: Era V, "1. Emergência de Temiku", "4. Ruptura no teto do Akwu"). | Não é dado: sem slug, sem participantes, sem local, sem ordem consultável, sem ligação com capítulos. |
| **Entrada de worldbuilding** | Partes da bíblia (`content/biblia/*.md`, renderizadas como obras) e `GLOSSARY` em `lib/glossary.ts` (termo, aliases, definição de uma frase, categoria). | Glossário em código: editar um termo exige deploy de código. Definição única, sem versão por ponto de leitura. |
| **Imagem/mídia** | Buckets públicos `banners`, `card-images`, `characters`, `gallery` (`20261027120400_storage.sql`). Convenção de nome em `lib/data/images.ts` (`card-images/contos/amara.webp`, `characters/<nome>-frente.<ext>`). Enquadramento em `image_positions`. | Sem tabela de mídia: `alt`, crédito e dimensões não são guardados (dimensões lidas do cabeçalho a cada cache). Uma imagem por uso e por chave; sem galeria por entidade. Bucket `gallery` sobrou da galeria removida. |
| **Faixa de áudio** | Tabela `audio_tracks` (versão, caminho imutável, estado, `mapa` jsonb, uma publicada por obra), bucket privado `audio`, signed URL de 6 h (`lib/data/audio.ts`). Sincronia em `lib/audio/sincronia.ts`. | (a) **Defeito:** `ehIdParagrafo()` em `lib/data/audio.ts:41` usa `/^p-d+$/` (falta a barra invertida). Todo mapa real é rejeitado e a faixa publicada chega sem sincronia. (b) O mapa não guarda a versão do texto: editar o capítulo depois de alinhar desloca os `p-N`. (c) Não distingue mapa marcado à mão de mapa estimado por tamanho de parágrafo (`mapaCompleto()`). (d) Nenhuma narração real existe (decisão travada: "Áudio em breve"). |
| **Relações entre entidades** | `Conexao[]` dentro de cada ficha (`fichas.ts`: `{slug, tipo}` só entre personagens). Links em prosa na bíblia. | Sem relação personagem↔local, personagem↔evento, evento↔local, entidade↔capítulo. Sem relação com data de revelação. |
| **Progresso do leitor** | Aparelho: `localStorage["koru:leitura:v1"]` (mapa `slug → ProgressoLeitura`, `lib/reading/progresso-local.ts`); volta imediata em `sessionStorage["koru:leitura:volta:v1"]`. Conta: `reading_progress` + RPC `salvar_progresso` (o mais recente vence). | Sincroniza só a obra aberta (`retomada.tsx`); progresso local de outras obras não sobe ao entrar na conta. Âncora `p-N` posicional (ver §7). Não existe "ponto de spoiler". |
| **Estado editorial** | `documents_catalog.estado` (`rascunho/agendado/no_ar/arquivado`) + pg_cron de agendamento. Legado: `lib/document-publish.ts` (chaves `publish.*` em `site_content`), ainda importado por `/mundo` e `/personagens/[nome]`. | Duas fontes. A legada nem pode ser escrita: o `check` de `site_content.key` só aceita `hero.\|section.\|footer.\|home.`. Personagens, locais, glossário e imagens não têm estado editorial. |

### 2.2 Achados que afetam o modelo

| Achado | Onde | Consequência |
|---|---|---|
| Kairo está marcado como spoiler e separado da bíblia pública | `content/biblia/_spoilers/kairo.md` ("Não integrar à bíblia consolidada nem a partes públicas até liberação editorial") | Mesmo assim Kairo está em `CONTOS_ITEMS`, `PERSONAGENS_ITEMS`, `FICHAS`, `GLOSSARY` e no seed como `no_ar`. Não existe mecanismo para segurar a revelação. É o caso real que o modelo de spoiler (§5) precisa resolver. |
| Divergência de cânone sobre Kairo | `lib/glossary.ts` diz "início da Era VI"; `_spoilers/kairo.md` diz "Era V, contemporânea de Temiku" | Exemplo de dado de mundo duplicado em código e markdown. Resolver com `/update-bible` (fora deste escopo). |
| Resíduo de teste em texto publicado | `content/contos/conto-amara.md`, linhas 6–8: "**Novo bloco** formatado. **CONN** teste." | O editor grava direto no texto canônico, sem revisão. O fluxo editorial (§8) precisa de rascunho separado do publicado. |
| GitHub writer aponta para `main` por padrão | `lib/github-writer.ts` (`GITHUB_BRANCH \|\| "main"`) | O trabalho acontece em `stage`. Edição pelo admin em produção vai para outro branch que o código. Documentar a política de branch. |
| Projeto Supabase não existe | `ux/SUPABASE-SETUP.md`, ciclos 1–3: host NXDOMAIN | Nada que dependa do banco pode ser verificado ponta a ponta até criar o projeto novo. |

---

## 3. Modelo proposto

### 3.1 Regra de fonte de verdade

| Tipo de dado | Fonte | Motivo |
|---|---|---|
| Texto literário e cânone (capítulos, contos, bíblia, fichas, locais, eventos, conceitos, relações, datas de revelação) | **Markdown versionado em `content/`** (frontmatter YAML + corpo) | Histórico em git, revisável pelos agentes e pela regra de dependência da bíblia (`CLAUDE.md`). Já é como o texto funciona hoje. |
| Estado editorial (rascunho, agendado, no ar, arquivado, data) | **Supabase** | Muda sem deploy; pg_cron publica no horário. Já existe em `documents_catalog`. |
| Binários (imagens, áudio) e seus metadados | **Supabase Storage + tabelas** | Binário não vai para git; metadados precisam de RLS e estado. |
| Tudo da leitora (progresso, preferências, eventos) | **Supabase** (com conta) e **localStorage** (sem conta) | Dado pessoal, nunca em git. |
| Ordem de leitura, cores, títulos de navegação | **Markdown** (frontmatter da história) com **espelho** em `documents_catalog` | Hoje estão triplicados; passam a ter uma fonte e um espelho verificado. |

Uma regra simples para a autora: "o que se lê ou se sabe do mundo mora no texto; o que liga, desliga ou toca mora no painel".

### 3.2 Entidades

| Entidade | Fonte | Chave | Campos principais | Observações |
|---|---|---|---|---|
| Universo | Constante (`lib/config-site.ts`) | `koru` | nome | Não vira tabela. Se um dia houver segundo universo, entra como prefixo de rota; nenhum campo abaixo depende disso. |
| História | `content/historias/<slug>/historia.md` (novas) ou frontmatter de índice existente (`content/livro/index.md`, `content/contos/index.md`) | `historia_slug` | titulo, tipo (`livro`, `conto`, `biblia`), sinopse, personagem_principal, cores `[A, B]` (tokens), ordem_global, capitulos (lista ordenada de slugs) | O livro atual = história `livro`. Cada conto = história de um capítulo (`conto-amara`). A bíblia = história técnica `biblia`. |
| Capítulo (Obra) | `.md` do capítulo; espelho em `documents_catalog` | `slug` atual (`livro/01`, `contos/amara`, `biblia/parte-03`) | titulo, historia_slug, ordem, caminho, href, palavras, versao_texto (hash) | **A chave não muda**: `reading_progress`, `audio_tracks`, `events` e o localStorage dependem dela. |
| Entrada do mundo | `content/mundo/<tipo>/<slug>.md` | `<tipo>/<slug>` | tipo (`personagem`, `local`, `evento`, `conceito`, `criatura`), nome, aliases, resumo (1 frase = definição do glossário), corpo (markdown), revela_apos, revelacoes por seção, sem_marcacao | Uma entidade com discriminador, em vez de cinco tabelas. O glossário passa a ser derivado: toda entrada com `resumo` é termo. |
| Personagem (tipo de entrada) | idem, `content/mundo/personagens/<slug>.md` | `personagens/<slug>` | + especie, corpo_fisico, marcas, estado, cor (`dot`, `capa`), sem_imagem | Absorve `FICHAS`, `CORES_PERSONAGEM` e `characters`. `CharacterSlug` deixa de ser união literal: vira `string` validada contra o índice. |
| Local | `content/mundo/locais/<slug>.md` | `locais/<slug>` | + regiao (slug de outro local), luz_predominante | Ex.: `locais/rimba-ngozi`, `locais/circulo-azul-frio` (ambos em `glossario-de-lugares.md`). |
| Evento | `content/mundo/eventos/<slug>.md` | `eventos/<slug>` | + era (I–VI), ordem_na_era, local, participantes | Ex.: `eventos/emergencia-de-temiku` (Era V, ordem 1, local `rimba-ngozi`, participantes `temiku`, `amara`, `oruku`), conforme `parte-08`. |
| Relação | frontmatter da entrada de origem (`relacoes:`) | (origem, alvo, tipo) | origem, alvo, tipo (texto curto), revela_apos | Substitui `Conexao[]`. Relação simétrica é escrita uma vez e lida nos dois sentidos pelo índice. |
| Aparição | frontmatter do capítulo (`aparecem:`) + detecção por nome | (capitulo, entrada) | capitulo_slug, entrada, papel (`presente`, `citado`) | "Personagem em várias histórias" e "lugar em vários acontecimentos" saem daqui e de `Evento.local`. |
| Mídia | Supabase `media` + Storage | `id` (uuid) | bucket, caminho, tipo (`imagem`, `video`), mime, largura, altura, bytes, alt, credito, entrada (opcional), obra_slug (opcional), uso (`capa`, `retrato`, `cena`, `home`), revela_apos, estado | Substitui a convenção só por nome de arquivo. `image_positions` vira colunas `foco_x`, `foco_y`, `escala`. |
| Faixa de áudio | Supabase `audio_tracks` (existente) + Storage `audio` | `id` | + versao_texto, n_paragrafos, mapa_origem (`manual`, `alinhado`, `estimado`) | Ver §7. |
| Estado editorial | Supabase `documents_catalog` (obras) e `entradas_estado` (entradas do mundo) | slug | estado, publish_at, publicado_em | Mesmo enum `doc_estado`. |
| Progresso | localStorage + `reading_progress` (existente) | (user_id, slug) | paragrafo, pct, audio_t, atualizado_em | + derivado "ponto de spoiler" (§5). |

### 3.3 Diagrama de entidades e relações

```mermaid
erDiagram
    HISTORIA ||--|{ CAPITULO : "contém, em ordem"
    HISTORIA }o--o| ENTRADA : "personagem principal"
    CAPITULO ||--o{ APARICAO : "registra"
    ENTRADA ||--o{ APARICAO : "aparece em"
    ENTRADA ||--o{ RELACAO : "origem"
    ENTRADA ||--o{ RELACAO : "alvo"
    ENTRADA ||--o{ PARTICIPACAO : "participa"
    EVENTO_DADOS ||--o{ PARTICIPACAO : "tem"
    ENTRADA ||--|| EVENTO_DADOS : "quando tipo = evento"
    EVENTO_DADOS }o--o| ENTRADA : "acontece em (local)"
    CAPITULO ||--o{ AUDIO_TRACK : "versões"
    CAPITULO ||--o| DOCUMENTS_CATALOG : "estado editorial"
    ENTRADA ||--o| ENTRADAS_ESTADO : "estado editorial"
    MEDIA }o--o| ENTRADA : "ilustra"
    MEDIA }o--o| CAPITULO : "ilustra"
    CAPITULO ||--o{ REVELACAO : "libera"
    REVELACAO }o--|| ENTRADA : "seção ou campo"
    PROFILES ||--o{ READING_PROGRESS : "lê"
    CAPITULO ||--o{ READING_PROGRESS : "progresso"

    HISTORIA {
        text slug PK
        text tipo "livro | conto | biblia"
        text titulo
        text personagem_principal FK
        text cor_a
        text cor_b
        int ordem_global
    }
    CAPITULO {
        text slug PK "livro/01, contos/amara"
        text historia_slug FK
        int ordem
        text caminho "arquivo em content/"
        text href
        text versao_texto "hash dos parágrafos"
    }
    ENTRADA {
        text chave PK "personagens/temiku"
        text tipo "personagem | local | evento | conceito | criatura"
        text nome
        text resumo "vira termo do glossário"
        text revela_apos FK "slug de capítulo ou nulo"
    }
    EVENTO_DADOS {
        text chave PK
        text era "I a VI"
        int ordem_na_era
        text local FK
    }
    RELACAO {
        text origem FK
        text alvo FK
        text tipo
        text revela_apos FK
    }
    PARTICIPACAO {
        text evento FK
        text entrada FK
        text papel
    }
    APARICAO {
        text capitulo FK
        text entrada FK
        text papel "presente | citado"
    }
    REVELACAO {
        text entrada FK
        text secao "âncora h2 ou campo"
        text revela_apos FK
    }
    DOCUMENTS_CATALOG {
        text slug PK
        text historia_slug "novo"
        doc_estado estado
        timestamptz publish_at
    }
    ENTRADAS_ESTADO {
        text chave PK
        doc_estado estado
        timestamptz publish_at
    }
    MEDIA {
        uuid id PK
        text bucket
        text caminho
        text alt
        int largura
        int altura
        text entrada FK
        text obra_slug FK
        text revela_apos FK
        doc_estado estado
    }
    AUDIO_TRACK {
        uuid id PK
        text slug FK
        int versao
        text versao_texto "novo"
        text mapa_origem "novo"
        jsonb mapa
    }
    READING_PROGRESS {
        uuid user_id PK
        text slug PK
        text paragrafo
        real pct
        numeric audio_t
    }
    PROFILES {
        uuid id PK
        papel role
    }
```

Leitura do diagrama: HISTORIA, CAPITULO, ENTRADA, EVENTO_DADOS, RELACAO, PARTICIPACAO, APARICAO e REVELACAO vêm do markdown (índice montado no build e em cache). DOCUMENTS_CATALOG, ENTRADAS_ESTADO, MEDIA, AUDIO_TRACK, READING_PROGRESS e PROFILES são tabelas Supabase.

### 3.4 Formato do frontmatter (exemplos com cânone de `content/`)

Personagem, `content/mundo/personagens/temiku.md`:

```yaml
---
tipo: personagem
nome: Temiku
resumo: "Híbrida Azuri e Onkweri, emergida do Bomi Veh saturado."   # texto de FICHAS.frase, resumido
especie: "Híbrida, Azuri e Onkweri."
cor: { dot: petroleo, capa: [azulfrio, bomi] }                       # tokens atuais de CORES_PERSONAGEM
relacoes:
  - { alvo: personagens/amara, tipo: "Origem: a dissolução que a formou" }
  - { alvo: personagens/oruku, tipo: "Frequência: a Luz Limiar nas veias" }
  - { alvo: personagens/kairo, tipo: "Contraponto", revela_apos: "<capítulo a definir pela autora>" }
---
(corpo da ficha em markdown: Corpo, Marcas, Estado — hoje em fichas.ts)
```

Evento, `content/mundo/eventos/emergencia-de-temiku.md`:

```yaml
---
tipo: evento
nome: Emergência de Temiku
era: V
ordem_na_era: 1
local: locais/rimba-ngozi
participantes:
  - { entrada: personagens/temiku, papel: emerge }
  - { entrada: personagens/amara, papel: dissolução }
  - { entrada: personagens/oruku, papel: Luz Limiar }
---
```

Capítulo, frontmatter acrescentado ao existente (`content/livro/capitulo-01.md` já tem `title`, `status`, `capitulo`):

```yaml
aparecem: [personagens/temiku, locais/circulo-azul-frio, locais/rimba-ngozi]
```

Os valores de `revela_apos` dos exemplos não são inventados: ficam como lacuna para a autora decidir.

### 3.5 Mudanças no Supabase (migrações novas, nenhuma destrutiva)

| Migração | Conteúdo |
|---|---|
| `…_historias.sql` | `alter type doc_secao add value 'historias'`; `documents_catalog.historia_slug text` (preenchido: `livro`, `conto-<slug>`, `biblia`); ampliar os `check` de `slug`, `href` e `caminho` para aceitar `historias/<h>/<c>`; mesma ampliação em `audio_tracks.caminho`. |
| `…_entradas_estado.sql` | Tabela `entradas_estado (chave text pk, estado doc_estado, publish_at, publicado_em)` com as mesmas policies e trigger `marcar_publicacao` de `documents_catalog`; incluir no job de agendamento. |
| `…_media.sql` | Tabela `media` (campos do §3.2), RLS: público lê `estado = 'no_ar'`, admin tudo; migrar `image_positions` para colunas; `characters.image_url` migrado para linhas de `media`. |
| `…_audio_texto.sql` | `audio_tracks.versao_texto text`, `n_paragrafos int`, `mapa_origem text check in ('manual','alinhado','estimado')`. |
| `…_limpeza.sql` (depois de tudo migrado) | Remover colunas sem leitura de `characters` (ou a tabela inteira) e o bucket `gallery` se vazio. Só depois de o código parar de ler. |

Testes pgTAP novos para cada tabela/policy, no mesmo padrão de `supabase/tests/0x_*.test.sql`.

### 3.6 Migração do que já existe

| Origem | Destino | Como | Verificação |
|---|---|---|---|
| `FICHAS` + `CORES_PERSONAGEM` + `characterOrder` | `content/mundo/personagens/*.md` (9 arquivos) | Script único que serializa os objetos TS para frontmatter + corpo | Diff do índice gerado contra `FICHAS` = vazio; testes de MUN-02 continuam verdes. |
| `GLOSSARY` | `resumo`/`aliases`/`sem_marcacao` das entradas; termos sem entidade viram `content/mundo/conceitos/*.md` | Script; cada termo vira entrada | Mesma contagem de termos; `glossary-remark` marca os mesmos termos no mesmo texto. |
| `glossario-de-lugares.md` (17 `###`) | `content/mundo/locais/*.md` | Revisão da autora/bible-keeper (texto canônico, não script cego) | `/update-bible` em modo verificação. O glossário de lugares continua existindo como parte da bíblia. |
| Lista de eventos de `parte-08` | `content/mundo/eventos/*.md` | Idem, manual com bible-keeper | A parte 08 continua sendo o texto; o evento é o dado. |
| `LIVRO_ITEMS`, `CONTOS_ITEMS`, `BIBLIA_ITEMS`, `ORDEM_CONTOS` | `content/livro/index.md`, `content/contos/index.md`, `content/biblia/index.md` (frontmatter `capitulos:`) | Mover a lista; `lib/navigation.ts` passa a ler o índice no build | `TABELA_PROXIMO` idêntica antes e depois (teste existente de LEI-03). |
| `documents_catalog` (34 linhas) | Mesma tabela + `historia_slug` | `update` na migração | `scripts/check-catalogo.mjs` estendido: catálogo × índice sem diferença. |
| `lib/document-publish.ts` | Removido; `/mundo` e `/personagens/[nome]` passam a `getPublicados()` | Código | knip sem export morto. |
| Kairo | `entradas_estado['personagens/kairo'] = 'rascunho'` ou `revela_apos` definido pela autora | Decisão editorial, não técnica | Ficha, glossário e conto respeitam o estado escolhido. |

---

## 4. URLs estáveis

### 4.1 Padrão por entidade

| Entidade | Padrão | Situação | Exemplo real |
|---|---|---|---|
| Capítulo do livro atual | `/livro/<NN>` | Existe, **congelada** | `/livro/01` |
| Epílogo | `/livro/epilogo` | Existe, congelada | `/livro/epilogo` |
| Conto | `/contos/<slug>` | Existe, congelada | `/contos/amara` |
| Parte da bíblia | `/biblia/<parte>` | Existe, congelada | `/biblia/parte-08` |
| Mundo (entrada da bíblia) | `/mundo` | Existe | `/mundo` |
| Personagem | `/personagens/<slug>` | Existe | `/personagens/temiku` |
| História nova (índice) | `/historias/<historia>` | Nova | `/historias/<slug>` **[fictício substituível]** |
| Capítulo de história nova | `/historias/<historia>/<capitulo>` | Nova | idem |
| Índice da história existente | `/livro`, `/contos` | Hoje redirecionam/ancoram em `/mundo`; podem ganhar página sem mudar as filhas | — |
| Local | `/lugares/<slug>` | Nova | `/lugares/rimba-ngozi` |
| Evento | `/linha-do-tempo/<slug>`; índice `/linha-do-tempo` | Nova | `/linha-do-tempo/emergencia-de-temiku` |
| Conceito/criatura (glossário) | `/glossario/<slug>` | Nova | `/glossario/bomi-veh` |
| Parágrafo (âncora) | `<url da obra>#p-<N>` | Existe | `/livro/01#p-3` |
| Seção de entrada | `<url da entrada>#<slug-do-h2>` | Existe para obras (sumário) | `/personagens/temiku#estado` |
| Mídia | URL do Storage (pública) ou signed URL (áudio). Sem página própria. | Existe | — |

### 4.2 Regras

1. Slug: minúsculas ASCII, hífen, sem acento (`[a-z0-9-]+`), igual às regex atuais. Gerado uma vez a partir do título (`slugificar()` de `app/admin/_lib/textos.ts`) e **nunca recalculado** quando o título muda.
2. Slug publicado nunca é reutilizado para outra coisa, mesmo depois de excluído.
3. Renomear = arquivo `content/redirecionamentos.yaml` (`de`, `para`), lido em `next.config.mjs → redirects()` no build, como já é feito com `/livro/capitulo-:n → /livro/:n`. Sem consulta ao banco por request. Como renomear já gera commit e redeploy, o redirecionamento entra no mesmo deploy.
4. As rotas congeladas não migram para `/historias/…`. Dois padrões convivem: o antigo para o que já foi compartilhado, o novo para o que vier. O índice sabe o `href` de cada capítulo; nenhum componente monta URL por conta própria (hoje `navigation.ts` monta; passa a ler `href` do índice).
5. `generateStaticParams()` das rotas passa a ler o índice de `content/` no build (não o array estático). `dynamicParams = false` continua (HEU-02: 404 de verdade), e obra nova aparece no redeploy que o commit do admin já dispara.
6. A chave interna da obra (`livro/01`, `contos/amara`, `historias/<h>/<c>`) é o caminho da URL sem a barra inicial, como hoje. Isso mantém `reading_progress.slug`, `audio_tracks.slug` e `events.slug` válidos.

---

## 5. Spoilers

### 5.1 Princípio

Dois mecanismos diferentes, que não se misturam:

| Mecanismo | Para quê | Onde | Garantia |
|---|---|---|---|
| **Estado editorial** (`rascunho`, `agendado`, `no_ar`, `arquivado`) | Segredo: o que ainda não foi publicado | Supabase, RLS | O conteúdo não sai do servidor. Caso de Kairo enquanto não houver liberação. |
| **Revelação** (`revela_apos`) | Cortesia com a leitora: o que já está publicado, mas estraga a leitura de quem ainda não chegou | Markdown | Não é segredo. Está no repositório público e pode ser lido por quem pedir. |

### 5.2 Modelo de dados

| Nível | Campo | Exemplo de uso |
|---|---|---|
| Entrada inteira | `revela_apos: <slug de capítulo>` no frontmatter | Uma personagem que só existe depois de certo capítulo. |
| Seção de uma entrada | `revelacoes: [{ secao: <slug do h2>, revela_apos: <slug> }]` | Ficha de Temiku com a seção "Estado" atualizada depois do capítulo em que ela paga com memória. Usa o `slugify` dos `h2`, que já existe no sumário. |
| Relação | `relacoes[].revela_apos` | O vínculo Temiku↔Kairo. |
| Resumo do glossário | `resumos: [{ revela_apos: null, texto }, { revela_apos: <slug>, texto }]` | "Time machine": a definição muda conforme o ponto de leitura. |
| Evento | `revela_apos` da entrada do evento | Eventos da Era V que acontecem dentro do livro. |
| Mídia | `media.revela_apos` | Imagem de uma cena. |

`revela_apos` aponta para um **slug de capítulo**, não para um número, porque há várias histórias. Nulo = sempre visível.

Sem dependência nova: não se usa `remark-directive`; a marcação é por seção (`h2`) via frontmatter, sobre o pipeline atual de `lib/mdx-options.ts`.

### 5.3 Ponto de leitura (de onde vem)

| Fonte | Regra |
|---|---|
| Aparelho | Derivado de `koru:leitura:v1`: capítulo conta como lido com `pct ≥ 0,95` (mesmo limite de `LIMITE_LIDO`). Dentro de uma história, ler o capítulo N conta como ter lido os anteriores. |
| Conta | Mesma regra sobre `reading_progress` (função SQL `pontos_de_leitura(user_id)` ou cálculo no servidor). Une com o do aparelho: vale o mais adiantado. |
| Manual | Controle discreto "Estou em…" (proposta P10 de `ux/03-worldbuilding.md`), gravado em `localStorage["koru:ponto:v1"]` = `{ [historia]: slug }`. |
| Abrir mesmo assim | Toque explícito em cada bloco selado; gravado em `localStorage["koru:revelado:v1"]` = lista de chaves `entrada#secao`. Nunca abre sozinho. |

### 5.4 Regra de exibição

Um item com `revela_apos = C` (capítulo C da história H) é mostrado aberto quando qualquer uma vale:

1. `revela_apos` é nulo;
2. C, ou capítulo posterior de H, está lido no ponto de leitura (aparelho ∪ conta ∪ manual);
3. a leitora abriu aquele bloco por "abrir mesmo assim".

Senão aparece selado, com rótulo que diz até onde ler (nome do capítulo, não o conteúdo).

Aplicação por superfície:

| Superfície | Comportamento |
|---|---|
| Ficha, local, evento, glossário | Bloco selado com rótulo e botão de abrir. |
| Sheet do glossário dentro do texto (`glossario-sheet.tsx`) | Mostra o resumo mais recente que a leitora já alcançou. Dentro do próprio capítulo C, o que é revelado em C já conta como alcançado. |
| Linha do tempo | Evento selado aparece como marcador sem nome na posição cronológica (não some, para não mudar a ordem visível). |
| Busca (`/api/search`) e chat (`/api/koru-chat`) | Recebem o ponto de leitura do cliente e excluem itens não revelados. O chat já tem a palavra "spoiler" no prompt; passa a receber o contexto filtrado. |
| HTML inicial do servidor | Renderiza a versão selada (o servidor não conhece o `localStorage`). O conteúdo revelado vem de um JSON estático por entrada, buscado no cliente quando a regra libera. Assim, snippet de busca e prévia social nunca carregam spoiler. |
| OG/compartilhamento (`app/og/*`) | Usa só campos sem `revela_apos`. |

---

## 6. Progresso

### 6.1 No aparelho (sem cadastro) — existe

| Chave | Conteúdo | Arquivo |
|---|---|---|
| `koru:leitura:v1` (localStorage) | `{ [slugObra]: { slug, paragrafo, pct, audioT, atualizadoEm } }` | `lib/reading/progresso-local.ts` |
| `koru:leitura:volta:v1` (sessionStorage) | Ponto exato de volta por caminho, 30 min | idem |
| Regras | Retoma entre 3% e 95%; acima de 95% conta como lido; abaixo de 3% não vira "Continuar" | idem |

Propostas para o aparelho:

| Item | Proposta |
|---|---|
| Ponto de spoiler | Derivado de `koru:leitura:v1` (sem chave nova) + `koru:ponto:v1` e `koru:revelado:v1` (§5.3). |
| Âncora robusta | Gravar junto do `paragrafo` o `versaoTexto` da obra. Se a versão mudou, retomar pela fração (`pct`) em vez do `p-N`. |
| Migração de esquema | Prefixo `v1` já permite `v2`; leitor de `v1` continua aceito por uma versão. |
| Limite | Uma entrada por obra; 34 obras ≈ poucos KB. Sem risco de cota. |

### 6.2 Na conta (Supabase) — existe em parte

| Item | Hoje | Proposta |
|---|---|---|
| Tabela | `reading_progress (user_id, slug) → paragrafo, pct, audio_t, atualizado_em`, RLS da dona, RPC `salvar_progresso` (o mais recente vence, relógio limitado a +5 min) | Manter. Acrescentar `versao_texto text`. |
| Sincronização | Só a obra aberta, em `components/leitura/retomada.tsx`; "Continuar" da home lê `getUltimoProgresso()` | Ao entrar na conta: subir em lote o `koru:leitura:v1` inteiro (RPC `salvar_progresso_lote(jsonb)`, mesma regra do mais recente). Ao abrir em outro aparelho: baixar o mapa inteiro para montar o ponto de spoiler. |
| Revelados manualmente | Não existe | `profiles.prefs.revelado` (jsonb já existe e a leitora pode escrever `prefs`). Sem tabela nova. |
| Privacidade | Progresso não entra em analytics; `analytics_opt_out` existe | Manter. Progresso não é evento. |
| Apagar conta | `on delete cascade` em `auth.users` | Manter. |

---

## 7. Mídia e áudio

### 7.1 Armazenamento

| Tipo | Bucket | Público | Caminho | Limite |
|---|---|---|---|---|
| Capa de obra | `card-images` | sim | `<slugObra>.<ext>` (atual) → passa a ser registrado em `media` | 10 MB |
| Retrato de personagem | `characters` | sim | `<slug>-frente.<ext>` (atual) | 10 MB |
| Imagem de local/evento/cena | `card-images` ou bucket novo `mundo` | sim | `<tipo>/<slug>/<uuid>.<ext>` | 10 MB |
| Home | `banners` | sim | `<slot>.<ext>` | 50 MB (aceita vídeo) |
| Narração | `audio` | **não** | `<secao>/<doc>/<versao>.<ext>`, nunca sobrescrito | 200 MB no bucket; **50 MB por arquivo no plano gratuito** |

Formatos:

| Uso | Formato preferido | Aceito | Observação |
|---|---|---|---|
| Imagem | WebP ou AVIF | JPEG, PNG | `alt` obrigatório na tabela `media` (hoje não é guardado). Dimensões gravadas no envio. |
| Narração | AAC-LC `.m4a`, mono, 44,1 kHz, 64 kbps, `+faststart`, −18 LUFS (`ux/04-audio-analytics-cms.md §a.6`) | MP3, AAC, WAV (navegador sem codificador AAC, `20261028130000_audio_wav_original.sql`) | Conversão no navegador da autora (`lib/audio/converter-m4a.ts`). Nada de transcodificação em servidor pago. |

### 7.2 Alinhamento texto–áudio só com dados reais

Hoje o mapa é por parágrafo (`[{paragrafo, inicio, fim}]`), com busca binária e 100 ms de adiantamento (`lib/audio/sincronia.ts`). O servidor aceita o mapa da autora ou gera um proporcional ao tamanho dos parágrafos (`mapaParaPublicar()`).

Regras propostas:

| Regra | Detalhe |
|---|---|
| Origem registrada | `audio_tracks.mapa_origem`: `manual` (autora marcou no admin), `alinhado` (alinhamento forçado offline sobre a gravação real), `estimado` (proporcional). |
| Destaque de parágrafo | Ligado só com `manual` ou `alinhado`. Com `estimado`, o player toca e permite pular para o parágrafo tocado, mas não acende parágrafo nem rola a tela. Assim nenhuma sincronia é inventada. |
| Vínculo com o texto | Gravar `versao_texto` (hash da lista de parágrafos usada no alinhamento) e `n_paragrafos`. Se o texto da obra mudar depois, o admin mostra "o texto mudou desde a narração" e o destaque desliga até novo alinhamento. |
| Ferramenta de alinhamento | Opcional, local e gratuita: aeneas (parágrafo/frase) ou WhisperX (palavra), rodando na máquina da autora ou de quem ajuda; o resultado é colado/enviado como mapa `alinhado`. Nenhum serviço externo obrigatório. |
| Faixa de demonstração | `lib/audio/som-demo.ts` só em `KORU_OFFLINE` ou medição local; nunca na Vercel. Mantém a decisão travada "Áudio em breve". |
| Correção imediata | `lib/data/audio.ts:41`: `/^p-d+$/` → `/^p-\d+$/`. Sem isso, todo mapa real chega nulo à leitora. Falta teste unitário cobrindo `mapaValido()`. |

### 7.3 Estabilidade dos parágrafos

`rehypeParagrafos` numera `<p>` na ordem (`p-1`, `p-2`…). É estável enquanto o texto não muda, e é a âncora de retomada, áudio e eventos (`reading_progressed`, painel de abandono). A proposta não troca o esquema (custaria todos os dados já gravados); usa `versao_texto` para detectar a mudança e degradar com segurança (retomar por fração, desligar destaque, avisar no admin).

---

## 8. Fluxo editorial

### 8.1 Como fica: história nova de ponta a ponta, sem tocar em código

| Passo | Onde (admin) | O que acontece por baixo |
|---|---|---|
| 1. Criar história | Escrever → Nova história: título, tipo (livro ou conto), personagem principal (lista do índice), duas cores (lista de tokens) | Commit de `content/historias/<slug>/historia.md`; linha em `documents_catalog` para o primeiro capítulo, em `rascunho`. |
| 2. Escrever capítulos | Dentro da história: Adicionar capítulo; editor Tiptap | Commit de `content/historias/<slug>/<capitulo>.md`; linha no catálogo com `historia_slug`, `ordem`, `href`. Reordenar = arrastar, grava a lista `capitulos:` do `historia.md`. |
| 3. Marcar quem aparece | Painel lateral do capítulo: personagens e lugares sugeridos pela detecção por nome; a autora confirma | Grava `aparecem:` no frontmatter. |
| 4. Cadastrar personagem, lugar ou evento novos | Mundo → Nova entrada (formulário por tipo) | Commit de `content/mundo/<tipo>/<slug>.md`; `entradas_estado` em `rascunho`. Antes de publicar, rodar `/update-bible` (regra de dependência do `CLAUDE.md`). |
| 5. Definir revelação | Campo "aparece a partir de" (lista de capítulos) na entrada, na seção ou na relação | Grava `revela_apos`. |
| 6. Imagens | Arrastar para a entrada ou capítulo; `alt` obrigatório | Upload para o bucket; linha em `media` com dimensões. |
| 7. Áudio | Área de áudio do capítulo (existe: `components/admin/area-audio.tsx`) | `audio_tracks` versão nova; marcar parágrafos (mapa `manual`) ou enviar mapa `alinhado`. |
| 8. Revisar | "Ver como leitora" (existe: `app/admin/ver-como-leitora`) | Pré-visualização com rascunhos visíveis só para a admin. |
| 9. Publicar ou agendar | Botão do capítulo/história/entrada | `estado = no_ar` ou `agendado`; pg_cron publica no horário e chama `/api/revalidate`. Publicar a história publica os capítulos marcados. |
| 10. Ir ao ar | Automático | Commit já disparou redeploy (rotas novas); `revalidarObras()` limpa o cache das existentes. |

### 8.2 Rascunho e publicação do **texto**

Hoje o editor grava por cima do arquivo publicado (caso do resíduo em `conto-amara.md`). Proposta, sem serviço novo:

| Opção | Como | Custo |
|---|---|---|
| A (recomendada) | Edição de obra **no ar** grava em `content/_rascunhos/<slug>.md`; "Publicar alterações" move para o caminho real num commit. Obra em rascunho grava direto. | Só lógica no `gravarArquivo()` e no leitor de conteúdo do admin. |
| B | Branch git `rascunhos` via GitHub API e merge ao publicar | Mais peças móveis, conflitos de merge para uma autora não técnica. |

### 8.3 O que falta para chegar lá

| # | Lacuna | Tipo |
|---|---|---|
| 1 | `criarTexto()` não insere linha em `documents_catalog` → texto novo some | Defeito |
| 2 | Rotas com `generateStaticParams` do array estático e `dynamicParams = false` → obra nova é 404 | Arquitetura |
| 3 | Regex `^(livro\|contos\|biblia)/…` em `lib/data/progress.ts`, `lib/data/audio.ts`, `documents_catalog` (3 checks), `audio_tracks.caminho`, `ALLOWED_PREFIXES` de `lib/content.ts`, `PREFIXOS` de `textos.ts` | Uma mudança de código, uma vez |
| 4 | `CharacterSlug` união literal; `FICHAS`, `CORES_PERSONAGEM`, `GLOSSARY` em TypeScript | Migração para `content/mundo/` |
| 5 | Sem entidades local, evento, conceito; sem relações além de personagem↔personagem | Modelo novo |
| 6 | Sem `revela_apos` em nada; Kairo exposto | Modelo novo + decisão editorial |
| 7 | Sem tabela `media` (sem `alt` guardado) | Migração |
| 8 | Estado editorial legado (`lib/document-publish.ts`) ainda lido por `/mundo` e `/personagens` | Limpeza |
| 9 | Editor grava por cima do publicado | Rascunho separado (§8.2) |
| 10 | `lib/data/audio.ts:41` regex quebrada; mapa sem versão do texto | Defeito + campo novo |
| 11 | `GITHUB_BRANCH` padrão `main` vs. trabalho em `stage` | Política a decidir |
| 12 | Projeto Supabase inexistente | Bloqueio externo |

---

## 9. Dependências externas e credenciais

| Serviço | Uso | Plano | Credenciais (onde) | Limites que importam | Situação |
|---|---|---|---|---|---|
| Supabase | Banco, Auth, Storage, pg_cron, pg_net, Vault | Free | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (públicas), `SUPABASE_SERVICE_ROLE_KEY` (servidor), `REVALIDATE_SECRET` (também no Vault), `SUPABASE_DB_URL` e `KORU_ADMIN_EMAIL` (só script local) | 500 MB de banco, 1 GB de Storage, 50 MB por arquivo, pausa após inatividade (keep-alive via GitHub Actions) | **Projeto a criar** (host antigo NXDOMAIN). Passo a passo em `ux/SUPABASE-SETUP.md`. |
| Vercel | Hospedagem e redeploy por commit | Hobby (presumido) | Variáveis acima + `NEXT_PUBLIC_SITE_URL` | O plano Hobby é para uso não comercial; se o site vender algo, exige plano pago. Confirmar com a autora. | Em uso. |
| GitHub | Repositório, escrita do admin (Contents API), Actions (keep-alive, Lighthouse CI) | Free | `GITHUB_TOKEN`, `GITHUB_OWNER`, `GITHUB_REPO`, `GITHUB_BRANCH`, `GITHUB_CONTENT_PREFIX`; secrets `SUPABASE_URL`, `SUPABASE_ANON_KEY` nas Actions | Recomenda-se token **fine-grained**, só `contents: write` neste repositório (o comentário atual pede PAT clássico com escopo `repo`, amplo demais) | Em uso; push proibido nesta rodada, então CI não roda. |
| Anthropic API | Chat "perguntas ao mundo" e ajudas do admin | **Pago por uso** | `ANTHROPIC_API_KEY` | Custo variável por mensagem; limite de 20 chamadas/10 min por sessão (`consumir_limite`) | Já existe; não é exigido pelo modelo proposto. |
| Google API | `GOOGLE_API_KEY` (IA do admin) | Depende do produto Google usado; pode ter cota gratuita e cobrança acima dela | `GOOGLE_API_KEY` | Verificar qual API está ativada na chave | Já existe; não é exigido pelo modelo proposto. |
| Google OAuth | Login com Google | Free | Client ID/Secret no painel do Supabase | — | Opcional. |
| aeneas / WhisperX | Alinhamento texto–áudio | Gratuito, local | Nenhuma | WhisperX roda melhor com GPU | Opcional, proposto. |
| ffmpeg | Conversão de áudio fora do navegador | Gratuito, local | Nenhuma | — | Opcional. |

O modelo proposto **não acrescenta** serviço pago nem credencial nova. Todas as credenciais continuam listadas 1 para 1 em `.env.example` (SEG-01).

---

## 10. Riscos e ordem de implementação

### 10.1 Riscos

| Risco | Probabilidade | Impacto | Mitigação |
|---|---|---|---|
| Mudar a chave de obra (`livro/01`) quebra progresso, áudio e analytics | Baixa, se seguido o §4 | Alto | Chave congelada; histórias novas usam prefixo novo, não renomeiam as antigas. |
| Texto editado depois da narração desalinha o áudio e a retomada | Média | Médio | `versao_texto` + degradação (§7.2, §6.1). |
| Migração de `FICHAS`/`GLOSSARY` altera texto canônico por engano | Média | Alto | Script gera e compara; revisão pelo bible-keeper; testes MUN-02 e LEI-08. |
| Índice de `content/` lido no build aumenta o JS do cliente | Média | Médio (PERF-03 já está 35–54 KB acima) | Índice só no servidor (`server-only`); cliente recebe só o que a página usa; spoiler revelado em JSON sob demanda. |
| Duas fontes (markdown e espelho no catálogo) divergem | Média | Médio | Ação do admin atualiza os dois; `check-catalogo.mjs` no CI acusa diferença. |
| Spoiler "vaza" pelo HTML ou pela busca | Média | Médio | Servidor sempre renderiza selado; busca e chat filtram pelo ponto de leitura. Estado editorial para o que for segredo de fato. |
| Edição pelo admin vai para `main` enquanto o código está em `stage` | Alta | Médio | Decidir `GITHUB_BRANCH` antes de ligar o admin em produção. |
| Supabase gratuito pausa ou estoura 1 GB de Storage com áudio | Média | Médio | Keep-alive; M4A 64 kbps ≈ 0,5 MB/min (≈ 1.900 min no 1 GB, sem imagens). Monitorar na linha de saúde. |
| Build no disco exFAT | Já acontece | Baixo | Seguir o preload documentado; distDir próprio por medição. |
| Supabase inexistente impede validar tudo que é banco | Certa, hoje | Alto | Incremento 0 abaixo é pré-requisito. |

### 10.2 Ordem de implementação em incrementos

Cada incremento termina com `npx tsc --noEmit` limpo, testes pgTAP e E2E da área verdes, e nenhuma URL existente alterada.

| # | Incremento | Entrega | Depende de |
|---|---|---|---|
| 0 | **Base viva** | Projeto Supabase novo (`ux/SUPABASE-SETUP.md`); decisão sobre `GITHUB_BRANCH`; corrigir regex de `lib/data/audio.ts:41` com teste; remover resíduo de `conto-amara.md` (com aval da autora) | Autora (credenciais) |
| 1 | **Catálogo com uma fonte** | Índices `content/*/index.md` com `capitulos:`; `lib/navigation.ts` lê o índice; `generateStaticParams` do índice; `criarTexto()` insere no catálogo; `check-catalogo.mjs` compara índice × banco; remover `lib/document-publish.ts` | 0 |
| 2 | **Histórias** | Migração `…_historias.sql`; entidade História; rotas `/historias/<h>` e `/historias/<h>/<c>`; ampliar as regex (lacuna 3); "Nova história" e "Adicionar capítulo" no admin | 1 |
| 3 | **Entradas do mundo** | `content/mundo/` com personagens (migrados de `FICHAS`/cores), conceitos (de `GLOSSARY`); `CharacterSlug` aberto; `entradas_estado`; formulário de entrada no admin | 1 |
| 4 | **Locais, eventos e relações** | Locais e eventos migrados com bible-keeper; `relacoes`, `participantes`, `aparecem`; páginas `/lugares`, `/linha-do-tempo`, `/glossario`; "aparece em" nas fichas | 3 |
| 5 | **Spoilers** | `revela_apos` em entradas, seções, relações, resumos e mídia; ponto de leitura (aparelho + conta + manual); selado no servidor; busca e chat filtrados; decisão sobre Kairo | 4, 6 (parte conta) |
| 6 | **Progresso entre aparelhos** | `salvar_progresso_lote`; sincronização no login; `versao_texto` no progresso; `profiles.prefs.revelado` | 0 |
| 7 | **Mídia** | Tabela `media` com `alt`; migração de `image_positions` e `characters.image_url`; imagens por entrada | 0, 3 |
| 8 | **Áudio fiel** | `versao_texto`, `n_paragrafos`, `mapa_origem`; destaque só com mapa real; aviso de texto alterado; guia de alinhamento local | 0 |
| 9 | **Rascunho separado do publicado** | `content/_rascunhos/` e "Publicar alterações" | 1 |
| 10 | **Limpeza** | Remover colunas mortas de `characters`, bucket `gallery` vazio, `BRIEFING.md` marcado como histórico | 3, 7 |

Incrementos 6, 7 e 8 são independentes entre si e podem correr em paralelo depois do 0. O 5 é o único que muda a experiência de leitura de forma visível e deve passar por revisão da autora antes de ir ao ar.
