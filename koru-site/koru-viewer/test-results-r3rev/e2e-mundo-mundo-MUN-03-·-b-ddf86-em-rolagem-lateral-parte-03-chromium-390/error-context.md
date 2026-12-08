# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\mundo\mundo.spec.ts >> MUN-03 · bíblia no esqueleto de leitura >> tabelas rotuladas e página sem rolagem lateral: parte-03
- Location: tests\e2e\mundo\mundo.spec.ts:86:9

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: 6
Received: 7
```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - link "Pular para o texto" [ref=e2] [cursor=pointer]:
    - /url: "#conteudo"
  - banner [ref=e16]:
    - generic [ref=e17]:
      - button "Menu" [ref=e19]
      - link "Korú · início" [ref=e21] [cursor=pointer]:
        - /url: /
        - text: Korú
        - generic [ref=e22]: · início
      - link "Entrar" [ref=e24] [cursor=pointer]:
        - /url: /entrar
  - main [ref=e26]:
    - article [ref=e28]:
      - generic [ref=e30]:
        - paragraph [ref=e31]:
          - generic [ref=e34]: Bíblia do Mundo
        - heading "Ecossistema · O Ciclo da Memória" [level=1] [ref=e35]
      - generic [ref=e36]:
        - group "Controles da leitura" [ref=e38]:
          - button "Ouvir Ecossistema · O Ciclo da Memória" [ref=e39]:
            - generic [ref=e41]: Ouvir
          - status [ref=e43]
          - button "Tamanho da letra e outras ações" [ref=e44]
          - button "Sumário" [ref=e45]
        - generic [ref=e51]:
          - heading [level=2] [ref=e52]
          - paragraph [ref=e55]:
            - strong [ref=e56]: Asa
            - text: "(Yoruba: o jeito que o mundo tem de ser), ciclos do teto interno do"
            - button "Akwu" [ref=e57]
            - text: ". Funcionam como as estações funcionam na Terra: alteram luz, gravidade ("
            - button "Ngurui" [ref=e58]
            - text: ), tempo (
            - button "Zoeji" [ref=e59]
            - text: ) e o comportamento de todas as espécies simultaneamente. Não são estações climáticas no sentido convencional, são
            - strong [ref=e60]: estados afetivos do mundo
            - text: que a ecologia segue.
          - paragraph [ref=e61]:
            - text: A física dos tipos de luz (
            - button "Oru" [ref=e62]
            - text: ","
            - button "Temu" [ref=e63]
            - text: ", Limiar) está documentada na Parte 01. As práticas culturais associadas a cada Asa estão na Parte 07. Aqui: a mecânica ecológica."
          - 'region "Tabela: Asa, Estado do teto, Luz dominante" [ref=e64]':
            - table [ref=e65]:
              - rowgroup [ref=e66]:
                - row [ref=e67]:
                  - columnheader "Asa" [ref=e68]
                  - columnheader "Estado do teto" [ref=e69]
                  - columnheader "Luz dominante" [ref=e70]
                  - columnheader "Ngurui" [ref=e71]
                  - columnheader "Bomi Veh" [ref=e72]
                  - columnheader "Azuri" [ref=e73]
                  - columnheader "Nkosi-ha" [ref=e74]
              - rowgroup [ref=e75]:
                - row [ref=e76]:
                  - cell [ref=e77]:
                    - strong [ref=e78]: Mwanga
                    - text: "(Swahili: claridade)"
                  - cell "Estado do teto Dourado intenso" [ref=e79]
                  - cell "Luz dominante Oru pleno" [ref=e80]
                  - cell "Ngurui Leve, acelerado" [ref=e81]
                  - cell "Bomi Veh Fosforescência viva, vegetação baixa em expansão" [ref=e82]
                  - cell "Azuri Dispersos" [ref=e83]
                  - cell "Nkosi-ha Migração ativa" [ref=e84]
                - row [ref=e85]:
                  - cell [ref=e86]:
                    - strong [ref=e87]: Rimbi
                    - text: "(Malaio: dentro da floresta)"
                  - cell "Estado do teto Cinza úmido, chuva densa" [ref=e88]
                  - cell "Luz dominante Oru filtrado" [ref=e89]
                  - cell "Ngurui Estável" [ref=e90]
                  - cell "Bomi Veh Absorção máxima, solo saturado" [ref=e91]
                  - cell "Azuri Recolhidos" [ref=e92]
                  - cell "Nkosi-ha Nidificação preparatória" [ref=e93]
                - row [ref=e94]:
                  - cell [ref=e95]:
                    - strong [ref=e96]: Temu
                    - text: "(Egípcio Antigo: crepúsculo)"
                  - cell "Estado do teto Lilás frio profundo" [ref=e97]
                  - cell "Luz dominante Temu pleno" [ref=e98]
                  - cell "Ngurui Lento, profundo" [ref=e99]
                  - cell "Bomi Veh Fosforescência azul-fria, tênue" [ref=e100]
                  - cell [ref=e101]:
                    - text: Azuri
                    - strong [ref=e102]: Concentração máxima nos limiares
                  - cell "Nkosi-ha Silenciados" [ref=e103]
                - row [ref=e104]:
                  - cell [ref=e105]:
                    - strong [ref=e106]: Nkosi
                    - text: "(Zulu: soberano, vento que governa)"
                  - cell "Estado do teto Dinâmico, variável" [ref=e107]
                  - cell "Luz dominante Mista, instável" [ref=e108]
                  - cell "Ngurui Irregular" [ref=e109]
                  - cell "Bomi Veh Dispersão de sementes de Ariku" [ref=e110]
                  - cell "Azuri Transição" [ref=e111]
                  - cell "Nkosi-ha Nidificação ativa" [ref=e112]
          - paragraph [ref=e113]:
            - strong [ref=e114]: "Ordem e duração:"
            - text: o ciclo completo é
            - button "Mwanga" [ref=e115]
            - text: →
            - button "Rimbi" [ref=e116]
            - text: → Temu →
            - button "Nkosi" [ref=e117]
            - text: → Mwanga. Não há duração fixa; cada Asa dura o que o Akwu precisa. A passagem é sentida antes de ser vista,
            - button "Onkweris" [ref=e118]
            - text: velhos e
            - button "Orike" [ref=e119]
            - text: percebem primeiro.
          - paragraph [ref=e120]:
            - strong [ref=e121]: "O Asa Temu em detalhe (ecológico):"
            - text: Período de maior atividade dos
            - button "Azuris" [ref=e122]
            - text: ", pois há mais memória acumulada dos ciclos anteriores precisando de tradução. O"
            - button "Bomi Veh" [ref=e123]
            - text: desacelera o processamento; o que não foi digerido durante Mwanga/Rimbi fica exposto. Por isso é o Asa mais perigoso para criaturas de sensibilidade alta (
            - button "Temiku" [ref=e124]
            - text: ","
            - button "Ima-Kwe" [ref=e125]
            - text: sênior), a densidade de memória não-traduzida no ar é alta.
          - paragraph [ref=e126]:
            - strong [ref=e127]: "Interações críticas entre Asa e ecossistema:"
          - list [ref=e128]:
            - listitem [ref=e129]:
              - text: Sementes de
              - button "Ariku" [ref=e130]
              - text: só germinam se dispersadas no fim do Asa Nkosi e pousadas em Bomi Veh já maduro pelo Asa Rimbi anterior.
            - listitem [ref=e131]:
              - button "Ubomi-chis" [ref=e132]
              - text: reduzem atividade no Asa Temu; extração
              - button "Mwanga-ji" [ref=e133]
              - text: nesse período mata colônias que não recuperam.
            - listitem [ref=e134]: Onkweris jovens nascidos no Asa Mwanga são mais leves (menos densidade inicial); os nascidos no Asa Temu, mais pesados e silenciosos.
          - heading [level=2] [ref=e135]
          - region "Diagrama" [ref=e138]:
            - code [ref=e140]: MORTE / DISSOLUÇÃO DE CRIATURA ↓ Memória deposita no solo ↓ BOMI VEH VIVO (lilás, processando, fosforescência ativa) ↓ Ubomi-chis nas raízes das Arikus processam o Bomi Veh ↓ Informação sobe pelas Arikus → ARQUIVO PERMANENTE ↓ Arikus redistribuem luz do teto do Akwu pelo dossel ↙ ↘ Onkweris absorvem frequência Azuris traduzem memória (ganham densidade) (entre vivos e Ariku) ↓ Criaturas vivas acumulam → eventualmente morrem ↓ CICLO RECOMEÇA
          - paragraph [ref=e141]:
            - strong [ref=e142]: "O que interrompe o ciclo:"
          - list [ref=e143]:
            - listitem [ref=e144]:
              - text: Extração Mwanga-ji → Ubomi-chi mortos → Ariku sem rede → Bomi Veh congestionado →
              - strong [ref=e145]: Bomi Veh preto (3º estado)
            - listitem [ref=e146]:
              - text: Memória depositada em volume além da capacidade local de despacho → registro feito, transmissão impossível →
              - strong [ref=e147]: Bomi Veh saturado sem rota (4º estado)
            - listitem [ref=e148]:
              - text: Acesso direto aos ancestrais sem Azuri em escala de território → saturação histórica cristalizada →
              - strong [ref=e149]:
                - text: Cinza permanente das
                - button "Jobi-Koro" [ref=e150]
                - text: (5º estado, instância máxima do 4º)
            - listitem [ref=e151]: Azuri em exílio → memória acumulada sem tradutor na região → limiar gera novo Azuri compensatório
          - heading [level=2] [ref=e152]
          - 'region "Tabela: Estado, Aparência, O que é" [ref=e155]':
            - table [ref=e156]:
              - rowgroup [ref=e157]:
                - row [ref=e158]:
                  - columnheader "Estado" [ref=e159]
                  - columnheader "Aparência" [ref=e160]
                  - columnheader "O que é" [ref=e161]
              - rowgroup [ref=e162]:
                - row [ref=e163]:
                  - cell [ref=e164]:
                    - strong [ref=e165]: 1. Vivo
                    - text: (processando)
                  - cell "Aparência Lilás-rosado, fosforescência suave, vegetação baixa" [ref=e166]
                  - cell "O que é Solo ativo digerindo memória recebida" [ref=e167]
                - row [ref=e168]:
                  - cell [ref=e169]:
                    - strong [ref=e170]: 2. Solidificado
                    - text: (armazenado)
                  - cell "Aparência Denso, escuro, pesado" [ref=e171]
                  - cell [ref=e172]:
                    - text: O que é Memória em excesso num único ponto, coagulada. Os Onkweris
                    - emphasis [ref=e173]: são
                    - text: este estado.
                - row [ref=e174]:
                  - cell [ref=e175]:
                    - strong [ref=e176]: 3. Preto
                    - text: (ciclo nunca iniciado)
                  - cell "Aparência Ausência de cor, sem fosforescência" [ref=e177]
                  - cell "O que é Ubomi-chi mortos antes de começar a processar. Memórias presas sem rota de entrada. Irreversível sem intervenção." [ref=e178]
                - row [ref=e179]:
                  - cell [ref=e180]:
                    - strong [ref=e181]: 4. Saturado sem rota
                    - text: (ciclo travado no meio)
                  - cell "Aparência Cinza denso, compacto, oscilação de fosforescência sem padrão" [ref=e182]
                  - cell [ref=e183]:
                    - text: O que é Solo que recebeu memória demais sem capacidade de processar e distribuir. Registro feito, transmissão impossível. Categoria geral.
                    - emphasis [ref=e184]: Reversível se o sistema receber densidade afetiva real suficiente (ver Evento de restauração por Temiku, Era V).
                - row [ref=e185]:
                  - cell [ref=e186]:
                    - strong [ref=e187]: 5. Cinza permanente
                    - text: (instância extrema de Saturado)
                  - cell "Aparência Cinza frio uniforme, sem lilás, sem fosforescência" [ref=e188]
                  - 'cell "O que é Jobi-Koro. Caso mais antigo e extremo do 4º estado: saturação por violação do ciclo (acesso direto aos ancestrais na Era IV) cristalizada em escala de território. Categoria especial dentro de Saturado sem rota." [ref=e189]'
                - row [ref=e190]:
                  - cell [ref=e191]:
                    - strong [ref=e192]: 6. Azul-frio
                    - text: (frequência sem categoria)
                  - cell "Aparência Azul-esbranquiçado frio, fosforescência estranha" [ref=e193]
                  - 'cell "O que é Único caso documentado: dissolução de Amara. Memória Onkweri + luz Azuri = registro sem categoria no sistema." [ref=e194]'
          - paragraph [ref=e195]:
            - strong [ref=e196]: "Diferença crítica entre Preto (3º) e Saturado sem rota (4º):"
          - list [ref=e197]:
            - listitem [ref=e198]:
              - strong [ref=e199]: "Preto (3º):"
              - text: o ciclo nunca começou. Ubomi-chis morreram antes de iniciar o processamento. Solo sem capacidade de receber.
            - listitem [ref=e200]:
              - strong [ref=e201]: "Saturado sem rota (4º):"
              - text: o ciclo começou e travou no meio. Ubomi-chis registraram a memória, mas não conseguem transmitir adiante. Solo que recebeu, mas não despachou.
          - paragraph [ref=e202]:
            - strong [ref=e203]: "Diferença entre Saturado sem rota (4º) e Cinza permanente das Jobi-Koro (5º):"
          - list [ref=e204]:
            - listitem [ref=e205]:
              - text: O Cinza permanente das Jobi-Koro é a
              - strong [ref=e206]: instância máxima e histórica
              - text: do 4º estado, agora reconceituado como caso dentro da categoria Saturado sem rota. As Jobi-Koro são o exemplo de saturação por violação do acordo (Era IV) em escala de território. O 4º estado é a categoria geral; pode aparecer em pontos localizados do
              - button "Rimba Ngozi" [ref=e207]
              - text: ", floresta viva, sem escala de ruína."
          - paragraph [ref=e208]:
            - strong [ref=e209]: "Efeito no corpo de quem pisa sobre Saturado sem rota (4º):"
          - list [ref=e210]:
            - listitem [ref=e211]:
              - text: Pressão que
              - strong [ref=e212]: sobe
              - text: do solo em vez de descer (oposto da absorção habitual do Bomi Veh vivo).
            - listitem [ref=e213]: Sensação de "cheio demais" em vez de "vazio" (oposto do Preto).
            - listitem [ref=e214]: "Ubomi-chis percebem como frequência incoerente: tentam sincronizar e não conseguem."
          - paragraph [ref=e215]:
            - strong [ref=e216]: "Reversibilidade (Saturado sem rota, 4º):"
          - list [ref=e217]:
            - listitem [ref=e218]:
              - text: "Reversível. O sistema pode voltar a processar se receber densidade afetiva real suficiente (memória emocional ofertada deliberadamente, não extraída). Evento de referência: restauração do Bomi Veh por Temiku no encerramento da Era V."
              - emphasis [ref=e219]:
                - text: Ver
                - link "Parte 08, Era V, evento 3" [ref=e220] [cursor=pointer]:
                  - /url: /biblia/parte-08
                - text: e
                - link "Parte 05, Temiku" [ref=e221] [cursor=pointer]:
                  - /url: /biblia/parte-05
                - text: .
            - listitem [ref=e222]: O Cinza permanente das Jobi-Koro (5º) é considerado irreversível na escala territorial em que se manifesta; não há registro de restauração de Jobi-Koro inteira.
          - heading [level=2] [ref=e223]
          - 'region "Tabela: Extração Sustentável, Extração Mwanga-ji" [ref=e226]':
            - table [ref=e227]:
              - rowgroup [ref=e228]:
                - row [ref=e229]:
                  - columnheader "Aspecto" [ref=e230]
                  - columnheader "Extração Sustentável" [ref=e232]
                  - columnheader "Extração Mwanga-ji" [ref=e233]
              - rowgroup [ref=e234]:
                - row [ref=e235]:
                  - cell [ref=e236]:
                    - strong [ref=e237]: O que extrai
                  - cell "Extração Sustentável Frequências de superfície dos Ubomi-chis" [ref=e238]
                  - cell "Extração Mwanga-ji Memória-núcleo (registro central da colônia)" [ref=e239]
                - row [ref=e240]:
                  - cell [ref=e241]:
                    - strong [ref=e242]: Analogia
                  - cell "Extração Sustentável Colher o calor de um corpo sem tirar o sangue" [ref=e243]
                  - cell "Extração Mwanga-ji Arrancar o sistema nervoso central" [ref=e244]
                - row [ref=e245]:
                  - cell [ref=e246]:
                    - strong [ref=e247]: Resultado imediato
                  - cell "Extração Sustentável Ubomi-chi continuam funcionando" [ref=e248]
                  - cell "Extração Mwanga-ji Colônia perde capacidade de reconhecer a si mesma" [ref=e249]
                - row [ref=e250]:
                  - cell [ref=e251]:
                    - strong [ref=e252]: Reversível?
                  - cell "Extração Sustentável Sim, com tempo de recuperação" [ref=e253]
                  - cell "Extração Mwanga-ji Não, reimplante de colônia vizinha + Bomi Veh ativo necessários" [ref=e254]
                - row [ref=e255]:
                  - cell [ref=e256]:
                    - strong [ref=e257]: Sinal de alerta
                  - cell "Extração Sustentável Frequência da colônia variável (normal) → uniforme (estressada)" [ref=e258]
                  - cell "Extração Mwanga-ji Frequência uniforme → silêncio" [ref=e259]
          - paragraph [ref=e260]:
            - strong [ref=e261]:
              - button "Nguvu-Chi" [ref=e262]
            - text: "(Swahili Nguvu = força, energia + Igbo Chi = espírito): nome dado à rede de extração sustentável, uma instalação de Ima-Kwe calibrada para colher frequência de superfície dos Ubomi-chis sem atingir a memória-núcleo. Cada Nguvu-Chi abastece um conjunto de"
            - button "Jobi-Ariku" [ref=e263]
            - text: "com energia-frequência usada em práticas de preparo, aquecimento e pulso das paredes vivas. A extração Mwanga-ji é a versão corrompida do mesmo princípio: força além do que o sistema escuta."
          - paragraph [ref=e264]:
            - strong [ref=e265]: "Protocolo do Ima-Kwe:"
            - text: todo sistema de Nguvu-Chi tem um "limite de escuta", um Ima-Kwe responsável por monitorar se os Ubomi-chis estão respondendo (frequência variável) ou sendo drenados (frequência uniforme antes do silêncio).
          - heading [level=2] [ref=e266]
          - paragraph [ref=e269]:
            - strong [ref=e270]: "Onkweri:"
          - list [ref=e271]:
            - listitem [ref=e272]: Surgem quando área de Bomi Veh acumula memória suficiente para "intenção de forma"
            - listitem [ref=e273]: "Processo: 3 a 7 ciclos. Sequência: coagulação → densidade → estrutura → consciência"
            - listitem [ref=e274]: Origem de lugar, não pais biológicos. Onkweris sabem de onde vieram geograficamente, saber constitutivo, não sentimental
            - listitem [ref=e275]: Onkweri jovem tem pouca memória. Peso literal cresce com camadas acumuladas
          - paragraph [ref=e276]:
            - strong [ref=e277]: "Caso especial, origem híbrida:"
          - paragraph [ref=e278]: "Onkweris surgem do solo por acumulação de memória; Azuris surgem do limiar por necessidade de tradução. Os dois processos podem, em teoria, ocorrer simultaneamente no mesmo ponto, combinação sem precedente até um caso documentado. O resultado: em vez de arquivar a memória do Onkweri nas Arikus próximas, o Bomi Veh coagula com a frequência Azuri já embutida, produzindo um ser híbrido, e o excesso que não coagulou permanece como Bomi Veh azul-frio (esperando, sem categoria no sistema)."
          - paragraph [ref=e279]: "O que isso revela ecologicamente: o sistema de Korú tem brechas. Pode produzir algo que não previu. O ciclo não se destrói, apenas se complica."
          - paragraph [ref=e280]:
            - text: →
            - emphasis [ref=e281]:
              - text: Narrativa completa deste evento (
              - button "Amara" [ref=e282]
              - text: ","
              - button "Oruku" [ref=e283]
              - text: ", Temiku):"
            - link "Parte 05, Personagens" [ref=e284] [cursor=pointer]:
              - /url: /biblia/parte-05
          - paragraph [ref=e285]:
            - strong [ref=e286]: "Azuri:"
          - list [ref=e287]:
            - listitem [ref=e288]: Não se reproduzem
            - listitem [ref=e289]: Surgem do limiar quando há memórias acumuladas sem tradutor numa região
            - listitem [ref=e290]: "Asa Temu: maior concentração → mais mortos recentes precisando de tradução"
            - listitem [ref=e291]: "\"Morte\": quando não há mais memórias para traduzir, o Azuri passa para outra região ou cessa, sem corpo, sem marca"
          - paragraph [ref=e292]:
            - strong [ref=e293]: "Ariku:"
          - list [ref=e294]:
            - listitem [ref=e295]:
              - text: Crescem de sementes dispersadas pelos
              - button "Nkosi-has" [ref=e296]
              - text: durante o Asa Nkosi
            - listitem [ref=e297]: Germinam apenas em Bomi Veh rico (alta concentração de memória)
            - listitem [ref=e298]: "Crescimento extremamente lento. Ariku jovem: 50+ ciclos. Orike: incalculável"
            - listitem [ref=e299]: "Não morrem de velhice. Causas: fogo, Mwanga-ji extremo, ausência total de Ubomi-chi nas raízes"
          - paragraph [ref=e300]:
            - strong [ref=e301]: "Ubomi-chi:"
          - list [ref=e302]:
            - listitem [ref=e303]: Propagação fúngica guiada por frequência das Arikus (crescem em direção a raízes de frequência mais rica)
            - listitem [ref=e304]: "Morrem quando: Ariku morta, extração além do limite, solo sem Bomi Veh ativo"
            - listitem [ref=e305]: Colônia morta não se regenera sozinha
          - paragraph [ref=e306]:
            - strong [ref=e307]: "Nkosi-ha:"
          - list [ref=e308]:
            - listitem [ref=e309]: Reprodução biológica convencional, nidificam durante o Asa Nkosi
            - listitem [ref=e310]: "Escolha de local de incubação: instintiva, baseada em onde há transições iminentes"
            - listitem [ref=e311]: "Após morte: corpo vira nutriente limiar para Ubomi-chi próximos (alta concentração de frequência limiar)"
          - heading [level=2] [ref=e312]
          - 'region "Tabela: Espécie, Sustento, Observação" [ref=e315]':
            - table [ref=e316]:
              - rowgroup [ref=e317]:
                - row [ref=e318]:
                  - columnheader "Espécie" [ref=e319]
                  - columnheader "Sustento" [ref=e320]
                  - columnheader "Observação" [ref=e321]
              - rowgroup [ref=e322]:
                - row [ref=e323]:
                  - cell "Onkweri" [ref=e324]
                  - cell "Sustento Frequências do Bomi Veh e das Arikus (absorção passiva)" [ref=e325]
                  - cell "Observação O Kanda amplifica a absorção, comer é prática energética" [ref=e326]
                - row [ref=e327]:
                  - cell "Azuri" [ref=e328]
                  - cell "Sustento Sem necessidade energética" [ref=e329]
                  - cell "Observação Existem pela função, não pelo sustento. Sem memórias para traduzir → cessam de ter razão de existir" [ref=e330]
                - row [ref=e331]:
                  - cell "Ariku" [ref=e332]
                  - cell "Sustento Absorvem Oru e Temu do teto do Akwu" [ref=e333]
                  - cell "Observação Únicas que prosperam em ambos os estados. Não distinguem Oru e Temu como opostos, são variações do mesmo processo" [ref=e334]
                - row [ref=e335]:
                  - cell "Ubomi-chi" [ref=e336]
                  - cell "Sustento Bomi Veh em decomposição + memórias emocionais que \"vazam\" das criaturas próximas" [ref=e337]
                  - cell "Observação Crianças em Ima-ri alimentam as colônias ao redor com emoção intensa" [ref=e338]
                - row [ref=e339]:
                  - cell "Nkosi-ha" [ref=e340]
                  - cell "Sustento Frutas do Rimba Ngozi + frequência limiar absorvida ao acompanhar transições" [ref=e341]
                  - cell "Observação A presença em momentos de morte/nascimento é nutritiva para elas" [ref=e342]
          - heading [level=2] [ref=e343]
          - 'region "Tabela: Espécie, O que acontece ao morrer" [ref=e346]':
            - table [ref=e347]:
              - rowgroup [ref=e348]:
                - row [ref=e349]:
                  - columnheader "Espécie" [ref=e350]
                  - columnheader "O que acontece ao morrer" [ref=e351]
              - rowgroup [ref=e352]:
                - row [ref=e353]:
                  - cell "Onkweri" [ref=e354]
                  - cell "O que acontece ao morrer Dissolução gradual. Memórias voltam ao Bomi Veh. Local de morte fica rico por ciclos, prática de \"plantio deliberado de memória\"." [ref=e355]
                - row [ref=e356]:
                  - cell "Azuri" [ref=e357]
                  - cell "O que acontece ao morrer Cessam. Sem corpo, sem memória, eram passagem. Podem \"retornar\" como novo Azuri se houver necessidade regional, mas não é a mesma entidade." [ref=e358]
                - row [ref=e359]:
                  - cell "Ariku" [ref=e360]
                  - cell "O que acontece ao morrer Morte lenta. Tronco permanece por séculos com frequência residual, sem consciência ativa. Usado como arquivo passivo." [ref=e361]
                - row [ref=e362]:
                  - cell "Ubomi-chi" [ref=e363]
                  - cell "O que acontece ao morrer Colônia morre em silêncio. Bomi Veh ao redor fica preto. Irreversível sem intervenção. A propagação é expansiva, colônia vizinha em risco." [ref=e364]
                - row [ref=e365]:
                  - cell "Nkosi-ha" [ref=e366]
                  - cell "O que acontece ao morrer Corpo vira nutriente limiar. Presença que marcaram ecoa no local por dias, criaturas que passam ainda sentem o peso de transição." [ref=e367]
          - heading [level=2] [ref=e368]
          - region "Diagrama" [ref=e371]:
            - code [ref=e373]: AKWU (teto luminoso, fonte primária de luz) ↓ luz bruta ARIKU (filtros, redistribuidoras, arquivo) ↕ frequência de arquivo UBOMI-CHI (rede nervosa da floresta) ↕ memória processada BOMI VEH (solo-memória, estado vivo) ↑ absorção de morte/dissolução ONKWERI (corporificação, Bomi Veh solidificado) ↕ tradução (via Azuri) AZURI (passagem, tradutores do ciclo) ↕ marcação de transições NKOSI-HA (criaturas de limiar)
          - paragraph [ref=e374]: Nenhuma espécie existe fora desta cadeia. Efeitos de ruptura são silenciosos, graduais, percebidos primeiro por criaturas de maior sensibilidade de frequência (Temiku, Ima-Kwe sênior, Orike).
        - region [ref=e375]:
          - generic [ref=e381]:
            - paragraph [ref=e382]: Fim desta parte.
            - 'link "Próximo: Criaturas · Os Seres de Korú" [ref=e383] [cursor=pointer]':
              - /url: /biblia/parte-04
            - link "Ver todas as partes da Bíblia" [ref=e385] [cursor=pointer]:
              - /url: /mundo#biblia
  - contentinfo [ref=e386]:
    - generic [ref=e387]:
      - paragraph [ref=e388]: Korú
      - paragraph [ref=e389]: Um mundo cuja física é baseada em memória.
  - button "Open Next.js Dev Tools" [ref=e395] [cursor=pointer]:
    - generic [ref=e398]:
      - text: Rendering
      - generic [ref=e399]:
        - generic [ref=e400]: .
        - generic [ref=e401]: .
        - generic [ref=e402]: .
  - alert [ref=e403]
  - generic:
    - region "Avisos alt+T"
```

