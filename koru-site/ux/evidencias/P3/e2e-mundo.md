# P3 · Mundo · resultado dos testes

Data: 2026-10-27 · Ambiente: `next dev --webpack` com `KORU_OFFLINE=1` na porta 3103 (worktree P3, base f96c010).
Comando: `E2E_BASE_URL=http://localhost:3103 npx playwright test tests/e2e/mundo --project=chromium-390 --project=chromium-1440`

Resultado: **40 passed (1.8m)**, 0 falhas.

| Critério | O que o teste mede | 390 | 1440 |
|---|---|---|---|
| MUN-03 | /mundo: 3 blocos, ≤ 32 focáveis (medido: 28 no mobile, contando cabeçalho e rodapé), 0px de rolagem lateral, axe sem violação séria | ok | ok |
| MUN-01 (tarefa 10) | /mundo → ficha de amara, orike e kairo em 1 toque | ok | ok |
| MUN-03 | 12 partes da bíblia: 100% das tabelas (41) em `role=region` + `aria-label` + `tabindex=0`, 0 `th` sem `scope`, 0px de rolagem lateral, "Próximo" N → N+1 e a última → /mundo | ok | ok |
| MUN-02 | 9 fichas: 0 `details[open]`, 0 termos proibidos, 0 rótulos sem acento, 0 `img` em Oruku, `details` abaixo da dobra no mobile | ok | ok |
| MUN-01 (tarefa 11) | ficha → conto em 1 toque | ok | ok |
| LEI-08 (tarefa 8) | 5 termos: URL não muda, sheet ≤ 40% da altura (198px de 844), `aria-modal`, `aria-labelledby`, foco dentro, 20 Tabs sem sair, Esc fecha e devolve o foco ao termo, `aria-expanded`/`aria-controls` no gatilho | ok | ok (popover) |
| LEI-08 | ≤ 1 marcação por termo em cada parte da bíblia (0 duplicadas em 12 textos) | ok | ok |
| MUN-04 (tarefa 14) | 100% `next/image` com `alt`, 1 controle de filtro no mobile, abrir 1 toque, → troca de imagem, fechar 1 toque, diálogo nas 5 verificações | ok | ok |
| MUN-05 | `/conversar` → 308 para `/perguntas-ao-mundo`; campo e "Enviar" no topo; 0 contadores; 0 chat flutuante; acordeão por teclado; axe | ok | ok |

Verificação manual extra (Playwright MCP): pergunta "O que é o Ngurui?" enviada em 2 toques + digitação; a resposta chega por streaming e aparece o aviso de moderação ("Sua pergunta fica guardada e só aparece nesta página depois que a autora aprovar"). A lista pública só lê `is_hidden = false`.

Capturas (checkout principal, `koru-site/ux/evidencias/`): MUN-02/ficha-amara-390.png, ficha-oruku-390.png, ficha-temiku-1440-conexoes.png · MUN-03/mundo-390.png, mundo-1440.png · MUN-04/galeria-390.png, lightbox-390.png · MUN-05/perguntas-390.png, pergunte-resposta-390.png · LEI-08/glossario-sheet-390.png, glossario-popover-1440.png.

Não medido aqui (fica para a P8 em build de produção): WebKit, CLS com Lighthouse, NVDA/VoiceOver.
