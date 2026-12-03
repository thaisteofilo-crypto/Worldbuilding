# Auditoria do admin, leitoras e conexões (R6, ponto de partida, 2026-11-24)

O site em http://localhost:3000 roda com `KORU_OFFLINE=1` (fora de produção): admin abre sem login; números de Leitoras vêm de exemplo fixo (`app/admin/_lib/leitoras.ts:221-253`). Capturas: `C:\Users\THAIST~1\AppData\Local\Temp\claude\696eaf944f624ef8\4eac3afd-f80e-4be2-9bcf-82366e916f53\scratchpad\admin-shots\<tela>-<390|1440>.png` (admin, leitoras-7d, leitoras-30d, leitoras-livro01, arquivo, imagens, conversas, cadastros, configuracoes, texto-novo, texto-livro01). Medidas: `...\scratchpad\medidas.json`.

## Mapa
Coluna máx. 960px (`app/admin/(protected)/layout.tsx:32`). Menu: Escrever · Leitoras · Arquivo (`components/admin/admin-nav.tsx:399-403`).
| Rota | O que faz | Altura 390/1440 | botões·links·campos |
|---|---|---|---|
| /admin (Escrever) | saudação, Novo texto, saúde, Próximo passo, busca, 4 filtros, 34 textos com "…" | 3091/2996 | 38·35·1 |
| /admin/texto/[slug] | título, editor, Áudio e Gerar post empilhados; Publicar preso no topo | **28321/24963** | 12–17·4·2 |
| /admin/texto/novo | título, tipo, editor | 1246/1282 | 13–18·1·2 |
| /admin/leitoras | 4 números, Histórias (barrinhas), De onde vieram | 1297/1243 | 3·3·0 |
| /admin/leitoras/[slug] | funil + todos os parágrafos com "onde param" | 6562/6021 | 0·1·0 |
| /admin/arquivo | 3 cartões + 11 banners abertos | 2741/1710 | 11·3·8 |
| /admin/arquivo/imagens(+[uso]) | abas Capas/Personagens | 3211/2205 | — |
| /admin/arquivo/conversas | aprovar perguntas | 927 | 4·3 |
| /admin/arquivo/cadastros | lista de contas | 900 | 0 |
| /admin/arquivo/configuracoes | site "ao vivo" + Trocar imagem + Mais opções | 4647/5413 | 23·56·57 títulos |
| /admin/banners, /arquivo/home | só redirecionam | — | — |

## Problemas
- Topo da Escrever espremido: título, botão, parágrafo, saúde, Próximo passo num `gap-4` (`app/admin/(protected)/page.tsx:37-50`), parágrafo com `-mt-2` (`:47`).
- "Próximo passo" em 12px em caixa tingida (`components/admin/primeiros-passos.tsx:20-25`); subtítulo de cada texto 12px (`lista-textos.tsx:67`).
- Lista = parede de 34 linhas iguais (~56px), sem agrupar Livro/Contos/Bíblia nem estado/data/leituras (`lista-textos.tsx:54-67`).
- Página do texto 25–28 mil px: Editor+Áudio+Post juntos (`components/admin/documento.tsx:209-229`), atalhos só âncoras (`:170-184`), barra presa junta Voltar/Publicar/estado (`:119-163`). É o pior "corrido".
- Arquivo mistura navegação (3 cartões) e 11 banners abertos (`arquivo/page.tsx:30-32`); trocar imagem em 3 lugares (Banners, Imagens, Configurações; `cartoes-painel.tsx:459`).
- Cadastros dentro de Arquivo (`components/admin/abas.tsx:547-550`), longe de Leitoras.
- Configurações: site inteiro renderizado (57 títulos, 56 links; `arquivo/configuracoes/page.tsx:27-40`); ajustes de texto escondidos em "Mais opções".
- Detalhe da obra lista todos os parágrafos (`leitoras/[...slug]/page.tsx:83-102`).

