# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\orcamento\orcamento.spec.ts >> Admin >> 20 · gerar post a partir da página do documento
- Location: tests\e2e\orcamento\orcamento.spec.ts:509:7

# Error details

```
Test timeout of 60000ms exceeded.
```

# Page snapshot

```yaml
- generic:
  - generic:
    - link [aria-hidden]:
      - /url: "#admin-conteudo"
      - text: Pular para o conteúdo
    - banner [aria-hidden]:
      - generic:
        - link:
          - /url: /
          - text: Korú
          - generic: · início
        - navigation:
          - list:
            - listitem:
              - link:
                - /url: /admin
                - generic: Escrever
            - listitem:
              - link:
                - /url: /admin/leitoras
                - generic: Leitoras
            - listitem:
              - link:
                - /url: /admin/arquivo
                - generic: Arquivo
    - main:
      - generic:
        - article:
          - generic:
            - link [aria-hidden]:
              - /url: /admin
              - text: Escrever
            - generic:
              - generic:
                - generic:
                  - paragraph:
                    - generic: "Estado:"
                    - text: No ar
                  - paragraph: Salvo
                - generic [aria-hidden]:
                  - button: Opções
          - paragraph [aria-hidden]: Escreva; salva sozinho. Publique pelo botão no alto.
          - navigation [aria-hidden]:
            - link:
              - /url: "#parte-texto"
              - text: Texto
            - link:
              - /url: "#audio"
              - text: Áudio
            - link:
              - /url: "#post"
              - text: Post
          - heading [level=1] [aria-hidden]: Amara · Conto de Origem
          - generic [aria-hidden]:
            - generic: Título · Conto
            - textbox: Amara · Conto de Origem
          - generic [aria-hidden]:
            - generic: Texto
          - region [aria-hidden]:
            - heading [level=2]: Áudio
            - button [aria-hidden]
            - generic:
              - paragraph: Grave no celular ou escolha um arquivo WAV, MP3 ou M4A.
              - button: Escolher áudio
          - generic [aria-hidden]:
            - button [expanded]: Gerar post
  - button "Open Next.js Dev Tools" [ref=f1e6] [cursor=pointer]
  - alert
  - dialog [ref=f1e11]:
    - generic [ref=f1e12]:
      - heading "Gerar post" [level=2] [ref=f1e13]
      - paragraph [ref=f1e14]: Amara
    - list "Prévias" [ref=f1e15]:
      - listitem [ref=f1e16]:
        - figure "Feed" [ref=f1e17]:
          - img "Prévia do formato Feed" [ref=f1e19]
        - button "Baixar Feed" [active] [ref=f1e21]: Baixar
      - listitem [ref=f1e22]:
        - figure "Story" [ref=f1e23]:
          - img "Prévia do formato Story" [ref=f1e25]
        - button "Baixar Story" [ref=f1e27]: Baixar
      - listitem [ref=f1e28]:
        - figure "Link" [ref=f1e29]:
          - img "Prévia do formato Link" [ref=f1e31]
        - button "Baixar Link" [ref=f1e33]: Baixar
    - generic [ref=f1e34]:
      - generic [ref=f1e35]: Frase (opcional)
      - textbox "Frase (opcional)" [disabled] [ref=f1e36]:
        - /placeholder: Carregando a frase do texto…
      - paragraph [ref=f1e37]: Já vem do texto. Apague para a peça sair sem frase.
    - generic [ref=f1e38]:
      - button "Baixar os três" [ref=f1e39]
      - button "Copiar link" [ref=f1e40]
    - generic [ref=f1e41]:
      - generic [ref=f1e42]:
        - term [ref=f1e43]: Link
        - definition [ref=f1e44]: http://localhost:3200/contos/amara?utm_source=instagram&utm_medium=social&utm_campaign=contos-amara&utm_content=post
      - generic [ref=f1e45]:
        - term [ref=f1e46]: Texto alternativo
        - definition [ref=f1e47]: "Korú, conto de origem: “Amara”, com Amara. Ao lado, grafismo em faixas e degradê de azul-frio e ameixa escuro sobre fundo claro, com grão."
    - button "Fechar" [ref=f1e48]
  - generic:
    - region "Avisos alt+T"
```