# Test source

```ts
  1   | import { expect, test, type Page } from "@playwright/test"
  2   | 
  3   | import { countTaps } from "../_helpers/count-taps"
  4   | import { excessoHorizontal } from "../_helpers/measure"
  5   | import { esperarSemViolacoes } from "../_helpers/axe"
  6   | import { ehMobile } from "../_helpers/viewports"
  7   | 
  8   | /*
  9   |  * P3 · Mundo: MUN-01 a MUN-05 e LEI-08 (tarefas 8, 10, 11, 13 e 14 da §4).
  10  |  * Roda contra `next dev` com KORU_OFFLINE=1 (amostras da galeria e exemplos
  11  |  * de perguntas) ou contra E2E_BASE_URL.
  12  |  */
  13  | 
  14  | const PERSONAGENS = ["temiku", "amara", "oruku", "beku", "obaru", "kemdi", "temi", "orike", "kairo"]
  15  | const PARTES = [
  16  |   "manifesto",
  17  |   "parte-00",
  18  |   "parte-01",
  19  |   "parte-02",
  20  |   "parte-03",
  21  |   "parte-04",
  22  |   "parte-05",
  23  |   "parte-06",
  24  |   "parte-07",
  25  |   "parte-08",
  26  |   "glossario-de-koru",
  27  |   "glossario-de-lugares",
  28  | ]
  29  | 
  30  | /** Verificações de diálogo de A11Y-05 com o foco no gatilho. */
  31  | async function conferirDialogo(page: Page, gatilho: ReturnType<Page["locator"]>) {
  32  |   await expect(gatilho).toHaveAttribute("aria-expanded", "true")
  33  |   await expect(gatilho).toHaveAttribute("aria-controls", /.+/)
  34  |   const dialogo = page.getByRole("dialog")
  35  |   await expect(dialogo).toBeVisible()
  36  |   await expect(dialogo).toHaveAttribute("aria-modal", "true")
  37  |   await expect(dialogo).toHaveAttribute("aria-labelledby", /.+/)
  38  |   expect(await dialogo.evaluate((d) => d.contains(document.activeElement))).toBe(true)
  39  |   for (let i = 0; i < 20; i++) await page.keyboard.press("Tab")
  40  |   expect(await dialogo.evaluate((d) => d.contains(document.activeElement))).toBe(true)
  41  |   await page.keyboard.press("Escape")
  42  |   await expect(dialogo).toBeHidden()
  43  |   await expect(gatilho).toBeFocused()
  44  | }
  45  | 
  46  | test.describe("MUN-03 · /mundo", () => {
  47  |   test("índice único, ≤ 36 focáveis no corpo, sem rolagem lateral", async ({ page }) => {
  48  |     await page.goto("/mundo")
  49  |     await expect(page.getByRole("heading", { level: 1, name: "Bíblia do Mundo" })).toBeVisible()
  50  |     // R8 (M8-HIE-01): Partes da Bíblia → Personagens → Livro → As 13 regras, cada bloco com h2 visível.
  51  |     const h2 = await page.locator("main h2").allTextContents()
  52  |     expect(h2.map((t) => t.trim())).toEqual(["Partes da Bíblia", "Personagens", "Livro", "As 13 regras"])
  53  |     // Galeria removida por decisão da autora (MUN-04 N/A).
  54  |     await expect(page.getByRole("heading", { name: /Galeria/ })).toHaveCount(0)
  55  |     // M8-PAR-03: busca, 1 parada por trilho (tabindex itinerante) e 1 por regra.
  56  |     const focaveisNoCorpo = await page
  57  |       .locator("main")
  58  |       .locator("a[href], button:not([disabled]), input, summary, [tabindex]")
  59  |       .evaluateAll((els) =>
  60  |         els.filter((e) => (e as HTMLElement).tabIndex >= 0 && e.getBoundingClientRect().width > 0).length,
  61  |       )
  62  |     expect(focaveisNoCorpo).toBeLessThanOrEqual(36)
  63  |     // As partes da bíblia seguem em ordem no trilho (cards, sem controle extra).
  64  |     const partes = await page
  65  |       .locator('#biblia li a[href^="/biblia/"]')
  66  |       .evaluateAll((as) => as.map((a) => a.getAttribute("href")))
  67  |     expect(partes).toEqual(PARTES.map((p) => `/biblia/${p}`))
  68  |     expect(await excessoHorizontal(page)).toBe(0)
  69  |     await esperarSemViolacoes(page, { excluir: ["[data-slot=ilustracao]"] })
  70  |   })
  71  | 
  72  |   test("tarefa 10: ficha a partir de /mundo em 1 toque", async ({ page }) => {
  73  |     for (const slug of ["amara", "orike", "kairo"]) {
  74  |       await page.goto("/mundo")
  75  |       const { toques } = await countTaps(page, async (t) => {
  76  |         await t.tocar(page.locator(`a[href="/personagens/${slug}"]`).first())
  77  |       })
  78  |       await expect(page).toHaveURL(new RegExp(`/personagens/${slug}$`))
  79  |       expect(toques).toBe(1)
  80  |     }
  81  |   })
  82  | })
  83  | 
  84  | test.describe("MUN-03 · bíblia no esqueleto de leitura", () => {
  85  |   for (const parte of PARTES) {
  86  |     test(`tabelas rotuladas e página sem rolagem lateral: ${parte}`, async ({ page }) => {
  87  |       await page.goto(`/biblia/${parte}`)
  88  |       expect(await excessoHorizontal(page)).toBe(0)
  89  |       const tabelas = await page.locator("article table").evaluateAll((ts) =>
  90  |         ts.map((t) => {
  91  |           const r = t.parentElement
  92  |           return Boolean(r?.matches('[role="region"][aria-label][tabindex="0"]'))
  93  |         })
  94  |       )
  95  |       expect(tabelas.every(Boolean)).toBe(true)
  96  |       // landmark-unique: cada região de tabela com rótulo próprio.
  97  |       const rotulos = await page.locator('article [role="region"]').evaluateAll((rs) => rs.map((r) => r.getAttribute("aria-label")))
> 98  |       expect(rotulos.length).toBe(new Set(rotulos).size)
      |                              ^ Error: expect(received).toBe(expected) // Object.is equality
  99  |       expect(await page.locator("article th:not([scope])").count()).toBe(0)
  100 |       // LEI-08: no máximo uma marcação por termo
  101 |       const marcas = await page.locator("[data-glossario-termo]").evaluateAll((ms) =>
  102 |         ms.map((m) => (m as HTMLElement).dataset.glossarioTermo)
  103 |       )
  104 |       expect(marcas.length).toBe(new Set(marcas).size)
  105 |       // LEI-03: Próximo de N para N+1, a última para Mundo
  106 |       const proximo = page.locator('section[aria-label="Fim do texto"] a').first()
  107 |       const i = PARTES.indexOf(parte)
  108 |       await expect(proximo).toHaveAttribute("href", i === PARTES.length - 1 ? "/mundo" : `/biblia/${PARTES[i + 1]}`)
  109 |     })
  110 |   }
  111 | })
  112 | 
  113 | test.describe("MUN-02 · fichas", () => {
  114 |   test("primeira dobra enxuta, details fechados, vocabulário quadrúpede", async ({ page }) => {
  115 |     for (const slug of PERSONAGENS) {
  116 |       await page.goto(`/personagens/${slug}`)
  117 |       const ficha = page.locator("[data-slot=ficha]")
  118 |       await expect(ficha.getByRole("heading", { level: 1 })).toBeVisible()
  119 |       expect(await ficha.locator("details[open]").count()).toBe(0)
  120 |       const texto = (await ficha.textContent()) ?? ""
  121 |       expect(texto).not.toMatch(/(^|[^\p{L}])(m[ãa]os?|palmas?|antebra[çc]os?)(?![\p{L}])/iu)
  122 |       expect(texto).not.toMatch(/Especie|Conexoes/)
  123 |       if (slug === "oruku") expect(await ficha.locator("img").count()).toBe(0)
  124 |       if (ehMobile(page)) {
  125 |         const topoDetalhes = await ficha.locator("details").first().evaluate((d) => d.getBoundingClientRect().top)
  126 |         expect(topoDetalhes).toBeGreaterThanOrEqual(await page.evaluate(() => innerHeight))
  127 |       }
  128 |     }
  129 |   })
  130 | 
  131 |   test("tarefa 11: conto a partir da ficha em 1 toque", async ({ page }) => {
  132 |     await page.goto("/personagens/amara")
  133 |     const { toques } = await countTaps(page, async (t) => {
  134 |       await t.tocar(page.getByRole("link", { name: "Ler o conto de Amara" }))
  135 |     })
  136 |     await expect(page).toHaveURL(/\/contos\/amara$/, { timeout: 60_000 })
  137 |     expect(toques).toBe(1)
  138 |   })
  139 | })
  140 | 
  141 | test.describe("LEI-08 · glossário", () => {
  142 |   test("tarefa 8: 5 termos abrem sem navegar, sheet ≤ 40%, Esc devolve o foco", async ({ page }) => {
  143 |     await page.goto("/biblia/parte-05")
  144 |     // Os termos são trocados na hidratação: espera a página assentar.
  145 |     await page.waitForLoadState("networkidle")
  146 |     const url = page.url()
  147 |     const termos = page.locator("[data-glossario-termo]")
  148 |     expect(await termos.count()).toBeGreaterThanOrEqual(5)
  149 |     for (let i = 0; i < 5; i++) {
  150 |       const termo = termos.nth(i)
  151 |       await termo.scrollIntoViewIfNeeded()
  152 |       await termo.focus()
  153 |       await page.keyboard.press("Enter")
  154 |       const dialogo = page.getByRole("dialog")
  155 |       await expect(dialogo).toBeVisible()
  156 |       await expect(dialogo.getByRole("link", { name: "Ver no Mundo" })).toBeVisible()
  157 |       if (ehMobile(page)) {
  158 |         const altura = await dialogo.evaluate((d) => d.getBoundingClientRect().height / innerHeight)
  159 |         expect(altura).toBeLessThanOrEqual(0.4)
  160 |       }
  161 |       expect(page.url()).toBe(url)
  162 |       await conferirDialogo(page, termo)
  163 |     }
  164 |   })
  165 | })
  166 | 
  167 | test.describe("MUN-04 · galeria (N/A: removida por decisão da autora)", () => {
  168 |   test("/galeria responde 404 e nenhuma navegação aponta para ela", async ({ page, request }) => {
  169 |     expect((await request.get("/galeria", { maxRedirects: 0 })).status()).toBe(404)
  170 |     for (const rota of ["/", "/mundo"]) {
  171 |       await page.goto(rota)
  172 |       await expect(page.locator('a[href="/galeria"], a[href^="/galeria/"]')).toHaveCount(0)
  173 |     }
  174 |   })
  175 | })
  176 | 
  177 | test.describe("MUN-05 · perguntas ao mundo", () => {
  178 |   test("/conversar responde 308", async ({ request }) => {
  179 |     const r = await request.get("/conversar", { maxRedirects: 0 })
  180 |     expect(r.status()).toBe(308)
  181 |     expect(r.headers()["location"]).toMatch(/\/perguntas-ao-mundo$/)
  182 |   })
  183 | 
  184 |   test("campo no topo, acordeão sem contadores e sem chat flutuante", async ({ page }) => {
  185 |     await page.goto("/perguntas-ao-mundo")
  186 |     const campo = page.getByLabel("Pergunte ao mundo")
  187 |     await expect(campo).toBeVisible()
  188 |     await expect(page.getByRole("button", { name: "Enviar" })).toBeVisible()
  189 |     const lista = page.locator("[data-slot=accordion]")
  190 |     test.skip((await lista.count()) === 0, "nenhuma pergunta aprovada neste servidor (sem banco)")
  191 |     const texto = (await lista.textContent()) ?? ""
  192 |     expect(texto).not.toMatch(/\d+\s*(mensage|pergunta|resposta)/i)
  193 |     expect(await page.locator("[data-slot=koru-chat], [aria-label*='chat' i]").count()).toBe(0)
  194 |     const gatilho = page.locator("[data-slot=accordion-trigger]").first()
  195 |     await gatilho.focus()
  196 |     await page.keyboard.press("Enter")
  197 |     await expect(gatilho).toHaveAttribute("aria-expanded", "true")
  198 |     await esperarSemViolacoes(page)
```