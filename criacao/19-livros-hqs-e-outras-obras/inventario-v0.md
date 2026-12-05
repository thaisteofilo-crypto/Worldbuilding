# Inventário v0: produção editorial e outras obras

| ID proposto | Obra | Arquivo | Estado | Observação |
|---|---|---|---|---|
| OBR-001 | Livro-texto para InDesign (livro de arte do mundo, "O mundo onde a memória tem peso") | `v0/livro-indesign/KORU-livro-texto-para-indesign.docx` | Rascunho de trabalho, cerca de 5.600 palavras, com marcadores `[IMAGEM]` e `[DESENVOLVER]` | É o mundo, não a história de Temiku: capítulos temáticos (Akwu, cosmologia e outros), vinhetas de apoio a reescrever na voz da autora |
| OBR-002 | Guia de diagramação | `v0/livro-indesign/KORU-guia-de-diagramacao.docx` | Sugestão de partida, cerca de 1.460 palavras | Formato 17 x 24 cm, grade de 6 colunas, corpo 10/15, sangria de 3 mm, papel e capa dura; instruções de importação e estilos KORU |
| OBR-003 | Documento fundacional consolidado | `v0/koru-completo.docx` e `v0/koru-completo-extracted.txt` | Versão de abril/2026, 5.756 palavras, texto sem acentos | Partes I a IV (mundo, criaturas, personagens, história de Temiku); anterior ao livro de 12 capítulos |
| OBR-004 | Livro narrativo "Korú, A História de Temiku" | `v0/conteudo/livro/` | Completo, 50.743 palavras | Ver HIST-001 a HIST-013 em 17 |
| OBR-005 | Coletânea "Vozes do Akwu" | `v0/conteudo/contos/` | 9 contos completos, 28.537 palavras | Ver HIST-014 a HIST-022 em 17 |
| OBR-006 | Site Korú (viewer) | `koru-site/koru-viewer/` | No ar localmente, fora de `v0/` | Ver abaixo |
| OBR-007 | Fichas de personagem e cards | `v0/design-de-personagem/`, `v0/cards/` | 8 fichas e 35 cards (não abertos) | Material visual, não editorial |

## O site em `koru-site/`

Aplicação Next.js (app router, Tailwind, shadcn) que lê os markdowns de `koru-viewer/content/` e publica bíblia, livro e contos com tipografia editorial. Tem rotas para mundo, personagens, livro, contos, conversar e perguntas ao mundo, mais login e área admin. Os documentos de apoio (`BRIEFING.md`, `QA-REPORT.md`, `AUDITORIA-LEITOR.md`) ficam na raiz de `koru-site/`.

## Lacunas

- Nenhum HQ, roteiro ou quadrinho na v0.
- O livro de InDesign segue a bíblia (luz do teto), não o ebook do Drive (luz do chão).
- Não há versão revisada na voz da autora das vinhetas do livro de arte.
