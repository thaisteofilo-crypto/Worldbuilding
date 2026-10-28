# A11Y-10: roteiro manual (leitores de tela e aparelhos reais)

Status: **pendente de execução humana**. Nenhum item abaixo foi marcado sem ter sido feito de verdade.

## Lighthouse em produção

- Local não dá: `KORU_OFFLINE=1` só vale em dev, e `next start` exige Supabase.
- A medição de produção roda no job `CI / lighthouse` (`.github/workflows/ci.yml`): baixa o `next build` do job `site` e roda `npx lhci autorun` com `next start -p 3100` em 20 rotas do leitor e do admin (`lighthouserc.json`). O relatório fica no artefato `lighthouse` de cada execução.
- Referência em dev (2026-10-28, `resumo-lighthouse.json`): Acessibilidade 100 em todas as rotas medidas.
- 2026-10-28 (ciclo 2): `gh run list --workflow ci.yml` responde 404, o workflow ainda não está no `main` (sem push nesta fase). Não existe artefato `lighthouse` de produção até o merge no `main`.

## Leitores de tela: fluxo "home → abrir conto → ouvir → Próximo"

| Etapa | NVDA + Firefox (Windows) | VoiceOver + Safari (iOS) |
|---|---|---|
| 1. Home: marca, 3 portas e "Pular para o conteúdo" anunciados | [ ] | [ ] |
| 2. Abrir um conto pelo índice | [ ] | [ ] |
| 3. Ouvir: botão anuncia "Ouvir …", depois "Pausar"; avançar 15 s | [ ] | [ ] |
| 4. "Próximo" no fim do texto leva ao seguinte | [ ] | [ ] |

Registro: data, versão do sistema, versão do navegador e leitor, resultado e observação por etapa.

## Aparelhos reais: 6 tarefas

| Tarefa | iPhone · Safari | Android · Chrome |
|---|---|---|
| Ler o capítulo 1 | [ ] | [ ] |
| Retomar onde parou | [ ] | [ ] |
| Ouvir com a tela bloqueada | [ ] | [ ] |
| Ir ao próximo | [ ] | [ ] |
| Buscar | [ ] | [ ] |
| Publicar como admin | [ ] | [ ] |

Modelo do aparelho / versão do sistema / data / quem fez:

## Cobertura automatizada que antecede o roteiro

- `tests/e2e/navegacao/teclado-9-tarefas.spec.ts`: as 9 tarefas de A11Y-04 só com teclado (log em `../A11Y-04/teclado-*.jsonl`).
- `tests/a11y/rodada3.spec.ts`: fundo `inert` nos painéis, alvo de 44px do glossário, barra de publicar fora do foco, acromatopsia, campos ≥ 16px.
- `tests/a11y/rodada2.spec.ts`: texto visível sem JavaScript nas páginas de leitura.
- `tests/a11y/ciclo2.spec.ts`: 5 verificações de diálogo em 8 painéis + nav do admin no mobile (`../A11Y-05/c2-*.jsonl`) e toast de 8 s (`../A11Y-09/c2-*.jsonl`).
