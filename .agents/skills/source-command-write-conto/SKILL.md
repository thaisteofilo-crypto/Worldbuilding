---
name: "source-command-write-conto"
description: "Migrated source command `write-conto`"
---

# source-command-write-conto

Use this skill when the user asks to run the migrated source command `write-conto`.

## Command Template

# /write-conto

Escreve um conto literário para um personagem de Korú.

## Como usar

```
/write-conto [personagem]
```

**Personagens disponíveis:** amara | oruku | beku | obaru | kemdi | temi | orike

**Exemplos:**
- `/write-conto amara`
- `/write-conto beku`
- `/write-conto orike`

## O que este comando faz

1. Lê `koru-ecosystem-briefing.md` para contexto do mundo
2. Lê `koru-workflow.md` para o perfil específico do personagem
3. Verifica se existe material do personagem no livro para não contradizer
4. Escreve o conto seguindo as especificações de tom e física de Korú
5. Salva em `contos/conto-[personagem].md`

## Especificações

- **Tom:** narrativo literário. Melancolia funcional. Beleza que custa.
- **Extensão:** 1.500 a 3.000 palavras
- **Estrutura:** cabeçalho de referência (interno) + texto literário
- **Física:** integrada como dado, não explicada
- **Morfologia:** quadrúpedes com chifres. Zero mãos. Toque pela testa/focinho.

## Ordem recomendada (do workflow)

1. amara
2. oruku
3. beku
4. obaru
5. kemdi
6. temi
7. orike (formato especial, perspectiva do Bomi Veh ou Ubomi-chi)
