/* Troca o fetch da janela enquanto a story está aberta (não é uma story).
 * Serve para mostrar carregando, erro, vazio e resposta sem as APIs reais.
 * Uso: `beforeEach: comFetch("erro")` (o Storybook desfaz ao sair). */

export type Resposta = "nunca" | "erro" | { json: unknown } | { atraso: number; json: unknown }

function responder(r: Resposta): Promise<Response> {
  if (r === "nunca") return new Promise(() => {})
  if (r === "erro") return Promise.resolve(new Response("{}", { status: 503 }))
  const corpo = new Response(JSON.stringify(r.json), { headers: { "content-type": "application/json" } })
  const atraso = "atraso" in r ? r.atraso : 0
  return new Promise((ok) => setTimeout(() => ok(corpo), atraso))
}

/** Só intercepta /api/; o resto vai para a rede. Devolve a limpeza. */
export function comFetch(r: Resposta) {
  return () => {
    const original = window.fetch
    const real = original.bind(window)
    window.fetch = ((entrada: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof entrada === "string" ? entrada : entrada instanceof URL ? entrada.href : entrada.url
      return url.includes("/api/") ? responder(r) : real(entrada, init)
    }) as typeof fetch
    return () => {
      window.fetch = original
    }
  }
}
