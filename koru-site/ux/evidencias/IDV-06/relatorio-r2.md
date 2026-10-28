# IDV-06 · rodada 2 (2026-10-28)

Medição Playwright a 390 px, KORU_OFFLINE=1, porta 3200. Os dados brutos estão em `r2-medicao.json`.

| Item | Resultado |
|---|---|
| Slots no código | inicio, livro, contos, mundo, vazio, nao-encontrado, manutencao, entrar |
| Slots em Arquivo · Home do site (`app/admin/_lib/imagens.ts`) | slot-inicio, **slot-livro**, **slot-contos**, slot-mundo, slot-entrar, slot-vazio, slot-nao-encontrado, slot-manutencao |
| Abertura do Livro (/livro/01) e dos Contos (/contos/amara) | faixa `capa-leitura` com `data-nome=livro/contos`: imagem do slot quando existe, Doppler quando não |
| Marcador no admin | só o ícone Phosphor ImageSquare, sem texto |
| Toques da porta Arquivo até a troca | 1 Arquivo → 2 Home do site → 3 Trocar (≤3) |
| CLS do slot | 0 em /, /mundo e /entrar. Em /livro/01 e /contos/amara o CLS de 0,10 vem do `footer` (dev, streaming), não do slot |
| Alt | `alt` obrigatório no tipo; a imagem decorativa usa "" |

Pendente: a troca real da imagem precisa do Supabase, que este modo não tem.
