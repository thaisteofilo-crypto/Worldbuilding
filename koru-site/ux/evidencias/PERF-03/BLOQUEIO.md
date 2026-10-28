# PERF-03, limite do framework

Meta 9/10: first-load JS ≤ 120 KB gzip em todas as rotas do leitor.

Na build de produção (`next build --webpack`, Next 16.2, React 19.2), três chunks entram em toda rota antes de qualquer código do site: react-dom 62,6 KB + runtime do App Router 58,8 KB + runtime do webpack 2,7 KB = **124 KB gzip**. A meta de 120 KB fica abaixo do piso com zero linha de código próprio. Com Turbopack o piso é maior.

Medido depois do ciclo 1 da frente desempenho: 155 a 175 KB por rota (antes 158 a 182). O código próprio somado é de ~31 a 51 KB; a nota 8 (≤ 150 KB) exige cortar mais ~20 KB (tailwind-merge 8,3 KB via `cn`, o chunk do leitor com glossário, sumário, cromo e retomada ~13 KB).

O que não depende do framework e segue aberto: a redução de 6.000 linhas contra `73876f2` (`git diff --shortstat 73876f2..HEAD -- koru-site` = +134.646 / −35.964, saldo positivo; a maior parte são evidências e testes desta rodada de critérios).
