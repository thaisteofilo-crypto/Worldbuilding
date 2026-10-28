# P8 · Pendências depois da integração

## Dependem da autora
- Criar o projeto Supabase novo, preencher o `.env.local` e rodar `node scripts/supabase-setup.mjs` (passo a passo em `ux/SUPABASE-SETUP.md`). O `.env.local` ainda aponta para o projeto apagado.
- Ligar a proteção de branch em `stage` e `main` com o comando do `koru-viewer/README.md` (o CI não mexe nas configurações do GitHub).
- Enviar as imagens dos espaços (Arquivo · Home do site: "Abertura da home", "Abertura do Mundo", "Tela de entrar", "Galeria vazia", "Página não encontrada", "Manutenção") e aprovar cada uma.
- Informar a URL do Instagram (`NEXT_PUBLIC_KORU_INSTAGRAM_URL`) e definir `NEXT_PUBLIC_SITE_URL`.
- Limpar os resíduos de teste no topo de 7 contos em `content/` (a página já os esconde).
- Revisar lado a lado os 8 pares de IDV-09.

## Código (próximo pacote)
- **Série Doppler (IDV-05)**: `lib/grafismo/doppler.ts` procedural, teste de fidelidade aos 16 SVGs e troca da `CapaGranulada` em cards, aberturas, player, OG e templates.
- **Orçamento de JS (PERF-01/02/03)**: carregar sob demanda o menu, a busca, o glossário e o painel de leitura. O alvo é ≤ 150 KB gzip (hoje 270 a 314) e Performance ≥ 90 (hoje 72 a 87).
- Editor no padrão Google Docs e admin mais simples (ADM-05 e ADM-06, emenda 2): não entraram nesta onda.
- Transcodificação de áudio (AUD-03), que precisa de um worker com ffmpeg.
- O teste ADM-04 (falhas simuladas) fica instável em `next dev` com 2 workers: às vezes o link da linha de saúde some do DOM numa das 5 simulações. Isolado, passa sempre.
- Aviso de build "whole project traced" (`lib/content.ts` via `app/api/search`). Não bloqueia o build.

## Medições que faltam
- Com Supabase: pgTAP, Advisors, diff de tipos, Range 206 do áudio, keep-alive, tarefa 15 (login no admin), retomada entre aparelhos e números de Leitoras.
- WebKit (projetos `webkit-390/1440`), NVDA + Firefox, VoiceOver + Safari iOS, iPhone e Android reais (A11Y-10).
- gitleaks no histórico (SEG-01).
- 10 execuções verdes seguidas do CI no GitHub (PERF-04).
