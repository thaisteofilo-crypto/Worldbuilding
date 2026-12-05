# Korú estúdio

Painel privado e local para acompanhar o desenvolvimento do mundo Korú. Somente leitura.

## Como rodar

```
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## De onde vêm os dados

Tudo vem de arquivos `.md`, lidos no servidor. Nada é gravado.

- `../criacao/` (pastas 00 a 20, fichas em `fichas/*.md`, acervo, divergências, registro de cânone, sistema e guia mestre). Para outro caminho, defina `KORU_CRIACAO_DIR` em `.env.local`.
- Interface da biblioteca muundo (tema koru), instalada com `npx shadcn@latest init https://muundo-ui.vercel.app/r/setup-koru.json`.
