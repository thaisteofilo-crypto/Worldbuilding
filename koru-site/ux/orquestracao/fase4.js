export const meta = {
  name: 'koru-ux-fase4-por-criterio',
  description: '8 frentes por grupo de critérios, cada uma em ciclo corrigir→revisar até ≥9 (máx. 3 ciclos), depois checagem de regressão',
  phases: [
    { title: 'Ciclos', detail: 'corrigir → revisar por frente, sem barreira' },
    { title: 'Regressão', detail: 'reconfere os 17 aprovados + build' },
  ],
}

const ROOT = 'C:/Users/THAIS TEOFILO/Desktop/Worldbuilding - Korú'
const UX = ROOT + '/koru-site/ux'
const FALHAS = 'C:/Users/THAIST~1/AppData/Local/Temp/claude/C--Users-THAIS-TEOFILO-Desktop-Worldbuilding---Kor-/dfdf67a7-ea60-4a46-8cf3-97ca4c0cb434/scratchpad/falhas.json'
const PORT = 3200

const BASE = `Projeto Korú: Next.js 16 em koru-site/koru-viewer (repo "${ROOT}", branch stage, checkout principal). Critérios: ${UX}/CRITERIOS-COMPACTO.md; a definição completa de 9/10 de cada ID está em ${UX}/CRITERIOS-DE-SUCESSO.md (use grep -n "<ID>" e leia só aquele trecho). Identidade switch-lit + grafismo Doppler com ruído e variação por card (${UX}/07-identidade-doppler.md), ícones só @phosphor-icons/react, sem itálico, contraste ≥7:1 no texto. Sem Supabase real: KORU_OFFLINE=1. Servidor dev compartilhado com HMR em http://localhost:${PORT} (se não responder: cd koru-site/koru-viewer && KORU_OFFLINE=1 npx next dev -p ${PORT} em background). Nunca editar content/**. ECONOMIA: leia por trecho, logs com tail, screenshots salvos em ${UX}/evidencias/ sem abrir todos, resposta final curta. Windows + Git Bash.`

const NOTAS = { type: 'object', properties: { notas: { type: 'array', items: { type: 'object', properties: {
  id: { type: 'string' }, nota: { type: 'number' }, evidencia: { type: 'string' }, problema: { type: 'string' }, correcao: { type: 'string' } }, required: ['id', 'nota', 'evidencia', 'problema', 'correcao'] } } }, required: ['notas'] }

const FRENTES = [
  { key: 'grafismo', ids: ['IDV-05', 'IDV-09', 'SOC-01', 'SOC-02'], dono: 'lib/grafismo/**, components/koru/grafismo-doppler.tsx, lib/characters.ts (cores), lib/social/**, rotas OG/imagem, templates sociais e a tela de gerar post; remoção dos tokens dp-* de uso na UI. PRIORIDADE MÁXIMA — EMENDA DA AUTORA no topo de 07-identidade-doppler.md: mantenha só a ESTRUTURA Doppler; preencha as listras com DEGRADÊ linear nas cores da marca (par capa A→B de cada obra, Fundações), fundo CLARO (paper/mist, nunca preto), grão por cima, usando as MESMAS combinações de par A/B das capas anteriores, e o grafismo OCUPANDO TODA a área destinada (cover, de ponta a ponta, como as capas anteriores) em card, abertura, player e templates. Confira visualmente em 390 e 1440 e salve capturas.' },
  { key: 'visual', ids: ['IDV-01', 'IDV-02', 'IDV-04', 'IDV-06', 'IDV-07', 'IDV-08'], dono: 'app/globals.css, components/ui/**, components/home/**, layout/cabeçalho/rodapé, slots de imagem' },
  { key: 'leitura-audio', ids: ['LEI-02', 'LEI-06', 'LEI-07', 'AUD-01', 'AUD-02', 'AUD-03', 'AUD-04', 'AUD-05'], dono: 'páginas e componentes de leitura, player de áudio, upload/gestão de áudio no admin' },
  { key: 'admin', ids: ['ADM-01', 'ADM-02', 'ADM-03', 'ADM-04', 'ADM-05', 'ADM-06', 'ANL-01', 'ANL-02', 'ANL-03'], dono: 'app/admin/** e components/admin/** (exceto áudio e post social), APIs de admin e de métricas' },
  { key: 'supabase-seg', ids: ['SUP-01', 'SUP-02', 'SUP-03', 'SUP-04', 'SEG-01', 'SEG-02', 'SEG-03'], dono: 'supabase/** (migrations, RLS), lib/supabase/**, proxy.ts, rotas de auth, scripts/supabase-*, ux/SUPABASE-SETUP.md, headers de segurança' },
  { key: 'perf', ids: ['PERF-01', 'PERF-02', 'PERF-03', 'PERF-04'], dono: 'next.config.mjs, lib/fonts.ts, imports dinâmicos/code-splitting, imagens; meça em build de produção (next build && KORU_OFFLINE=1 npx next start -p 3300) com Lighthouse mobile, várias rodadas, mediana; mate a 3300 ao fim' },
  { key: 'a11y', ids: ['A11Y-01', 'A11Y-02', 'A11Y-03', 'A11Y-04', 'A11Y-05', 'A11Y-06', 'A11Y-07', 'A11Y-09', 'A11Y-10'], dono: 'atributos aria, foco, ordem de tabulação, rótulos e anúncios em qualquer componente — só mudanças pontuais, sem restyle' },
  { key: 'heuristicas', ids: ['HEU-01', 'HEU-02', 'HEU-03', 'HEU-04', 'HEU-05', 'MUN-05'], dono: 'estados de carregando/erro/vazio/sucesso, mensagens, desfazer, app/mundo/** relacionado' },
]

