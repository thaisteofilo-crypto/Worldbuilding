export const meta = {
  name: 'koru-ux-fase3-identidade-admin-revisao',
  description: 'Pacotes Doppler/Phosphor/Figma e Editor/Admin → rodadas de revisão e correção até ≥69/70 critérios ≥9',
  phases: [
    { title: 'Execução', detail: 'A identidade · B admin/editor · F figma' },
    { title: 'Merge', detail: 'integra A e B na stage' },
    { title: 'Revisão', detail: '5 revisores por área (rodadas)' },
    { title: 'Correção', detail: 'corrige critérios < 9' },
  ],
}

const ROOT = 'C:/Users/THAIS TEOFILO/Desktop/Worldbuilding - Korú'
const SITE = ROOT + '/koru-site/koru-viewer'
const UX = ROOT + '/koru-site/ux'
const PORT = 3200

const BASE = `Projeto Korú: Next.js 16 em koru-site/koru-viewer (repo "${ROOT}", branch stage). Critérios: leia ${UX}/CRITERIOS-COMPACTO.md (70 IDs); para detalhe de um ID use grep no ${UX}/CRITERIOS-DE-SUCESSO.md em vez de ler o arquivo inteiro. Identidade: base switch-lit (${UX}/05-identidade-switch-lit.md, leia só as seções necessárias), grafismo Doppler com ruído e variação por card (${UX}/07-identidade-doppler.md), ícones só Phosphor (@phosphor-icons/react). Sem Supabase ainda: use KORU_OFFLINE=1 (modo dev). Regras do mundo: quadrúpedes com chifres, sem mãos; luz do teto. Nunca editar content/**. ECONOMIA DE TOKENS: leia arquivos por trecho (grep/sed -n), não despeje logs longos, salve screenshots em arquivo (${UX}/evidencias/) em vez de inspecioná-los todos, respostas finais curtas. Windows + Git Bash; mate só o processo da sua porta ao terminar.`
const COMMIT = `Commit no fim (mensagem pt-BR com id do pacote + linha "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"). Sem push.`

const PKG = { type: 'object', properties: { branch: { type: 'string' }, worktree: { type: 'string' }, feito: { type: 'string' }, pendencias: { type: 'array', items: { type: 'string' } }, typecheck_ok: { type: 'boolean' } }, required: ['branch', 'worktree', 'feito', 'pendencias', 'typecheck_ok'] }
const WT = `Você está numa worktree isolada da stage. Em koru-site/koru-viewer rode npm ci (Turbopack não aceita node_modules por junction). Copie ${SITE}/.env.local se existir.`

