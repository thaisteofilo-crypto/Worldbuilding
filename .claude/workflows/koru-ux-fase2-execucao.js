export const meta = {
  name: 'koru-ux-fase2-execucao',
  description: 'Executa o backlog: P0 fundação → P1–P7 + Figma em paralelo (worktrees) → merge na stage → P8 integração',
  phases: [
    { title: 'Onda 0', detail: 'P0 fundação no checkout principal (stage)' },
    { title: 'Onda 1', detail: 'P1–P7 em worktrees + P9 Figma' },
    { title: 'Merge', detail: 'integra as branches na stage' },
    { title: 'Onda 2', detail: 'P8 integração e portão' },
  ],
}

const ROOT = 'C:/Users/THAIS TEOFILO/Desktop/Worldbuilding - Korú'
const SITE = ROOT + '/koru-site/koru-viewer'
const UX = ROOT + '/koru-site/ux'

const BASE = `Projeto Korú: site literário/worldbuilding Next.js 16 em koru-site/koru-viewer (repo git na raiz "${ROOT}", branch de trabalho "stage"). Documentos obrigatórios (leia ANTES de codar): ${UX}/CRITERIOS-DE-SUCESSO.md (68 critérios; a meta é nota ≥9/10 em ≥98%), ${UX}/BACKLOG-EXECUCAO.md (seu pacote, mapa de propriedade de arquivos e regras de paralelismo — respeite "um arquivo, um dono"), ${UX}/05-identidade-switch-lit.md (identidade visual a replicar, tokens exatos) e ${UX}/01-switch-lit-ux.md; benchmarks de apoio em ${UX}/02,03,04,06. A identidade "Arquivo"/Figma v2 foi DESCARTADA (ignore ${UX}/_descartado). Regras do mundo (CLAUDE.md da raiz) valem para qualquer texto/ilustração: Azuri e Onkweri são quadrúpedes com chifres, sem mãos; luz vem do teto do Akwu. Nunca editar content/** (textos literários). Interface em pt-BR.

AMBIENTE: Windows + Git Bash. O projeto Supabase antigo foi APAGADO; o novo ainda não tem chaves. Por isso existe (criado pela P0) o modo de desenvolvimento KORU_OFFLINE=1: só ativo quando NODE_ENV !== 'production'; libera o proxy de login e trata todo conteúdo local de content/ como publicado, com dados vazios/mocks para o resto. Use-o para verificar visualmente. Para rodar o servidor: use SOMENTE a porta indicada no seu pacote (\`KORU_OFFLINE=1 npx next dev -p PORTA\`), nunca a 3000, e ao terminar mate APENAS o processo dessa porta (netstat -ano | grep :PORTA → taskkill //F //PID). Não mate todos os node.exe. Verifique em mobile 390x844 e desktop 1440 com mcp__playwright__* (carregue via ToolSearch). Antes de finalizar: \`npx tsc --noEmit\` e \`npx eslint\` nos arquivos que tocou devem passar; rode os testes e2e do seu pacote se existirem.`

const COMMIT_RULE = `Ao final, faça git add dos SEUS arquivos e git commit (mensagem em português começando com o id do pacote, ex.: "P2: leitura e áudio", terminando com a linha "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"). Não faça push. Não use --no-verify.`

const PKG_SCHEMA = {
  type: 'object',
  properties: {
    pacote: { type: 'string' },
    branch: { type: 'string', description: 'saída de git rev-parse --abbrev-ref HEAD' },
    worktree: { type: 'string', description: 'caminho absoluto da worktree/checkout usada' },
    commits: { type: 'array', items: { type: 'string' } },
    criterios: { type: 'array', items: { type: 'object', properties: { id: { type: 'string' }, autoavaliacao: { type: 'number' }, evidencia: { type: 'string' } }, required: ['id', 'autoavaliacao', 'evidencia'] } },
    pendencias: { type: 'array', items: { type: 'string' }, description: 'o que ficou faltando ou depende de outro pacote/da autora' },
    typecheck_ok: { type: 'boolean' },
  },
  required: ['pacote', 'branch', 'worktree', 'commits', 'criterios', 'pendencias', 'typecheck_ok'],
}

