# HEU-03 · ciclo 1 (2026-10-28)

Servidor: next dev próprio, KORU_OFFLINE=1, porta 3461 (admin offline liberado; em next start o admin exige login). Saída em ciclo1-testes.txt.

| Prova | Teste (tests/e2e/admin/admin.spec.ts) | 390 | 1440 |
|---|---|---|---|
| Texto novo nasce rascunho | "texto novo nasce rascunho; publicar em 3 toques; desfazer em 1" | ok | ok |
| Arquivar → Desfazer (toast 8 s) → excluir só de Arquivados, diálogo nominal (alertdialog "Excluir “título”") | "arquivar desfaz pelo aviso; excluir só de Arquivados..." | ok | ok |
| Validação no blur (título vazio avisado ao sair do campo) | "título vazio é avisado ao sair do campo" | ok | ok |
| Arquivar/ocultar/tirar do ar + Desfazer: imagem capa, imagem personagem, conversa, áudio | "HEU-03 · arquivar → aviso → Desfazer em cada tipo" | ok | ok |
| 0 DELETE físico pela UI | "nenhum DELETE físico alcançável pela interface" | ok | ok |

DELETE de lib/github-writer.ts:175 (deleteContentFile): único importador é app/admin/_lib/excluir-definitivo.ts, chamado só por excluirTexto() em app/admin/_lib/textos.ts:243, que recusa se o texto não estiver "arquivado" ou for canônico (linhas 234-237). Ou seja: só é alcançável pelo diálogo nominal de "Excluir para sempre" a partir de Arquivados.