const REGRA_COMMIT = `Outras 7 frentes editam o mesmo checkout em paralelo: edite só arquivos da sua área (${'$'}{dono}); em arquivo global faça mudança mínima e aditiva e releia antes de salvar. Commit só dos seus arquivos (git add <caminhos>; nunca git add -A; se der index.lock, espere e tente de novo), mensagem "fix(<frente>): ciclo N" + linha "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>". Sem push.`

const resultados = await pipeline(FRENTES, async (f) => {
  let pendentes = f.ids
  let ultimas = null
  const hist = []
  for (let ciclo = 1; ciclo <= 2 && pendentes.length; ciclo++) {
    const pressa = ciclo > 1 ? ' RAPIDEZ: rode só os testes dos IDs pendentes (playwright -g/arquivo específico, 1 projeto), nunca a suíte inteira; limite ~30 min.' : ''
    const contexto = ultimas
      ? `Nota atual do revisor independente (corrija exatamente isto):\n${JSON.stringify(ultimas)}`
      : `Achados da última revisão: leia ${FALHAS} e filtre os IDs ${pendentes.join(', ')} (ex.: node -e com JSON.parse).`
    await agent(`${BASE}\nVocê é DONO da frente "${f.key}" (ciclo ${ciclo}). Objetivo: levar a nota ≥9 em ${pendentes.join(', ')}. Área: ${f.dono}.\n${contexto}\nMétodo: para cada ID, leia a definição de 9/10 e transforme em checklist; implemente o que falta; prove cada item com evidência objetiva (teste e2e/axe/medição/screenshot salvo) e deixe um teste automatizado que comprove o critério quando possível. Valide npx tsc --noEmit. ${REGRA_COMMIT.replace('${dono}', f.dono).replace('<frente>', f.key).replace('ciclo N', 'ciclo ' + ciclo)} Retorne ≤6 linhas: o que mudou e onde está a evidência.${pressa}`, { label: `fix:${f.key}:${ciclo}`, phase: 'Ciclos' })
    const rev = await agent(`${BASE}\nVocê é REVISOR INDEPENDENTE (ciclo ${ciclo}) dos critérios ${pendentes.join(', ')}. Para cada um: leia a definição de 9/10 e avalie ESTRITAMENTE por ela — não acrescente exigências fora da rubrica e não penalize o que depende de ambiente indisponível (Supabase real, aparelho físico, leitor de tela humano) se houver a melhor evidência possível (teste automatizado, código, medição local). Verifique de verdade: código + navegação real com mcp__playwright__* em 390x844 e 1440, axe quando aplicável, rode os testes citados. Nota 0–10; para <9, problema concreto e correção exata. Não edite código. RAPIDEZ: confira só o necessário para cada ID (testes específicos, 1–2 telas por critério), nada de suíte inteira nem build; limite ~20 min.`, { label: `rev:${f.key}:${ciclo}`, phase: 'Ciclos', schema: NOTAS, model: 'sonnet', effort: 'low' })
    const notas = rev ? rev.notas : []
    hist.push(notas.map(n => `${n.id}:${n.nota}`).join(' '))
    ultimas = notas.filter(n => n.nota < 9)
    pendentes = ultimas.map(n => n.id)
    log(`${f.key} ciclo ${ciclo}: ${notas.length - ultimas.length}/${notas.length} ≥9`)
  }
  return { frente: f.key, hist, abaixo: (ultimas || []).map(n => ({ id: n.id, nota: n.nota, problema: n.problema })) }
})

phase('Regressão')
const figma = agent(`${BASE}\nPACOTE FIGMA (não edita código). Arquivo NIqrlNgrPYfFQeNfPvuDJO, página "04 · Korú · Identidade switch-lit" (20:2). Carregue a skill figma-use (Skill "figma-use" ou recurso skill://figma/figma-use/SKILL.md) e chame create_session antes de use_figma. Aplique a EMENDA do topo de ${UX}/07-identidade-doppler.md: refaça grafismos, capas, componentes e templates sociais (1080x1350, 1080x1080, 1080x1920, OG 1200x630) com a estrutura Doppler + degradê nas cores da marca do frame Fundações (20:86; par capa A→B por obra, igual a lib/characters.ts), fundo claro (nunca preto), grão como camada PNG de textura, grafismo ocupando toda a área destinada (como as capas anteriores), mesmas combinações de cor das capas anteriores. Remova as versões com fundo preto. Retorne ≤8 linhas com os nodes criados.`, { label: 'figma', phase: 'Regressão' })
const reg = await agent(`${BASE}\nREVISOR DE REGRESSÃO. Os critérios IDV-03 A11Y-08 MOB-01 MOB-02 HOME-01 HOME-02 MUN-01 MUN-02 MUN-03 MUN-04 MUN-06 NAV-01 LEI-01 LEI-03 LEI-04 LEI-05 LEI-08 já tinham nota ≥9; outras frentes mexeram no site depois. Reavalie cada um estritamente pela definição de 9/10 (código + playwright 390x844 e 1440). Rode também npx tsc --noEmit e npx next build e informe falhas como nota 0 no id "BUILD". Não edite código.`, { label: 'regressao', phase: 'Regressão', schema: NOTAS, model: 'sonnet' })

const abaixo = resultados.filter(Boolean).flatMap(r => r.abaixo)
const regAbaixo = reg ? reg.notas.filter(n => n.nota < 9).map(n => ({ id: n.id, nota: n.nota, problema: n.problema })) : []
const reprovados = abaixo.length + regAbaixo.length
return { figma: await figma, frentes: resultados, regressao: regAbaixo, aprovados: 70 - reprovados, meta: 69 }
