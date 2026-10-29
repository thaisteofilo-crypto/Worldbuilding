"use client"

/*
 * "Conversar sobre este texto": flutuante + painel de conversa na leitura.
 * Mobile: sheet da base. Desktop (≥ 992px): painel lateral. Foco preso, Esc
 * fecha e devolve o foco (Radix Dialog), respostas em aria-live.
 * Envia a pergunta, a obra e o trecho (seleção, ou o que está na tela) para
 * /api/koru-chat, que responde em streaming com base na bíblia e no trecho.
 * A pilha flutuante já sobe acima do mini-player (--player-h).
 */

import * as React from "react"
import { ChatCircleTextIcon, PaperPlaneRightIcon } from "@phosphor-icons/react"

import { FloatingButton } from "@/components/ui/floating-button"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { useDesktop } from "@/components/audio/use-desktop"
import { cn } from "@/lib/utils"

interface Mensagem {
  role: "user" | "assistant"
  content: string
}

interface ChatLeituraProps {
  slug: string
  titulo: string
  /** Tipo da obra: livro, contos ou biblia. */
  secao: string
  /**
   * Onde mora o gatilho. "painel" (padrão na leitura): botão de texto dentro
   * do painel do Sumário, como A−/A+ e Topo (LEI-05: 0 chats flutuantes).
   * "flutuante": o círculo da pilha flutuante.
   */
  gatilho?: "painel" | "flutuante"
  /** Já nasce aberto (PERF-03: o gatilho leve de chat-tardio.tsx foi tocado). */
  abertoInicial?: boolean
}

const INDISPONIVEL = "A conversa volta em instantes."
const FALHOU = "O mundo não respondeu agora. Tente de novo em instantes."
const TEMPO_LIMITE_MS = 30_000
const MAX_TRECHO = 3000

/** Seleção dentro do texto; sem seleção, os parágrafos visíveis na tela. */
function capturarTrecho(): string {
  const corpo = document.querySelector<HTMLElement>('[data-slot="leitura-corpo"]')
  if (!corpo) return ""
  const sel = window.getSelection()?.toString().trim()
  if (sel) return sel.slice(0, MAX_TRECHO)
  const altura = window.innerHeight
  let texto = ""
  for (const p of corpo.querySelectorAll("p")) {
    const r = p.getBoundingClientRect()
    if (r.bottom < 0 || r.top > altura) continue
    texto += (texto ? "\n\n" : "") + (p.textContent ?? "")
    if (texto.length >= MAX_TRECHO) break
  }
  return texto.slice(0, MAX_TRECHO)
}

async function lerStream(res: Response, aoReceber: (t: string) => void): Promise<boolean> {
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
          const ev = JSON.parse(carga) as { delta?: string; error?: string }
          if (ev.error) return recebeu
          if (ev.delta) {
            recebeu = true
            aoReceber(ev.delta)
          }
        } catch {
          /* pedaço incompleto */
        }
      }
    }
  }
  return recebeu
}

