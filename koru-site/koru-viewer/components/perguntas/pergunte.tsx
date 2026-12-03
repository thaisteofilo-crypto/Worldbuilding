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
import { Reticencias } from "@/components/leitura/reticencias"

interface Mensagem {
  role: "user" | "assistant"
  content: string
}

/* MUN-05, HEU-01, HEU-02: a espera nunca é infinita. Cada estado diz o que
 * aconteceu e a próxima ação; a pergunta volta ao campo para "Tentar de novo". */
const FALHOU = "Não foi possível responder agora. Sua pergunta continua no campo."
const DEMOROU = "A resposta demorou demais. Sua pergunta continua no campo."
/** HEU-12: enviar com o campo vazio não some em silêncio; a mensagem fica ligada ao campo. */
const VAZIO = "Escreva sua pergunta antes de enviar."
const SEM_REDE = "Você está sem conexão. Quando a internet voltar, é só tentar de novo."
/** Mundo fora do ar (modo offline): a pergunta foi guardada e volta ao campo. */
const SILENCIO =
  "O mundo está em silêncio agora. Sua pergunta ficou guardada e continua no campo: tente de novo em alguns minutos."
/** Depois de 6 s sem resposta, a espera ganha uma segunda frase. */
const LENTO_MS = 6_000
/** Sem resposta completa em 15 s, a espera vira erro com "Tentar de novo". */
const TEMPO_LIMITE_MS = 15_000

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
  const [vazio, setVazio] = React.useState(false)
  const campoRef = React.useRef<HTMLInputElement>(null)
  const [lento, setLento] = React.useState(false)
  const idCampo = React.useId()
  const formRef = React.useRef<HTMLFormElement>(null)

  async function enviar(e: React.FormEvent) {
    e.preventDefault()
    const pergunta = texto.trim()
    if (enviando) return
    if (!pergunta) {
      setVazio(true)
      campoRef.current?.focus()
      return
    }
    setVazio(false)
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      setErro(SEM_REDE)
      return
    }
    const historico: Mensagem[] = [...conversa, { role: "user", content: pergunta }]
    setConversa(historico)
    setTexto("")
    setErro(null)
    setEnviando(true)
    const controle = new AbortController()
    const relogio = window.setTimeout(() => controle.abort(), TEMPO_LIMITE_MS)
    const aviso = window.setTimeout(() => setLento(true), LENTO_MS)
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
        const dados = (await res.json()) as { reply?: string; id?: string }
        if (!dados.reply) throw new Error()
        // MUN-05: o modo offline guarda a pergunta mas não responde. Vira
        // estado com "Tentar de novo", não uma resposta do mundo.
        if (dados.id?.startsWith("offline-")) {
          setConversa(conversa)
          setTexto(pergunta)
          setErro(SILENCIO)
          return
        }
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
      const semRede = typeof navigator !== "undefined" && navigator.onLine === false
      setErro(semRede ? SEM_REDE : controle.signal.aborted ? DEMOROU : FALHOU)
    } finally {
      window.clearTimeout(relogio)
      window.clearTimeout(aviso)
      setLento(false)
      setEnviando(false)
    }
  }

  const respondeu = conversa.some((m) => m.role === "assistant" && m.content)

  return (
    <div data-slot="pergunte" id="pergunte" className="flex scroll-mt-[calc(var(--header-h)+24px)] flex-col gap-4">
      <form ref={formRef} onSubmit={enviar} className="flex flex-col gap-2">
        {/* HIE-01: rótulo do campo na faixa de interface (text-ui), sem um 4º tamanho na 1ª dobra. */}
        <Label htmlFor={idCampo}>Pergunte ao mundo</Label>
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <Input
            ref={campoRef}
            id={idCampo}
            value={texto}
            onChange={(e) => {
              setTexto(e.target.value)
              if (vazio && e.target.value.trim()) setVazio(false)
            }}
            placeholder="Do que é feito o Bomi Veh?"
            autoComplete="off"
            enterKeyHint="send"
            maxLength={500}
            disabled={enviando}
            erro={vazio ? VAZIO : erro}
            className="h-12 sm:flex-1"
          />
          <Button type="submit" carregando={enviando} className="w-full sm:w-auto">
            Enviar pergunta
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
              <p key={i} className="font-serif text-leitura-lede">
                {m.content}
              </p>
            ) : (
              <div key={i} className="flex flex-col gap-[0.75lh] font-serif text-leitura">
                {m.content ? (
                  m.content
                    .split(/\n{2,}/)
                    .filter(Boolean)
                    .map((p, j) => <p key={j}>{p.replace(/\*\*([^*]+)\*\*/g, "$1")}</p>)
                ) : (
                  <Espera lento={lento} />
                )}
              </div>
            )
          )}
          {/* Antes do 1º pedaço da resposta: espera dita em palavras, não só no botão. */}
          {enviando && conversa[conversa.length - 1]?.role === "user" && <Espera lento={lento} />}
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

/* Espera dita em palavras (HEU-02) e mostrada por forma (IDV-03): o texto
 * fica inteiro, só as reticências ondulam (paradas sob movimento reduzido).
 * Depois de 6 s, avisa que ainda está buscando. */
function Espera({ lento }: { lento: boolean }) {
  return (
    <div role="status" className="flex flex-col gap-1">
      <p className="font-serif text-leitura">
        Procurando a resposta
        <Reticencias />
      </p>
      {lento && <p className="font-sans text-ui">Ainda buscando. Se passar de alguns segundos, você poderá tentar de novo.</p>}
    </div>
  )
}
