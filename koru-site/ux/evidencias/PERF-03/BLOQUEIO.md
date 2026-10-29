# PERF-03, limite do framework (ciclo 2)

Meta 9/10: first-load JS ≤ 120 KB gzip em todas as rotas do leitor.

Na build de produção (`next build --webpack`, Next 16.2, React 19.2), três chunks entram em toda rota antes de qualquer código do site: react-dom 61,3 KB + runtime do App Router 57,4 KB + runtime do webpack 2,7 KB = **121 KB gzip**. Com os módulos do Next que o `next/link` puxa (no chunk `koru-base`), o piso chega perto de 135 KB. A meta de 120 KB fica abaixo desse piso mesmo sem nenhuma linha de código próprio.

Ciclo 2 (`../PERF/first-load-desempenho-ciclo2.txt`): 155 a 174 KB por rota (no ciclo 1, 155 a 175). Saíram do JS inicial a lista do glossário, a raiz do áudio e o chat (que baixava na hidratação). O que ainda separa as rotas de 150 KB: `tailwind-merge` (8,2 KB, usado por `cn` em quase todo componente cliente) e o chunk do leitor (~11 KB: cromo, painel, sumário, retomada).

Pacotes proibidos nos chunks do leitor: 0 (`medir-perf.mjs`). `components/sections` não existe.

Código morto (`npx knip`, 2026-10-28): 1 arquivo (`components/home/selo-lido.tsx`) e 3 exports sem uso (`grafismoDe`, `rotuloDaBolinha`, `estaLida`), todos de outras frentes (home, grafismo); 0 dependências sem uso.

Redução de linhas contra `73876f2`, só código-fonte (`git diff --shortstat 73876f2..HEAD -- koru-viewer/app koru-viewer/components koru-viewer/lib koru-viewer/hooks`): +23.458 / −33.838, **saldo de −10.380 linhas** (meta: −6.000). O saldo positivo do ciclo 1 vinha de evidências e testes.
