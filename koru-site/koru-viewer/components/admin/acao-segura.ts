/*
 * HEU-01: uma ação de servidor que cai (500, rede) rejeita a Promise em vez
 * de devolver { ok: false }. `seguro()` transforma a queda no mesmo formato,
 * para a tela mostrar a mensagem com a próxima ação, nunca travar.
 */

export const FALHA_DE_REDE = {
  ok: false as const,
  erro: "Não deu para falar com o servidor. Confira a conexão e tente de novo.",
}

export async function seguro<T>(acao: Promise<T>): Promise<T | typeof FALHA_DE_REDE> {
  try {
    return await acao
  } catch {
    return FALHA_DE_REDE
  }
}
