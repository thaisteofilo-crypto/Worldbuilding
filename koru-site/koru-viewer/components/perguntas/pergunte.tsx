"use client"

/*
 * "Pergunte ao mundo" (P3, MUN-05): campo único no topo de /perguntas-ao-mundo.
 * 2 toques mais a digitação (campo, Enviar; Enter também envia).
 * A resposta chega por streaming de /api/koru-chat e aparece logo abaixo.
 * A conversa fica guardada, mas só vira pública depois que a autora aprova.
 * Substitui a rota /conversar e o chat flutuante.
 */

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface Mensagem {
  role: "user" | "assistant"
  content: string
}

const FALHOU = "O mundo não respondeu agora. Tente de novo em instantes."
const DEMOROU = "O mundo demorou demais para responder. Tente de novo."
/** Sem resposta completa em 20 s, a espera vira erro com "Tentar de novo". */
export const TEMPO_LIMITE_MS = 20_000

/** Lê o corpo SSE (`data: {"delta": "…"}`) e chama `aoReceber` a cada pedaço. */
async function lerStream(res: Response, aoReceber: (texto: string) => void): Promise<boolean> {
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

export function Pergunte() {
  const [texto, setTexto] = React.useState("")
  const [conversa, setConversa] = React.useState<Mensagem[]>([])
  const [enviando, setEnviando] = React.useState(false)
  const [erro, setErro] = React.useState<string | null>(null)
  const idCampo = React.useId()
  const formRef = React.useRef<HTMLFormElement>(null)

  async function enviar(e: React.FormEvent) {
    e.preventDefault()
    const pergunta = texto.trim()
    if (!pergunta || enviando) return
    const historico: Mensagem[] = [...conversa, { role: "user", content: pergunta }]
    setConversa(historico)
    setTexto("")
    setErro(null)
    setEnviando(true)
    const controle = new AbortController()
    const relogio = window.setTimeout(() => controle.abort(), TEMPO_LIMITE_MS)
    try {
      const res = await fetch("/api/koru-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: historico }),
        signal: controle.signal,
      })
      const tipo = res.headers.get("content-type") ?? ""
      if (!res.ok) throw new Error()
      if (tipo.includes("application/json")) {
        const dados = (await res.json()) as { reply?: string }
        if (!dados.reply) throw new Error()
        setConversa((c) => [...c, { role: "assistant", content: dados.reply! }])
        return
      }
      setConversa((c) => [...c, { role: "assistant", content: "" }])
      const ok = await lerStream(res, (pedaco) =>
        setConversa((c) => {
          const copia = [...c]
          const ultima = copia[copia.length - 1]
          copia[copia.length - 1] = { ...ultima, content: ultima.content + pedaco }
          return copia
        })
      )
      if (!ok) throw new Error()
    } catch {
      // Tira a resposta vazia, devolve a pergunta ao campo para tentar de novo.
      setConversa((c) => c.filter((m, i) => !(i >= historico.length - 1)))
      setTexto(pergunta)
      setErro(controle.signal.aborted ? DEMOROU : FALHOU)
    } finally {
      window.clearTimeout(relogio)
      setEnviando(false)
    }
  }

  const respondeu = conversa.some((m) => m.role === "assistant" && m.content)

  return (
    <div data-slot="pergunte" className="flex flex-col gap-4">
      <form ref={formRef} onSubmit={enviar} className="flex flex-col gap-2">
        <Label htmlFor={idCampo} className="font-sans text-ui font-bold">
          Pergunte ao mundo
        </Label>
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <Input
            id={idCampo}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Do que é feito o Bomi Veh?"
            autoComplete="off"
            enterKeyHint="send"
            maxLength={500}
            disabled={enviando}
            erro={erro}
            className="h-12 sm:flex-1"
          />
          <Button type="submit" carregando={enviando} className="w-full sm:w-auto">
            Enviar
          </Button>
        </div>
        {/* Toda mensagem de erro traz a próxima ação (HEU-01, HEU-05). */}
        {erro && !enviando && (
          <Button
            type="button"
            variant="secundaria"
            onClick={() => formRef.current?.requestSubmit()}
            className="w-full self-start sm:w-auto"
          >
            Tentar de novo
          </Button>
        )}
      </form>

      {conversa.length > 0 && (
        <div aria-live="polite" className="flex flex-col gap-4 rounded-md border border-mist-200 bg-mist-50 px-4 py-4 sm:px-5">
          {conversa.map((m, i) =>
            m.role === "user" ? (
              <p key={i} className="font-serif text-obra font-medium">
                {m.content}
              </p>
            ) : (
              <div key={i} className="flex flex-col gap-3 font-serif text-read">
                {m.content ? (
                  m.content
                    .split(/\n{2,}/)
                    .filter(Boolean)
                    .map((p, j) => <p key={j}>{p.replace(/\*\*([^*]+)\*\*/g, "$1")}</p>)
                ) : (
                  <p>O mundo está respondendo…</p>
                )}
              </div>
            )
          )}
          {/* Antes do 1º pedaço da resposta: espera dita em palavras, não só no botão. */}
          {enviando && conversa[conversa.length - 1]?.role === "user" && (
            <p className="font-serif text-read">O mundo está respondendo…</p>
          )}
          {respondeu && !enviando && (
            <p className="border-t border-mist-200 pt-3 font-sans text-ui">
              Sua pergunta fica guardada e só aparece nesta página depois que a autora aprovar.
            </p>
          )}
        </div>
      )}
    </div>
  )
}
