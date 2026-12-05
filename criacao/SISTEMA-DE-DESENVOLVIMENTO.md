# Sistema de desenvolvimento de Korú

Como uma ideia vira cânone, onde cada coisa mora e o que chega ao site. Este documento complementa o `GUIA-MESTRE.md` e não substitui o método dele. Versão inicial de 05/12/2026, sujeita a aprovação da autora.

## Três camadas

| Camada | Onde fica | Quem vê | O que contém |
|---|---|---|---|
| Acervo | `criacao/01-pesquisa-e-referencias/acervo/` | Só a autora (painel) | Insumos das grandes produções: processos, métodos, concepts, artbooks, palestras e arquivos, por grupo |
| Ateliê | `criacao/00` a `criacao/20` | Só a autora (painel `koru-estudio`) | Pesquisa, explorações, fichas em qualquer status, divergências e diário |
| Cânone público | Fichas com `status: canone-aprovado` e `publicar: true` | Público (site) | Somente decisões finalizadas |

A v0 (`v0/`) é somente leitura e serve de base e fonte.

## Ciclo de uma ideia

```
pergunta → pesquisa (acervo) → exploração → em desenvolvimento → revisão de coerência → aprovação da autora → cânone aprovado → publicado
                                                                                             ↘ arquivada (preservada, nunca apagada)
```

| Status | Significado | Quem muda |
|---|---|---|
| `fonte-existente` | Está na v0 e ainda não foi revisto | Inventário |
| `exploracao` | Hipótese aberta: podem coexistir versões contraditórias | Autora ou agente |
| `em-desenvolvimento` | Uma versão escolhida para aprofundar | Autora |
| `canone-aprovado` | Decisão finalizada | Só a autora |
| `arquivada` | Descartada, preservada com justificativa | Só a autora |

## A ficha

A unidade do sistema é a ficha. Cada conceito, ser, lugar, regra, termo ou evento é um arquivo em `criacao/NN-pasta/fichas/ID-slug.md`:

```markdown
---
id: COS-004
titulo: Luz Oru
pasta: 03-cosmologia-e-fisica
status: exploracao
publicar: false
depende-de: [COS-001]
afeta: [ECO-002, VIS-003, HIST-010]
fontes: [v0/conteudo/biblia/parte-02.md, acervo/oficio-sensorial]
atualizado: 2026-12-05
---

## Definição
## Consequências (física, ecologia, sociedade, visual, narrativa)
## Versões e hipóteses
## Referências do acervo
## Histórico
```

### Prefixos por pasta

| Pasta | Prefixo | Pasta | Prefixo |
|---|---|---|---|
| 00 diário | DIA | 11 história e mitologia | HIS |
| 01 pesquisa | REF | 12 tecnologia e sociedade | SOC |
| 02 manifesto | MAN | 13 bíblia visual | VIS |
| 03 cosmologia e física | COS | 14 arquitetura e ambientes | ARQ |
| 04 geografia | GEO | 15 personagens | PER |
| 05 clima | CLI | 16 artefatos e figurinos | ART |
| 06 ecossistemas | ECO | 17 histórias e roteiros | HIST |
| 07 herbário e bestiário | BIO | 18 storyboards e sequências | SEQ |
| 08 povos e criaturas | POV | 19 livros, HQs e obras | OBR |
| 09 antropologia e cultura | CUL | 20 cânone e decisões | DEC |
| 10 linguística | LING | | |

Os IDs propostos nos `inventario-v0.md` valem como reserva. O inventário da pasta 18 usou HIST, e as fichas novas dessa pasta usam SEQ.

## Revisão de coerência (antes de aprovar)

1. **Dependências:** as fichas de `depende-de` estão aprovadas ou são compatíveis com esta.
2. **Cascata:** existe uma consequência registrada em cada nível (física, ecologia, sociedade, visual e narrativa). Esse é o princípio do guia mestre.
3. **Regras invioláveis da v0:** quadrúpedes sem mãos, contato pela testa ou pelo focinho, luz vinda do teto, Oruku só como rastro. Quem muda uma dessas regras abre uma decisão `DEC-` própria.
4. **Ética:** termos e símbolos de inspiração africana ou indígena passam pela lista de revisão do relatório de worldbuilding sensorial. Nenhum termo sagrado vira palavra comum sem decisão registrada.
5. **Continuidade:** idades, ciclos, Asa e eras conferidos na linha do tempo de `17-historias-e-roteiros/pontas-soltas.md`.
6. **Divergências:** quando a ficha resolve um item D-xx de `divergencias-para-decidir.md`, ele é marcado como resolvido, com o link para a ficha.

## Aprovação

A autora aprova, e então:

- a ficha passa para `status: canone-aprovado`, com data;
- entra uma linha no `20-canone-e-decisoes/registro-de-canone.md` (ID, decisão, justificativa, fichas afetadas);
- `publicar: true` só se a autora quiser a ficha no site, porque há cânone que fica privado, como spoilers e bastidores;
- o commit leva a mensagem em pt-BR "canon(ID): resumo".

## O que cada ferramenta faz

| Ferramenta | Papel |
|---|---|
| `koru-estudio/` (painel privado, roda local) | Menu lateral com as pastas 00 a 20, o acervo e as decisões. Mostra as fichas por status, as divergências pendentes, a cascata de dependências e os arquivos de cada pasta. É feito com o template Dashboard da muundo. |
| Site público | Lê somente as fichas `canone-aprovado` + `publicar: true`. Também usa a muundo. Começa quase vazio e cresce com as aprovações. |
| `koru-site/` atual (v0) | Fica como está até a autora decidir migrar ou aposentar. |
| Agentes | Pesquisam, inventariam e propõem fichas em `exploracao`. Nunca mudam status para aprovado. |

## Rotina sugerida, sem obrigação

1. Escolher uma pergunta no painel, a partir de uma pasta, de uma divergência ou de uma lacuna.
2. Consultar o acervo da pasta (`referencias.md`).
3. Explorar em fichas `exploracao`, aceitando versões contraditórias.
4. Rodar a revisão de coerência.
5. Aprovar ou arquivar.
6. Publicar, se fizer sentido.
