/*
 * Conversa com /api/koru-chat, comum ao "Pergunte ao mundo"
 * (components/perguntas/pergunte.tsx), ao painel do chat
 * (components/chat/chat-leitura.tsx) e à página /conversar
 * (components/conversa/pagina-conversa.tsx).
 *
 * Módulo comum (sem "use client"): só funções de navegador chamadas dentro
 * de componentes cliente, nunca a partir de um Server Component.
 */

export interface MensagemConversa {
  role: "user" | "assistant"
  content: string
}

/** Lê o corpo SSE (`data: {"delta": "…"}`) e chama `aoReceber` a cada pedaço. */
export async function lerStream(res: Response, aoReceber: (texto: string) => void): Promise<boolean> {
  const leitor = res.body?.getReader()
  if (!leitor) return false
  const decod = new TextDecoder()
  let buffer = ""
  let recebeu = false
  for (;;) {
    const { done, value } = await leitor.read()
    if (done) break
    buffer += decod.decode(value, { stream: true })
    let fim: number
    while ((fim = buffer.indexOf("\n\n")) !== -1) {
      const bloco = buffer.slice(0, fim)
      buffer = buffer.slice(fim + 2)
      for (const linha of bloco.split("\n")) {
        const t = linha.trim()
        if (!t.startsWith("data:")) continue
        const carga = t.slice(5).trim()
        if (!carga || carga === "[DONE]") continue
        try {
          const evento = JSON.parse(carga) as { delta?: string; error?: string }
          if (evento.error) return recebeu
          if (evento.delta) {
            recebeu = true
            aoReceber(evento.delta)
          }
        } catch {
          /* pedaço incompleto: ignora */
        }
      }
    }
  }
  return recebeu
}

/* Cada estado diz o que aconteceu e a próxima ação (HEU-01, HEU-02). */
export const AVISOS_CONVERSA = {
  falhou: "Não foi possível responder agora. Sua pergunta continua no campo.",
  demorou: "A resposta demorou demais. Sua pergunta continua no campo.",
  semRede: "Você está sem conexão. Quando a internet voltar, é só tentar de novo.",
  silencio: "O mundo está em silêncio agora. Sua pergunta continua no campo: tente de novo em alguns minutos.",
  indisponivel: "A conversa está fora do ar agora. Sua pergunta continua no campo: tente de novo em instantes.",
  muitas: "Muitas perguntas seguidas. Espere alguns minutos e tente de novo.",
} as const

/** Erro com a frase pronta para a leitora. */
export class ErroConversa extends Error {}

/**
 * Pergunta ao mundo. Resolve quando a resposta chega inteira (por streaming,
 * pedaço a pedaço em `aoReceber`, ou de uma vez). Rejeita com ErroConversa,
 * cuja mensagem já é o aviso. Sem resposta completa em `tempoLimiteMs`, aborta.
 */
export async function pedirResposta(
  messages: MensagemConversa[],
  { aoReceber, tempoLimiteMs = 30_000 }: { aoReceber: (texto: string) => void; tempoLimiteMs?: number }
): Promise<void> {
  if (typeof navigator !== "undefined" && navigator.onLine === false) throw new ErroConversa(AVISOS_CONVERSA.semRede)
  const controle = new AbortController()
  const relogio = window.setTimeout(() => controle.abort(), tempoLimiteMs)
  try {
    const res = await fetch("/api/koru-chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages }),
      signal: controle.signal,
    })
    if (res.status === 503) throw new ErroConversa(AVISOS_CONVERSA.indisponivel)
    if (res.status === 429) throw new ErroConversa(AVISOS_CONVERSA.muitas)
    if (!res.ok) throw new ErroConversa(AVISOS_CONVERSA.falhou)
    if ((res.headers.get("content-type") ?? "").includes("application/json")) {
      const dados = (await res.json()) as { reply?: string; id?: string }
      if (!dados.reply) throw new ErroConversa(AVISOS_CONVERSA.falhou)
      // Modo offline: a pergunta foi guardada, mas o mundo não respondeu.
      if (dados.id?.startsWith("offline-")) throw new ErroConversa(AVISOS_CONVERSA.silencio)
      aoReceber(dados.reply)
      return
    }
    const ok = await lerStream(res, aoReceber)
    if (!ok) throw new ErroConversa(AVISOS_CONVERSA.falhou)
  } catch (err) {
    if (err instanceof ErroConversa) throw err
    if (typeof navigator !== "undefined" && navigator.onLine === false) throw new ErroConversa(AVISOS_CONVERSA.semRede)
    throw new ErroConversa(controle.signal.aborted ? AVISOS_CONVERSA.demorou : AVISOS_CONVERSA.falhou)
  } finally {
    window.clearTimeout(relogio)
  }
}