phase('Execução')
const exec = await parallel([
  () => agent(`${BASE}\n${WT}\nPACOTE A · IDENTIDADE: (1) gerador procedural lib/grafismo/doppler.ts com os 8 modelos (fiel aos SVGs oficiais em public/grafismos/doppler e às construções descritas em 07), variação determinística por slug, cores exatas da série, ruído/grão switch-lit sobre o grafismo, ≤60KB, sem JS no cliente; componente que SUBSTITUI a capa granulada em todo o site (cards, aberturas, player, OG/templates sociais na estrutura de cartaz Doppler); botão "outra variação" no admin só se o arquivo for seu, senão anote pendência; teste de unicidade por hash e de fidelidade (pixelmatch <10%). (2) tokens dp-* e regras de contraste ≥7:1 em globals.css. (3) Troque TODOS os ícones para Phosphor e remova lucide-react e @hugeicons do package.json. (4) Ilustrações → slot de imagem (IDV-06). Não mexa em app/admin/** nem components/admin/** exceto a troca de import de ícone. Porta 3201. ${COMMIT}`, { label: 'A-identidade', phase: 'Execução', schema: PKG, isolation: 'worktree' }),
  () => agent(`${BASE}\n${WT}\nPACOTE B · EDITOR E ADMIN: implemente ADM-05 (editor no padrão Google Docs, sobre o TipTap já instalado, round-trip markdown sem perda, autosave, histórico de versões, colagem limpa de Google Docs/Word, barra móvel acima do teclado) e ADM-06 (admin autoexplicativo, sem jargão, configurações numa página com ajuda e desfazer, checklist "Seu site em 3 passos", estados vazios com 1 ação), mantendo ADM-01..04, AUD-04 e ANL-03. Arquivos: app/admin/**, components/admin/**, app/api de admin. Ícones: use @phosphor-icons/react (instale se faltar) nos arquivos que tocar. Não toque em globals.css nem em componentes do leitor. Porta 3202. ${COMMIT}`, { label: 'B-editor-admin', phase: 'Execução', schema: PKG, isolation: 'worktree' }),
  () => agent(`${BASE}\nPACOTE F · FIGMA (não edita código). Arquivo NIqrlNgrPYfFQeNfPvuDJO. Carregue a skill figma-use (Skill "figma-use" ou recurso skill://figma/figma-use/SKILL.md) antes de use_figma e chame create_session. Na página de identidade criada antes (procure "04 · Korú"), REFAÇA componentes, capas e templates sociais com o grafismo Doppler: use os SVGs oficiais de ${SITE}/public/grafismos/doppler (upload_assets) para os 8 modelos e as cores exatas; variações por obra conforme o mapa de ${UX}/07-identidade-doppler.md; grão aplicado como camada de textura PNG (noise via API não funciona); cartazes 1080x1350, 1080x1080, 1080x1920 e OG 1200x630 na estrutura do cartaz Doppler (node 25:100 como referência) com textos reais curtos do Korú; slots de imagem no lugar de ilustrações; ícones Phosphor se usar ícone. Apague da página as capas granuladas antigas. Retorne em ≤10 linhas o que foi criado e o link do node.`, { label: 'F-figma', phase: 'Execução' }),
])
const [A, B, F] = exec
const branches = [A, B].filter(Boolean)

phase('Merge')
const merge = await agent(`${BASE}\nIntegre na stage, no checkout principal ${ROOT}, as branches: ${JSON.stringify(branches.map(b => ({ branch: b.branch, worktree: b.worktree, pend: b.pendencias })))}. git merge --no-ff de cada uma, resolva conflitos, npm install em koru-site/koru-viewer se package.json mudou, npx tsc --noEmit e npx next build verdes. Resolva pendências cruzadas simples (ex.: botão "outra variação" no admin). Remova as worktrees e apague as branches. Commit com Co-Authored-By. Retorne ≤8 linhas.`, { label: 'merge', phase: 'Merge', model: 'sonnet' })

// ---------- rodadas ----------
const AREAS = [
  { key: 'identidade', ids: 'IDV-*, SOC-*', foco: 'identidade switch-lit + Doppler + ruído + Phosphor, templates sociais e OG' },
  { key: 'fluxos', ids: 'HOME-*, NAV-*, MUN-*, HEU-*', foco: 'home, navegação, busca, mundo/personagens/bíblia/galeria/perguntas, heurísticas e estados (contagem de toques das tarefas-chave)' },
  { key: 'leitura', ids: 'LEI-*, AUD-*', foco: 'leitura, imersão e áudio' },
  { key: 'a11y-mobile', ids: 'A11Y-*, MOB-*', foco: 'acessibilidade WCAG 2.2 AA e mobile 320/390/768' },
  { key: 'admin-tecnico', ids: 'ADM-*, ANL-*, SUP-*, SEG-*, PERF-*', foco: 'admin/editor, métricas, Supabase (schema/migrations/RLS — sem projeto ativo, avalie pelo código e pelo SUPABASE-SETUP.md), segurança e performance (rode next build e Lighthouse mobile se possível)' },
]
const NOTAS = { type: 'object', properties: { notas: { type: 'array', items: { type: 'object', properties: {
  id: { type: 'string' }, nota: { type: 'number' }, evidencia: { type: 'string' }, problema: { type: 'string' }, correcao: { type: 'string' }, arquivos: { type: 'array', items: { type: 'string' } } }, required: ['id', 'nota', 'evidencia', 'problema', 'correcao', 'arquivos'] } } }, required: ['notas'] }