## Leitoras: dados e por que a proporção não aparece
Dados (`supabase/migrations/20261027120300_analytics.sql`): `sessions` (entrada, referrer, utm_source/medium/campaign, país, aparelho, navegador); `events` (page_viewed, reading_started, reading_progressed 25/50/75, reading_completed, audio_*, heartbeat, next_clicked, web_vital; obra, parágrafo, marco); `reading_progress` (contas). Painel lê só `painel_leitoras` e `painel_abandono` (`lib/data/audience.ts`, `app/admin/_lib/leitoras.ts`).
Por quê (`components/admin/leitoras.tsx`): (1) cada obra medida contra si mesma, 1ª barra sempre 100% (`:44`) — obra com 30 e com 6 aberturas parecem iguais; (2) barras de 4px sem números (`:47-53`), números só em "Ver em tabela" recolhido (`:182-191`, retirados de propósito `:66`); (3) 4 números do topo sem relação (126/54/27/33, sem "43% começaram") (`:18-39`), explicação só para leitor de tela (`:31`); (4) só 3 obras, resto em "Ver todas" (`:61`); (5) origens só proporção ao maior, sem %; SQL corta em 5; nada junta `instagram`/`l.instagram.com`/`com.google.android…`/`direto` (nomes bonitos só no exemplo offline); (6) leitora sem conta tem id que muda por dia (LGPD) → "Voltaram" só conta contas, e 7/30 dias contam a mesma pessoa várias vezes; painel não avisa.
Possível só com dados existentes (nova consulta, sem nova coleta): fatia de cada obra (barras mesma escala, nº e %); funil em % sempre aberto; taxas no topo; curva do Livro capítulo a capítulo; origem por obra (`utm_campaign`); tempo ativo (heartbeat), "seguiu para o próximo" (next_clicked), áudio até o fim, aparelho, país; tendência e comparação com período anterior; "onde param" só top 5. Falta: retorno sem conta (decisão LGPD), tabela de junção de origens, insights do Instagram (API), números do Substack (manual/CSV), assinantes de newsletter (não existe).

## Conexões: o que existe
- Instagram no rodapé: só link via `NEXT_PUBLIC_KORU_INSTAGRAM_URL` (`components/nav/site-footer.tsx:13`).
- "Gerar post" (`components/social/gerar-post.tsx`, aberto em `documento.tsx:225-229`): PNG Feed 1080×1350, Story 1080×1920, Link 1200×630 via `/og/[formato]/[...chave]`; frase editável; baixar/compartilhar; "Copiar link" com `utm_source=instagram&utm_medium=social&utm_campaign=<obra>&utm_content=post` + alt sugerido (`lib/social/utm.ts`, `lib/social/alt-sugerido.ts`).
- Prévia de link automática (opengraph-image em livro, contos, bíblia, mundo, personagens).
- Origem medida (`lib/analytics/root.tsx:23-36`).
- Substack/newsletter/RSS/captação de e-mail: nada no código nem no `.env.example`.
Pela metade: `obraDaCampanha()` citada em `utm.ts:9` não existe; `utm.ts:12` aceita facebook/linkedin/x/whatsapp/threads mas o botão sempre marca instagram (`gerar-post.tsx:150`); utm_campaign/medium gravados e nunca mostrados; origens não juntadas; Cadastros sem exportação/consentimento (não serve de newsletter).
Caminhos realistas: Instagram manual (Gerar post + escolher rede + juntar origens + página "link na bio" com links marcados); Instagram automático (conta profissional Criador/Comercial, app no painel Meta, permissão instagram_content_publish, chave só no servidor; Instagram Login dispensa Página do Facebook; imagens JPEG em URL pública — `/og/...` já são públicas; ~50 posts/24h; Story só conta Comercial; Insights possíveis) — custo médio/alto; Substack: SEM API oficial de publicação (a Developer API de 2026 só lê perfis com aprovação; libs não oficiais quebram e ferem termos) → botão "Copiar para o Substack" (texto limpo + link com utm_source=substack), ler RSS `<publicação>/feed` (~20 últimos, só leitura), formulário de assinatura embutido do Substack; newsletter própria (Buttondown/Kit têm API, exige consentimento LGPD); WhatsApp/Threads/X: link marcado + prévia (já existe).

## Proposta do auditor (não obrigatória)
Menu com 4 itens: Escrever · Leitoras · Divulgar · Site.
- Escrever: topo em 3 faixas separadas (24–40px); "Próximo passo" 15px; lista agrupada Livro/Contos/Bíblia recolhível; linha com estado, data e nº de leitoras.
- Texto: abas de verdade em páginas separadas (Texto | Áudio | Leituras desta obra | Post); barra presa só Voltar, estado, Publicar.
- Leitoras: coluna até ~1200px; 3 taxas no topo com nº embaixo + aviso visível sobre quem não tem conta; fatia de cada obra (mesma escala, nº e %), sem esconder; funil em tabela com barras sempre aberto; curva do Livro; origens juntadas por rede com %; campanha por obra; aparelho e tempo numa linha secundária; comparação com período anterior; Cadastros vira aba "Contas".
- Divulgar (novo): obra → peças (Feed/Story/Link) → rede → copiar link marcado; bloco "Copiar para o Substack"; área "Canais" com explicação simples e estado Ligado/Não ligado/Manual e o que falta (Instagram, Substack, Newsletter, WhatsApp).
- Site (antigo Arquivo): um só lugar para imagens (Banners e Imagens como abas do editor ao vivo); "Textos do site" visível; Perguntas ao mundo com contador; IA em "Avançado".
- Respiro: mínimo 15px para informação importante; ≥40px entre seções; sem margens negativas; 1 ação principal por tela; ≤2 níveis de título; listas longas recolhidas por grupo.
