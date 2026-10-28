# HEU-01 · ciclo 1 (2026-10-28)

Suíte: tests/e2e/orcamento/feedback.spec.ts, contra next dev próprio (KORU_OFFLINE=1, porta 3461; o admin offline só abre em dev). Cada teste prova, por ação: (1) resposta segurada 3 s → indicador aria-busy em ≤ 100 ms do toque; (2) duplo clique → 1 requisição só; (3) 500 forçado → mensagem com próxima ação (role=alert). Saída em ciclo1-testes.txt.

| Ação | ≤ 100 ms | Mensagem final | 1 request no duplo clique | 390 | 1440 |
|---|---|---|---|---|---|
| entrar | sim | sim | sim | ok | ok |
| perguntar ao mundo | sim | sim | sim | ok | ok |
| criar rascunho | sim | sim | sim | ok | ok |
| publicar | sim | sim | sim | ok | ok |
| dar play | sim | sim | sim | ok | ok |
| enviar áudio | sim | sim | sim | ok | ok |
| enviar imagem | sim | sim | sim | ok | ok |
| gerar template (baixar o post) | sim | sim | sim | ok | ok |
| despublicar | sim | sim | sim | ok* | ok |
| salvar configuração (senha da IA) | — | — | — | pulado | pulado |

\* despublicar a 390 falhou 1 vez no 1º toque após compilação do dev (496 ms); repetido 3x (--repeat-each=3): 3/3 verdes.
"Salvar configuração" fica pulado: a troca da senha da IA está desligada neste servidor (campo ausente); não é ação da leitora.
alert()/confirm() nativos: 0 (rg 'alert\(|confirm\(' app components).