const BLOQ = ['SEG-01', 'SEG-02', 'SEG-03', 'SUP-02', 'ANL-02', 'LEI-01']
const aprovado = all => {
  const ok = all.filter(n => n.nota >= 9).length
  const ruins = all.filter(n => n.nota < 9)
  return all.length >= 70 && ok >= 69 && ruins.every(n => n.nota >= 7 && !BLOQ.includes(n.id))
}

let notas = {}
let pendentes = AREAS.map(a => ({ ...a, alvo: null }))
const historico = []
for (let rodada = 1; rodada <= 4; rodada++) {
  phase('Revisão')
  const revs = await parallel(pendentes.map(a => () => agent(`${BASE}\nVocê é REVISOR RIGOROSO (rodada ${rodada}) da área "${a.key}": ${a.foco}. Critérios: ${a.alvo ? 'SOMENTE ' + a.alvo.join(', ') : a.ids} (em CRITERIOS-COMPACTO.md). Servidor de revisão já está rodando em http://localhost:${PORT} (KORU_OFFLINE, branch stage); se não responder, suba você mesmo nessa porta. Verifique de verdade: código + navegação real com mcp__playwright__* em 390x844 e 1440, contagem de toques, axe quando aplicável. Dê nota 0–10 por critério segundo a rubrica; seja exigente — 9 só com evidência objetiva de que a definição de 9/10 foi cumprida. Para cada nota <9: problema concreto, correção exata e arquivos. Não edite código.`, { label: `rev${rodada}:${a.key}`, phase: 'Revisão', schema: NOTAS, model: 'sonnet' }).then(r => ({ area: a, notas: r ? r.notas : [] }))))
  for (const r of revs.filter(Boolean)) for (const n of r.notas) notas[n.id] = { ...n, area: r.area.key }
  const all = Object.values(notas)
  const ok = all.filter(n => n.nota >= 9).length
  historico.push({ rodada, avaliados: all.length, ok })
  log(`Rodada ${rodada}: ${ok}/${all.length} critérios ≥9`)
  if (aprovado(all)) break
  if (rodada === 4) break

  phase('Correção')
  const falhas = all.filter(n => n.nota < 9)
  const porArea = AREAS.map(a => ({ a, f: falhas.filter(n => n.area === a.key) })).filter(x => x.f.length)
  await parallel(porArea.map(x => () => agent(`${BASE}\nVocê CORRIGE, no checkout principal ${ROOT} (stage), os critérios abaixo de 9 da área "${x.a.key}". Outros corretores trabalham em paralelo em outras áreas: edite só os arquivos listados nos achados ou estritamente da sua área; se precisar de arquivo global (globals.css, layouts, package.json), faça mudança mínima e aditiva. Achados:\n${JSON.stringify(x.f.map(n => ({ id: n.id, nota: n.nota, problema: n.problema, correcao: n.correcao, arquivos: n.arquivos })))}\nCorrija tudo, valide (tsc + verificação visual na porta ${PORT} que já roda com HMR), e faça commit apenas dos seus arquivos ("fix(${x.a.key}): rodada ${rodada}" + Co-Authored-By). Retorne ≤6 linhas.`, { label: `fix${rodada}:${x.a.key}`, phase: 'Correção' })))
  pendentes = porArea.map(x => ({ ...x.a, alvo: x.f.map(n => n.id) }))
}

const all = Object.values(notas)
return { F, merge, historico, aprovado: aprovado(all), abaixo: all.filter(n => n.nota < 9).map(n => ({ id: n.id, nota: n.nota, problema: n.problema })), media: all.reduce((s, n) => s + n.nota, 0) / (all.length || 1) }
