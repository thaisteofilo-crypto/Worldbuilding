/* Server Actions de app/admin/_lib/acoes-audio.ts no Storybook (ver mocks/acoes.ts). */
const SEM_SERVIDOR = { ok: false as const, erro: "No Storybook não há servidor: o áudio não foi enviado." }
const responder = async () => SEM_SERVIDOR

export const acaoPrepararAudio = responder
export const acaoAudioEnviado = responder
export const acaoPublicarAudio = responder