export function ChatLeitura({ slug, titulo, secao, gatilho = "painel", abertoInicial = false }: ChatLeituraProps) {
  const desktop = useDesktop()
  const [aberto, setAberto] = React.useState(abertoInicial)
  const [conversa, setConversa] = React.useState<Mensagem[]>([])
  const [texto, setTexto] = React.useState("")
  const [enviando, setEnviando] = React.useState(false)
  const [aviso, setAviso] = React.useState<string | null>(null)
  const trecho = React.useRef("")
  const fim = React.useRef<HTMLDivElement>(null)

  function aoMudar(v: boolean) {
    if (v) trecho.current = capturarTrecho()
    setAberto(v)
  }

  React.useEffect(() => {
    if (abertoInicial) trecho.current = capturarTrecho()
    // Só na montagem: aberto pelo gatilho leve antes de este módulo chegar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  React.useEffect(() => {
    fim.current?.scrollIntoView({ block: "end" })
  }, [conversa])

  async function enviar(e: React.FormEvent) {
    e.preventDefault()
    const pergunta = texto.trim()
    if (!pergunta || enviando) return
    const historico: Mensagem[] = [...conversa, { role: "user", content: pergunta }]
    setConversa(historico)
    setTexto("")
    setAviso(null)
    setEnviando(true)
    const controle = new AbortController()
    const relogio = window.setTimeout(() => controle.abort(), TEMPO_LIMITE_MS)
    try {
      const res = await fetch("/api/koru-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: historico, contexto: { slug, titulo, secao, trecho: trecho.current } }),
        signal: controle.signal,
      })
      if (res.status === 503) throw new Error(INDISPONIVEL)
      if (res.status === 429) throw new Error("Muitas perguntas seguidas. Espere alguns minutos.")
      if (!res.ok) throw new Error(FALHOU)
      if ((res.headers.get("content-type") ?? "").includes("application/json")) {
        const d = (await res.json()) as { reply?: string }
        if (!d.reply) throw new Error(FALHOU)
        setConversa((c) => [...c, { role: "assistant", content: d.reply! }])
        return
      }
      setConversa((c) => [...c, { role: "assistant", content: "" }])
      const ok = await lerStream(res, (p) =>
        setConversa((c) => {
          const copia = [...c]
          const ult = copia[copia.length - 1]
          copia[copia.length - 1] = { ...ult, content: ult.content + p }
          return copia
        })
      )
      if (!ok) throw new Error(FALHOU)
    } catch (err) {
      setConversa((c) => c.filter((_, i) => i < historico.length - 1))
      setTexto(pergunta)
      setAviso(err instanceof Error && err.message ? err.message : FALHOU)
    } finally {
      window.clearTimeout(relogio)
      setEnviando(false)
    }
  }

  return (
    <Sheet open={aberto} onOpenChange={aoMudar}>
      <SheetTrigger asChild>
        {gatilho === "flutuante" ? (
          <FloatingButton label="Conversar sobre este texto" data-slot="abrir-chat">
            <ChatCircleTextIcon aria-hidden="true" />
          </FloatingButton>
        ) : (
          <button
            type="button"
            data-slot="abrir-chat"
            className="inline-flex min-h-11 items-center gap-2 px-1 text-left font-sans text-ui underline underline-offset-4"
          >
            <ChatCircleTextIcon aria-hidden="true" className="size-5 shrink-0" />
            Conversar sobre este texto
          </button>
        )}
      </SheetTrigger>
      <SheetContent
        side={desktop ? "right" : "bottom"}
        rotuloFechar="Fechar a conversa"
        className={cn("gap-0 p-0", desktop ? "w-[min(90vw,26rem)]" : "h-[80dvh]")}
      >
        <SheetHeader className="pb-3">
          <SheetTitle className="font-serif text-[1.125rem] leading-[1.1875rem] tracking-[0.22em]">Conversar</SheetTitle>
          <SheetDescription className="truncate">Sobre: {titulo}</SheetDescription>
        </SheetHeader>
        <div
          role="log"
          aria-live="polite"
          aria-label="Conversa"
          className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-[18px] py-3"
        >
          {conversa.length === 0 && (
            <p className="font-serif text-read">
              Pergunte sobre o que está lendo. Se você selecionar um trecho antes de abrir, a conversa parte dele.
            </p>
          )}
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
                  <p className="font-sans text-ui">Procurando no texto…</p>
                )}
              </div>
            )
          )}
          <div ref={fim} />
        </div>
        <form onSubmit={enviar} className="flex flex-col gap-2 border-t border-mist-200 px-[18px] pb-1 pt-3">
          {aviso && (
            <p role="alert" className="font-sans text-ui">
              {aviso}
            </p>
          )}
          <div className="flex gap-2">
            <input
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              aria-label="Sua pergunta"
              placeholder="Pergunte sobre este texto"
              autoComplete="off"
              enterKeyHint="send"
              maxLength={500}
              disabled={enviando}
              className="h-12 min-w-0 flex-1 rounded-sm border border-ink bg-paper px-3 font-sans text-base text-ink placeholder:text-ink disabled:border-dashed disabled:bg-mist-100"
            />
            <button
              type="submit"
              disabled={enviando || !texto.trim()}
              aria-label="Enviar pergunta"
              className="inline-flex size-12 shrink-0 items-center justify-center rounded-full border border-ink bg-mist-100 text-ink hover:bg-mist-200 disabled:cursor-default disabled:border-dashed disabled:bg-paper disabled:hover:bg-paper"
            >
              <PaperPlaneRightIcon aria-hidden="true" className="size-5" />
            </button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  )
}