// ---------- Onda 0 ----------
phase('Onda 0')
const p0 = await agent(`${BASE}\n\nVOCÊ EXECUTA O PACOTE P0 · FUNDAÇÃO, diretamente no checkout principal ${ROOT} (branch stage — confirme com git branch --show-current). Siga a seção "P0 · Fundação" do backlog integralmente (tokens switch-lit, fontes, layout base, primitivos, contratos, stubs com assinaturas finais, remoção de código morto, playwright config e helpers). ADICIONAL obrigatório: implemente o modo KORU_OFFLINE descrito acima (guarda dura: nunca ativo em produção) tocando o mínimo necessário em proxy.ts e na leitura de estado de publicação (lib/content.ts / lib/document-status.ts / lib/site-content.ts) para que, sem Supabase, todas as rotas do leitor renderizem o conteúdo local; documente-o em .env.example. Instale as dependências com npm install no koru-viewer. Porta do seu servidor: 3100. Garanta que \`npx tsc --noEmit\` e \`npx next build\` (com KORU_OFFLINE=1 se precisar) passam e que home, um capítulo, um conto e o admin abrem em 3100 sem erro de runtime (os stubs podem estar visualmente provisórios). ${COMMIT_RULE}`, { label: 'P0-fundacao', phase: 'Onda 0', schema: PKG_SCHEMA, effort: 'high' })
log(`P0 concluída: ${p0 ? p0.commits.length + ' commits, typecheck ' + p0.typecheck_ok : 'FALHOU'}`)
if (!p0) return { erro: 'P0 falhou' }

// ---------- Onda 1 ----------
phase('Onda 1')
const WT_SETUP = `Você está numa git worktree isolada criada a partir da stage (que já contém a P0 commitada — confirme com git log -3). Antes de tudo, dentro de koru-site/koru-viewer da SUA worktree, crie uma junction para reaproveitar as dependências: \`cmd //c mklink /J node_modules "${SITE.replace(/\//g, '\\\\')}\\\\node_modules"\` (se falhar, rode npm ci). Copie o .env.local do checkout principal (${SITE}/.env.local) para a sua worktree se existir. Trabalhe SOMENTE nos arquivos que o mapa de propriedade atribui ao seu pacote.`
const PKGS = [
  { id: 'P1', nome: 'Home/biblioteca', port: 3101 },
  { id: 'P2', nome: 'Leitura + áudio', port: 3102, extra: 'Prioridade máxima de qualidade: é o coração da experiência imersiva (áudio persistente com Media Session, retomada de posição, modo imersivo, mobile).' },
  { id: 'P3', nome: 'Mundo (personagens, bíblia, galeria, perguntas)', port: 3103 },
  { id: 'P4', nome: 'Busca/navegação', port: 3104 },
  { id: 'P5', nome: 'Admin/manutenção + métricas', port: 3105, extra: 'A autora quer uma página de manutenção e alimentação do site muito simples: publicar texto, subir áudio de uma história, ver quem entra e quem lê (painel de métricas legível, sem excesso de números), em poucos cliques e no celular.' },
  { id: 'P6', nome: 'Supabase + analytics + segurança', port: 3106, extra: `Crie o schema COMPLETO para um projeto Supabase novo em supabase/migrations (todas as tabelas, colunas, RLS, buckets e políticas que o site usa — veja ${UX}/06-auditoria-atual.md — mais eventos de analytics e áudio), supabase/seed.sql, e um script idempotente scripts/supabase-setup.mjs que aplica as migrations via conexão Postgres (env SUPABASE_DB_URL, usando o pacote pg) e cria buckets via service role. Gere lib/database.types.ts coerente com o schema. Escreva ${UX}/SUPABASE-SETUP.md com o passo a passo para a autora (quais chaves colar e o comando único a rodar). Atualize o keep-alive no .github da raiz se o backlog pedir.` },
  { id: 'P7', nome: 'Templates sociais', port: 3107 },
]
const FIGMA = `${BASE}\n\nVOCÊ EXECUTA O PACOTE P9 · FIGMA (não edita código do site). Objetivo: levar a nova identidade (switch-lit adaptada ao Korú) e os grafismos para o arquivo Figma da autora, fileKey NIqrlNgrPYfFQeNfPvuDJO. Antes de qualquer use_figma, carregue a skill /figma-use (Skill tool "figma-use" se existir; senão leia o recurso skill://figma/figma-use/SKILL.md via ReadMcpResourceTool) e siga-a; chame create_session com o fileKey. Crie uma PÁGINA NOVA "04 · Korú · Identidade switch-lit" contendo: (1) coleção de variáveis de cor com os tokens de ${UX}/05-identidade-switch-lit.md e as cores de personagem de lib/characters.ts (leia em ${SITE}); (2) estilos de texto (display, títulos, nav, corpo de leitura, legenda, botão) com as fontes definidas em ${SITE}/lib/fonts.ts; (3) componentes: Nav, Botão primário/secundário/segmentado, Card de história com capa granulada, Linha de lista, Cabeçalho de seção com fio, Carrossel com setas, Player de áudio, Bolinha de personagem; (4) grafismos: capas granuladas de cada obra (livro I–XII + epílogo, os contos, as partes da bíblia) reproduzindo o algoritmo determinístico de components/koru/capa-granulada.tsx (gradiente + grão; se o noise não for possível via API, use imagem gerada) e a ilustração-assinatura em traço do Korú (se já existir em ${SITE}/public/ilustracoes, importe; senão desenhe vetorialmente: estante/arco no espírito do switch-lit mas com quadrúpedes com chifres e o Akwu com luz vindo do teto); (5) TEMPLATES DE REDES SOCIAIS na nova identidade: post 1080x1080, retrato 1080x1350, story 1080x1920 e capa de destaque — variações: trecho/citação de capítulo, lançamento de capítulo, ficha de personagem, áudio disponível — com textos reais curtos do Korú (leia content/). Renomeie as páginas antigas do arquivo acrescentando " (descartada)" sem apagar nada. Faça get_screenshot dos frames principais e salve em ${UX}/figma-v3/. Contraste ≥7:1 em textos dos templates.`
const wave1 = await parallel([
  ...PKGS.map(p => () => agent(`${BASE}\n\n${WT_SETUP}\n\nVOCÊ EXECUTA O PACOTE ${p.id} · ${p.nome}. Siga a seção correspondente do backlog integralmente e leve cada critério de que o pacote é dono a 9/10 ou mais, com evidência (screenshots em ${UX}/evidencias/<ID>/ — use caminho absoluto do checkout principal para as evidências). ${p.extra || ''} Porta do seu servidor: ${p.port}. Lei da parcimônia: menos cliques, só o relevante em cada momento, sem excesso de botões e números. Mobile primeiro. ${COMMIT_RULE}`, { label: `${p.id}`, phase: 'Onda 1', schema: PKG_SCHEMA, isolation: 'worktree' })),
  () => agent(FIGMA, { label: 'P9-figma', phase: 'Onda 1' }).then(t => ({ pacote: 'P9', figma: t })),
])
const results = wave1.filter(Boolean)
const branches = results.filter(r => r.branch).map(r => ({ pacote: r.pacote, branch: r.branch, worktree: r.worktree, typecheck_ok: r.typecheck_ok, pendencias: r.pendencias }))
log(`Onda 1: ${branches.length}/7 pacotes de código voltaram`)

