# HIE-03 · Teste dos 5 segundos no 1º viewport — Revisor R6, rodada 1 (2026-11-24)

Prints: `../HIE-01/shots/<tela>-390.png` e `-1440.png` (36 rotas) + `ov-*.png` (menu, sheets, pergunta [id], erro). Feito só pelo print, sem rolar.

| Tela | Onde estou | O que é | Ação principal | 390 | 1440 |
|---|---|---|---|---|---|
| home | Korú (início) | mundo; passos 1-2-3 | Começar pela Bíblia | ok | ok |
| mundo | Bíblia do Mundo | índice da Bíblia | Começar: Manifesto (1440 visível; 390 abaixo do corte, "Por onde começar" visível) | ok | ok |
| bíblia parte / conto / livro | rótulo + h1 | texto | ler (Ouvir / Aa / Sumário) | ok | ok |
| personagens | Personagem | ficha | Ler o conto | ok (h1 só em y=583) | ok |
| perguntas / pergunta [id] | Perguntas ao mundo | perguntas | Enviar pergunta / ler | ok | ok |
| entrar, 404, manutenção, erro | ok | ok | ok | ok | ok |
| menu, sumário, glossário, chat, ajuste | ok | ok | ok | ok | ok |
| admin painel | Escrever | plano de lançamento | Novo texto | ok | ok |
| admin texto (Texto/Áudio/Divulgar) | aba marcada | texto | **"Opções"** (rótulo genérico com peso de primária) | FALHA | FALHA |
| admin texto novo | Novo texto | formulário | Criar rascunho | ok | ok |
| admin site: imagens/banners/conversas/configurações/ao-vivo | Site + aba | ok | ok | ok | ok |
| admin site: cadastros ("Contas") | **nenhuma aba marcada** (Imagens/Textos/Perguntas) | Contas | (consulta) | FALHA | FALHA |
| admin imagens (+[uso]) | abre em `/admin/arquivo#capas`, no meio da página; sem h1 | ambíguo | "Enviar imagem" de outra seção | FALHA | FALHA |
| admin leitoras | Leitoras | números + obras | período / obra | ok | ok |
| admin leitoras [obra] | ← Leitoras + obra | funil | (consulta) | ok | ok |
| admin conexões | Conexões | canais | (estado) | ok | ok |

## Metadados e rótulos
- Metadado acima do conteúdo: `/admin/leitoras/[obra]` "Parágrafo 5 de 82" (12px) acima do trecho citado (`app/admin/(protected)/leitoras/[...slug]/page.tsx:109`). `/admin/conexoes`: rótulo "Manifesto" repete o título "Manifesto" logo abaixo.
- Rótulos genéricos: "Opções" (botão principal do texto publicado, `components/admin/publicar-controle.tsx:215`); acordeão "Site" dentro da página "Site" (configurações); aba "Textos" a 390 (1440 diz "Textos do site").
- Resultado: teste dos 5 s ok em 33/38 telas-tipo por viewport (≈ 87%).
