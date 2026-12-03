/*
 * Server Actions de app/admin/_lib/acoes.ts no Storybook. No Next elas viram
 * chamadas ao servidor; aqui o módulo real puxaria requireAdmin, Supabase e
 * next/server para o navegador. Respondem como o servidor responde sem
 * conta: { ok: false, erro } com mensagem humana (alias em .storybook/main.ts).
 */
const SEM_SERVIDOR = { ok: false as const, erro: "No Storybook não há servidor: nada foi salvo." }
const responder = async () => SEM_SERVIDOR

export const acaoSalvar = responder
export const acaoEstado = responder
export const acaoCriar = responder
export const acaoExcluir = responder