// ---------- Merge ----------
phase('Merge')
const merge = await agent(`${BASE}\n\nVOCÊ INTEGRA A ONDA 1 na branch stage, no checkout principal ${ROOT}. Branches a mergear (ordem sugerida P6 → P4 → P2 → P1 → P3 → P5 → P7):\n${JSON.stringify(branches, null, 2)}\n\nPara cada uma: git merge --no-ff <branch> na stage; resolva conflitos preservando a intenção de ambos (consulte o mapa de propriedade do backlog); depois de cada merge rode npx tsc --noEmit no koru-viewer e corrija quebras de integração (assinaturas de contratos, imports). Ao final: npm install se package.json mudou, \`npx next build\` verde, suba KORU_OFFLINE=1 na porta 3100 e faça um smoke em mobile 390 (home → ler capítulo 1 → próximo → personagem → admin), corrija o que quebrar, mate o servidor da 3100. Depois remova as worktrees (git worktree remove --force <caminho>) e apague as branches locais mergeadas (git branch -d). Commit de merge/integração com "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>". Não faça push. Retorne o estado: merges feitos, conflitos resolvidos, build ok?, problemas restantes.`, { label: 'merge-onda1', phase: 'Merge', effort: 'high' })

// ---------- Onda 2 ----------
phase('Onda 2')
const p8 = await agent(`${BASE}\n\nVOCÊ EXECUTA O PACOTE P8 · INTEGRAÇÃO E PORTÃO, no checkout principal ${ROOT} (branch stage, que já tem P0–P7 integrados). Resultado do merge: ${merge}\nPendências declaradas pelos pacotes: ${JSON.stringify(branches.map(b => ({ p: b.pacote, pend: b.pendencias })))}\n\nSiga a seção P8 do backlog: limpeza de legado, ajustes globais, CI (.github/workflows/ci.yml na raiz — NÃO altere proteção de branch no GitHub, só documente o comando), lighthouse/knip/axe, testes de orçamento de toques, e resolva as pendências acima que forem de código. Porta 3100. Rode a bateria completa (tsc, eslint, next build, playwright e2e com KORU_OFFLINE=1, axe) e conserte até ficar verde. ${COMMIT_RULE}`, { label: 'P8-integracao', phase: 'Onda 2', schema: PKG_SCHEMA, effort: 'high' })

return { p0, wave1: results, merge, p8 }
