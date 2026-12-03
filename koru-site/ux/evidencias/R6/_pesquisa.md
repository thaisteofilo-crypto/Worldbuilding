# Pesquisa de referências (R6, 2026-11-24)

## Tipografia / leitura
- @tailwindcss/typography 0.5.20 é compatível com Tailwind v4 (`@plugin "@tailwindcss/typography";`); personalizar com `@utility prose-koru { --tw-prose-body: var(--color-…) }`. Opcional: o projeto já tem mapa MDX próprio; só adotar se simplificar.
- Utopia (utopia.fyi): gerar escala fluida `clamp()` e colar no `@theme` (sem plugin).
- Referências sem pacote: Standard Ebooks Manual of Style; Butterick (45–90 car./linha); `text-wrap: pretty` no corpo, `balance` nos títulos, `hyphens: auto` com `lang="pt-BR"`; ritmo com unidades `lh`/`rlh`.
- Leitores React (Thorium Web, react-reader, foliate-js) são EPUB: só referência de UI (painel de fonte, sumário com item atual).
- Não há componente pronto de controles (fonte+áudio+sumário) para MDX: montar com primitivas Radix/shadcn já usadas.

## Admin / dashboards
- shadcn blocks `dashboard-01` + `sidebar-07` (estilo new-york-v4, Tailwind v4/React 19) e shadcn charts (Recharts v3). Adaptar à identidade (tokens, pílulas, sem cores padrão do shadcn).
- NÃO usar `@tremor/react` (React 18 / Tailwind v3). Tremor Raw (copiar e colar) só se precisar de BarList.
- Padrão de painel de leitura (Ghost/Plausible/Umami): 3–4 KPIs no topo, série no tempo, lista de textos ordenada por leitura (BarList), 1 filtro de período.
- Umami (MIT, v3.5.0) / Plausible CE (v3.2.2 é patch de segurança RCE) como analytics self-host — fora do escopo desta rodada.
- Skill `dataviz` disponível na sessão: usar para gráficos/KPIs do admin.

## Integrações
- Instagram Graph API (Instagram Login, só a própria conta, Standard Access sem app review): imagem, carrossel, Reels; Story só Business; imagens JPEG em URL pública; limite 50–100/24h (conflitante). Requer conta profissional + app Meta + chave no servidor.
- Substack: sem API oficial de publicação; RSS `/feed`, importação RSS/CSV, embed de inscrição. Libs não oficiais usam sessão e ferem termos.
- Newsletter com API: Buttondown (POST /emails rascunho), Kit v4 (broadcast rascunho/agendado), Ghost Admin API, beehiiv (create post como rascunho, plano pago).
- Buffer API: sinais conflitantes para Instagram via chave pessoal.

## Skills
- frontend-design (oficial Anthropic), vercel-labs/agent-skills `web-design-guidelines` (100+ regras de UI, tipografia, foco, movimento), `dataviz` (já disponível), `vercel:react-best-practices` (já disponível).
