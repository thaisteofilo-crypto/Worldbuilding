# Testes E2E (chromium-390 e chromium-1440), 2026-10-30

Mesmos arquivos de teste contra o build original (HEAD 1f62863) e contra o build com os cortes.

## Falham só com os cortes

(nenhum)

## Falham só no original

- [chromium-390] › tests\e2e\grafismo\idv09-paridade.spec.ts:46:5 › sumário mobile: a seção atual tem a bolinha cheia na cor da obra

## Falham nos dois (97)

- [chromium-1440] › tests\e2e\grafismo\idv09-paridade.spec.ts:71:5 › home: cada linha do índice tem bolinhas de cor
- [chromium-1440] › tests\e2e\leitura\audio.spec.ts:122:7 › AUD-01 · ouvir em 1 toque, áudio que segue entre páginas › arquivo com 404 mostra o estado de erro em português
- [chromium-1440] › tests\e2e\leitura\audio.spec.ts:130:7 › AUD-01 · ouvir em 1 toque, áudio que segue entre páginas › rede lenta mostra o indicador de carregamento
- [chromium-1440] › tests\e2e\leitura\audio.spec.ts:159:7 › AUD-02 · player acessível › rótulos, trilho por extenso, setas de 5 s, espaço só no player, alvos ≥ 44px, axe
- [chromium-1440] › tests\e2e\leitura\audio.spec.ts:226:7 › AUD-05 · texto e voz por parágrafo › Ouvir daqui em ≤ 2 toques a ±1 parágrafo do visível
- [chromium-1440] › tests\e2e\leitura\audio.spec.ts:249:7 › AUD-05 · texto e voz por parágrafo › imersivo marca o parágrafo certo em 20 instantes, sem roubar foco nem opacidade
- [chromium-1440] › tests\e2e\leitura\audio.spec.ts:293:7 › AUD-05 · texto e voz por parágrafo › rolagem manual desliga o acompanhamento; Voltar à voz religa; pausar rola até a voz
- [chromium-1440] › tests\e2e\leitura\audio.spec.ts:363:7 › AUD-02 · play() só por gesto, em todas as rotas de leitura › abrir não chama play(); o 1º play vem de evento confiável
- [chromium-1440] › tests\e2e\leitura\audio.spec.ts:391:7 › AUD-02 · 5 tarefas só com teclado › localizar, tocar, ir a 1:30, mudar velocidade e fechar
- [chromium-1440] › tests\e2e\leitura\audio.spec.ts:430:7 › AUD-01 · player completo fora do first-load › o código do PlayerSumario só chega depois do 1º Ouvir
- [chromium-1440] › tests\e2e\leitura\audio.spec.ts:448:7 › AUD-05 · destaque da voz sem o modo imersivo › ao tocar, o parágrafo da voz é marcado sem precisar do imersivo
- [chromium-1440] › tests\e2e\leitura\audio.spec.ts:48:7 › AUD-01 · ouvir em 1 toque, áudio que segue entre páginas › 1 toque toca; mini-player ≤ 64px com ≤ 4 controles; segue no Próximo e na ficha
- [chromium-1440] › tests\e2e\leitura\leitura.spec.ts:479:7 › LEI-02 · Continuar da home leva ao parágrafo salvo › 1 toque no card: p-40 no topo (±1) e aviso some em ≤ 3 s
- [chromium-1440] › tests\e2e\mundo\evidencias-mundo.spec.ts:100:7 › MUN-03 · focáveis em /mundo e tabelas da bíblia › medida única: /mundo e as partes da bíblia
- [chromium-1440] › tests\e2e\mundo\evidencias-mundo.spec.ts:133:7 › MUN-05 · lista pública sem números nem conversas não aprovadas › /conversar 308, sem chat flutuante, sem dígitos na lista
- [chromium-1440] › tests\e2e\mundo\evidencias-mundo.spec.ts:217:7 › NAV-01 · rotas internas e aria-current › curl nas rotas proibidas e aria-current em cada rota do leitor
- [chromium-1440] › tests\e2e\navegacao\teclado-9-tarefas.spec.ts:121:7 › A11Y-04 nove tarefas só com teclado › 4. abrir e fechar menu e painéis
- [chromium-1440] › tests\e2e\navegacao\teclado-9-tarefas.spec.ts:150:7 › A11Y-04 nove tarefas só com teclado › 6. fazer login
- [chromium-1440] › tests\e2e\navegacao\teclado-9-tarefas.spec.ts:172:7 › A11Y-04 nove tarefas só com teclado › 7. publicar e despublicar um texto
- [chromium-1440] › tests\e2e\navegacao\teclado-9-tarefas.spec.ts:219:7 › A11Y-04 nove tarefas só com teclado › 8. ver o painel de leitoras
- [chromium-1440] › tests\e2e\orcamento\feedback.spec.ts:132:7 › HEU-01 · feedback das ações › perguntar ao mundo
- [chromium-1440] › tests\e2e\orcamento\feedback.spec.ts:143:7 › HEU-01 · feedback das ações › criar rascunho
- [chromium-1440] › tests\e2e\orcamento\feedback.spec.ts:156:7 › HEU-01 · feedback das ações › publicar
- [chromium-1440] › tests\e2e\orcamento\feedback.spec.ts:169:7 › HEU-01 · feedback das ações › dar play
- [chromium-1440] › tests\e2e\orcamento\feedback.spec.ts:185:7 › HEU-01 · feedback das ações › enviar áudio
- [chromium-1440] › tests\e2e\orcamento\feedback.spec.ts:204:7 › HEU-01 · feedback das ações › enviar imagem
- [chromium-1440] › tests\e2e\orcamento\feedback.spec.ts:218:7 › HEU-01 · feedback das ações › gerar template (baixar o post)
- [chromium-1440] › tests\e2e\orcamento\feedback.spec.ts:239:7 › HEU-01 · feedback das ações › despublicar
- [chromium-1440] › tests\e2e\orcamento\js-tardio.spec.ts:45:5 › busca: o atalho baixa e abre o diálogo
- [chromium-1440] › tests\e2e\orcamento\orcamento.spec.ts:146:7 › Leitora › 1 · primeira leitura até o 1º parágrafo do cap. 1
- [chromium-1440] › tests\e2e\orcamento\orcamento.spec.ts:159:7 › Leitora › 2 · retomar no parágrafo exato
- [chromium-1440] › tests\e2e\orcamento\orcamento.spec.ts:268:7 › Leitora › 10 · ficha de qualquer personagem a partir da home
- [chromium-1440] › tests\e2e\orcamento\orcamento.spec.ts:311:7 › Leitora › 13 · perguntar ao mundo
- [chromium-1440] › tests\e2e\orcamento\orcamento.spec.ts:429:7 › Admin › 15 · entrar no admin com 1 login
- [chromium-1440] › tests\e2e\orcamento\orcamento.spec.ts:453:7 › Admin › 16 e 18 · publicar em 3 e desfazer em 1
- [chromium-1440] › tests\e2e\orcamento\orcamento.spec.ts:472:7 › Admin › 17 · agendar
- [chromium-1440] › tests\e2e\orcamento\orcamento.spec.ts:485:7 › Admin › 19 · subir e publicar o áudio
- [chromium-1440] › tests\e2e\orcamento\orcamento.spec.ts:509:7 › Admin › 20 · gerar post a partir da página do documento
- [chromium-1440] › tests\e2e\orcamento\orcamento.spec.ts:529:9 › Admin › 21 · trocar imagem (capa)
- [chromium-1440] › tests\e2e\orcamento\orcamento.spec.ts:529:9 › Admin › 21 · trocar imagem (personagem)
- [chromium-1440] › tests\e2e\orcamento\orcamento.spec.ts:549:7 › Admin › 22 · abrir o painel de leitoras
- [chromium-1440] › tests\e2e\orcamento\orcamento.spec.ts:558:7 › Admin › 23 e 24 · quantas terminaram e onde abandonam a história
- [chromium-1440] › tests\e2e\orcamento\orcamento.spec.ts:571:7 › Admin › 25 · aprovar ou ocultar uma conversa
- [chromium-1440] › tests\e2e\orcamento\orcamento.spec.ts:583:7 › Admin › 26 · saúde do site visível ao entrar
- [chromium-1440] › tests\e2e\orcamento\prevencao.spec.ts:39:7 › HEU-03 · validação no blur › texto novo
- [chromium-1440] › tests\e2e\orcamento\prevencao.spec.ts:55:7 › HEU-03 · ações destrutivas › arquivar, desfazer e exclusão com confirmação nominal
- [chromium-1440] › tests\e2e\orcamento\primeira-dobra.spec.ts:119:5 › raiz do áudio monta depois da hidratação
- [chromium-1440] › tests\e2e\orcamento\streaming-perguntas.spec.ts:12:5 › perguntas: título e campo pintam antes da lista
- [chromium-390] › tests\e2e\grafismo\idv09-paridade.spec.ts:71:5 › home: cada linha do índice tem bolinhas de cor
- [chromium-390] › tests\e2e\leitura\audio.spec.ts:122:7 › AUD-01 · ouvir em 1 toque, áudio que segue entre páginas › arquivo com 404 mostra o estado de erro em português
- [chromium-390] › tests\e2e\leitura\audio.spec.ts:130:7 › AUD-01 · ouvir em 1 toque, áudio que segue entre páginas › rede lenta mostra o indicador de carregamento
- [chromium-390] › tests\e2e\leitura\audio.spec.ts:142:7 › AUD-01 · ouvir em 1 toque, áudio que segue entre páginas › no fim da faixa oferece o próximo texto sem tocar sozinho
- [chromium-390] › tests\e2e\leitura\audio.spec.ts:159:7 › AUD-02 · player acessível › rótulos, trilho por extenso, setas de 5 s, espaço só no player, alvos ≥ 44px, axe
- [chromium-390] › tests\e2e\leitura\audio.spec.ts:226:7 › AUD-05 · texto e voz por parágrafo › Ouvir daqui em ≤ 2 toques a ±1 parágrafo do visível
- [chromium-390] › tests\e2e\leitura\audio.spec.ts:249:7 › AUD-05 · texto e voz por parágrafo › imersivo marca o parágrafo certo em 20 instantes, sem roubar foco nem opacidade
- [chromium-390] › tests\e2e\leitura\audio.spec.ts:293:7 › AUD-05 · texto e voz por parágrafo › rolagem manual desliga o acompanhamento; Voltar à voz religa; pausar rola até a voz
- [chromium-390] › tests\e2e\leitura\audio.spec.ts:326:7 › MOB-02 · fixos sem colisão com o mini-player › 0 interseções, ≤ 2 flutuantes e o último interativo tocável
- [chromium-390] › tests\e2e\leitura\audio.spec.ts:363:7 › AUD-02 · play() só por gesto, em todas as rotas de leitura › abrir não chama play(); o 1º play vem de evento confiável
- [chromium-390] › tests\e2e\leitura\audio.spec.ts:430:7 › AUD-01 · player completo fora do first-load › o código do PlayerSumario só chega depois do 1º Ouvir
- [chromium-390] › tests\e2e\leitura\audio.spec.ts:448:7 › AUD-05 · destaque da voz sem o modo imersivo › ao tocar, o parágrafo da voz é marcado sem precisar do imersivo
- [chromium-390] › tests\e2e\leitura\audio.spec.ts:48:7 › AUD-01 · ouvir em 1 toque, áudio que segue entre páginas › 1 toque toca; mini-player ≤ 64px com ≤ 4 controles; segue no Próximo e na ficha
- [chromium-390] › tests\e2e\leitura\leitura.spec.ts:479:7 › LEI-02 · Continuar da home leva ao parágrafo salvo › 1 toque no card: p-40 no topo (±1) e aviso some em ≤ 3 s
- [chromium-390] › tests\e2e\mundo\evidencias-mundo.spec.ts:100:7 › MUN-03 · focáveis em /mundo e tabelas da bíblia › medida única: /mundo e as partes da bíblia
- [chromium-390] › tests\e2e\mundo\evidencias-mundo.spec.ts:133:7 › MUN-05 · lista pública sem números nem conversas não aprovadas › /conversar 308, sem chat flutuante, sem dígitos na lista
- [chromium-390] › tests\e2e\mundo\evidencias-mundo.spec.ts:217:7 › NAV-01 · rotas internas e aria-current › curl nas rotas proibidas e aria-current em cada rota do leitor
- [chromium-390] › tests\e2e\navegacao\teclado-9-tarefas.spec.ts:121:7 › A11Y-04 nove tarefas só com teclado › 4. abrir e fechar menu e painéis
- [chromium-390] › tests\e2e\navegacao\teclado-9-tarefas.spec.ts:150:7 › A11Y-04 nove tarefas só com teclado › 6. fazer login
- [chromium-390] › tests\e2e\navegacao\teclado-9-tarefas.spec.ts:172:7 › A11Y-04 nove tarefas só com teclado › 7. publicar e despublicar um texto
- [chromium-390] › tests\e2e\navegacao\teclado-9-tarefas.spec.ts:219:7 › A11Y-04 nove tarefas só com teclado › 8. ver o painel de leitoras
- [chromium-390] › tests\e2e\orcamento\feedback.spec.ts:132:7 › HEU-01 · feedback das ações › perguntar ao mundo
- [chromium-390] › tests\e2e\orcamento\feedback.spec.ts:143:7 › HEU-01 · feedback das ações › criar rascunho
- [chromium-390] › tests\e2e\orcamento\feedback.spec.ts:156:7 › HEU-01 · feedback das ações › publicar
- [chromium-390] › tests\e2e\orcamento\feedback.spec.ts:169:7 › HEU-01 · feedback das ações › dar play
- [chromium-390] › tests\e2e\orcamento\feedback.spec.ts:185:7 › HEU-01 · feedback das ações › enviar áudio
- [chromium-390] › tests\e2e\orcamento\feedback.spec.ts:204:7 › HEU-01 · feedback das ações › enviar imagem
- [chromium-390] › tests\e2e\orcamento\feedback.spec.ts:218:7 › HEU-01 · feedback das ações › gerar template (baixar o post)
- [chromium-390] › tests\e2e\orcamento\feedback.spec.ts:239:7 › HEU-01 · feedback das ações › despublicar
- [chromium-390] › tests\e2e\orcamento\js-tardio.spec.ts:32:5 › menu: o primeiro toque baixa e abre o diálogo
- [chromium-390] › tests\e2e\orcamento\orcamento.spec.ts:146:7 › Leitora › 1 · primeira leitura até o 1º parágrafo do cap. 1
- [chromium-390] › tests\e2e\orcamento\orcamento.spec.ts:159:7 › Leitora › 2 · retomar no parágrafo exato
- [chromium-390] › tests\e2e\orcamento\orcamento.spec.ts:268:7 › Leitora › 10 · ficha de qualquer personagem a partir da home
- [chromium-390] › tests\e2e\orcamento\orcamento.spec.ts:311:7 › Leitora › 13 · perguntar ao mundo
- [chromium-390] › tests\e2e\orcamento\orcamento.spec.ts:429:7 › Admin › 15 · entrar no admin com 1 login
- [chromium-390] › tests\e2e\orcamento\orcamento.spec.ts:453:7 › Admin › 16 e 18 · publicar em 3 e desfazer em 1
- [chromium-390] › tests\e2e\orcamento\orcamento.spec.ts:472:7 › Admin › 17 · agendar
- [chromium-390] › tests\e2e\orcamento\orcamento.spec.ts:485:7 › Admin › 19 · subir e publicar o áudio
- [chromium-390] › tests\e2e\orcamento\orcamento.spec.ts:509:7 › Admin › 20 · gerar post a partir da página do documento
- [chromium-390] › tests\e2e\orcamento\orcamento.spec.ts:529:9 › Admin › 21 · trocar imagem (capa)
- [chromium-390] › tests\e2e\orcamento\orcamento.spec.ts:529:9 › Admin › 21 · trocar imagem (personagem)
- [chromium-390] › tests\e2e\orcamento\orcamento.spec.ts:549:7 › Admin › 22 · abrir o painel de leitoras
- [chromium-390] › tests\e2e\orcamento\orcamento.spec.ts:558:7 › Admin › 23 e 24 · quantas terminaram e onde abandonam a história
- [chromium-390] › tests\e2e\orcamento\orcamento.spec.ts:571:7 › Admin › 25 · aprovar ou ocultar uma conversa
- [chromium-390] › tests\e2e\orcamento\orcamento.spec.ts:583:7 › Admin › 26 · saúde do site visível ao entrar
- [chromium-390] › tests\e2e\orcamento\prevencao.spec.ts:39:7 › HEU-03 · validação no blur › texto novo
- [chromium-390] › tests\e2e\orcamento\prevencao.spec.ts:55:7 › HEU-03 · ações destrutivas › arquivar, desfazer e exclusão com confirmação nominal
- [chromium-390] › tests\e2e\orcamento\primeira-dobra.spec.ts:119:5 › raiz do áudio monta depois da hidratação
- [chromium-390] › tests\e2e\orcamento\streaming-perguntas.spec.ts:12:5 › perguntas: título e campo pintam antes da lista
