"use client"

/*
 * "Conversar sobre este texto": flutuante + painel de conversa na leitura.
 * Estreito (< 768px): sheet da base. Largo (≥ 768px): janela flutuante de
 * cantos de 24px, que a leitora arrasta pelo cabeçalho para onde quiser
 * (posição no localStorage; "Mover" + setas e "Voltar ao canto" pelo
 * teclado). Foco preso, Esc fecha e devolve o foco (Radix Dialog),
 * respostas em aria-live.
 * Envia a pergunta, a obra e o trecho (seleção, ou o que está na tela) para
 * /api/koru-chat, que responde em streaming com base na bíblia e no trecho.
 * A pilha flutuante já sobe acima do mini-player (--player-h).
 *
 * Modo global (sem `titulo`): o mesmo painel vira "Conversar com a
 * história" nas telas fora da leitura (components/chat/chat-global.tsx).
 * Não manda contexto: /api/koru-chat responde pela bíblia. Com a conversa
 * vazia mostra até 3 sugestões em pílulas; `persistir` guarda a conversa no
 * sessionStorage para ela seguir a leitora entre as páginas da aba.
 *
 * R6 (UI-02, TIP-01): sugestões em pílula clara (estilo-conversa.ts); enviar é
 * a pílula de tinta; Mover e Voltar ao canto são ícones de 44px ao lado
 * do fechar. O campo é o Input, e os títulos usam o token de rótulo
 * (text-leitura-rotulo), como os outros sheets. A pergunta vai em balão à
 * direita; a conversa assenta junto do campo.
 *
 * Contraste (dez/26, "Gradiente suave" escolhido pela autora): o painel tem
 * fundo em degradê radial lilás/azul-frio (utilitário fundo-conversa); a
 * resposta vem em cartão claro, a pergunta em balão de tinta, e o campo é o
 * mesmo cartão claro e elevado do campo da hero (estilo-conversa.ts).
 */

import * as React from "react"
import { Dialog as DialogPrimitive } from "radix-ui"
import { ArrowLineDownRightIcon, ArrowsOutCardinalIcon, ArrowUpIcon, ChatCircleTextIcon, XIcon } from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import { CARTAO_CAMPO, ENTRADA, ENVIAR, PILULA } from "@/components/chat/estilo-conversa"
import { FloatingButton } from "@/components/ui/floating-button"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { useInertBackground } from "@/components/ui/use-inert-background"
import { useArrastar } from "@/components/chat/use-arrastar"
import { EsperaChat } from "@/components/chat/espera-chat"
import { BotaoDitado } from "@/components/conversa/botao-ditado"
import { useDitado } from "@/components/conversa/use-ditado"
import { cn } from "@/lib/utils"
import { lerStream } from "@/lib/chat/conversa-api"
import { TextoGradual } from "@/components/conversa/texto-gradual"

interface Mensagem {
  role: "user" | "assistant"
  content: string
}

interface ChatLeituraProps {
  /** Obra aberta. Sem `titulo`, modo global: conversa sem contexto de leitura. */
  slug?: string
  titulo?: string
  /** Tipo da obra: livro, contos ou biblia. */
  secao?: string
  /** Descrição do painel no modo global. */
  descricao?: string
  /** Perguntas prontas (pílulas) enquanto a conversa está vazia; no máximo 3. */
  sugestoes?: readonly string[]
  /** Chave do sessionStorage: a conversa sobrevive à navegação e ao recarregar. */
  persistir?: string
  /**
   * Onde mora o gatilho. "painel" (padrão na leitura): botão de texto dentro
   * do painel do Sumário, como A−/A+ e Topo (LEI-05: 0 chats flutuantes).
   * "flutuante": o círculo da pilha flutuante.
   */
  gatilho?: "painel" | "flutuante" | "nenhum"
  /** Sem gatilho próprio (R6, CTL-01: aberto por "Conversar sobre este texto" da caixa de controles). */
  aoFechar?: () => void
  /** Para onde o foco volta ao fechar quando não há gatilho (ex.: o botão da caixa de controles). */
  focoAoFechar?: () => HTMLElement | null
  /** O gatilho flutuante foi arrastado (chat global): mostra "Voltar ao canto". */
  gatilhoMovido?: boolean
  /** "Voltar ao canto" também devolve o gatilho ao canto. */
  aoVoltarAoCanto?: () => void
  /** Já nasce aberto (PERF-03: o gatilho leve de chat-tardio.tsx foi tocado). */
  abertoInicial?: boolean
  /** Pergunta enviada assim que o painel monta (campo da hero da home). */
  perguntaInicial?: string
  /** Avisa quem montou quando o painel abre ou fecha (o chat global esconde o círculo da hero). */
  aoMudarAberto?: (aberto: boolean) => void
}

const INDISPONIVEL = "A conversa está fora do ar agora. Sua pergunta continua no campo: envie de novo em instantes."
const FALHOU = "Não foi possível responder agora. Sua pergunta continua no campo: envie de novo."
const TEMPO_LIMITE_MS = 30_000
const MAX_TRECHO = 3000
const PASSO = 24
const LARGO = "(min-width: 48rem)"

function assinarLargo(f: () => void) {
  const mq = window.matchMedia(LARGO)
  mq.addEventListener("change", f)
  return () => mq.removeEventListener("change", f)
}

/** ≥ 768px: a conversa abre em janela móvel; abaixo, sheet da base. */
function useLargo(): boolean {
  return React.useSyncExternalStore(assinarLargo, () => window.matchMedia(LARGO).matches, () => false)
}
const TITULO_GLOBAL = "Conversar com a história"
const DESCRICAO_GLOBAL = "Pergunte sobre Korú, seus lugares e personagens."

function lerGuardada(chave?: string): Mensagem[] {
  if (!chave || typeof window === "undefined") return []
  try {
    const v = JSON.parse(window.sessionStorage.getItem(chave) ?? "[]") as unknown
    if (!Array.isArray(v)) return []
    return v.filter(
      (m): m is Mensagem =>
        !!m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content !== ""
    )
  } catch {
    return []
  }
}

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

export function ChatLeitura({
  slug,
  titulo,
  secao,
  descricao = DESCRICAO_GLOBAL,
  sugestoes = [],
  persistir,
  gatilho = "painel",
  gatilhoMovido = false,
  aoVoltarAoCanto,
  abertoInicial = false,
  perguntaInicial,
  aoMudarAberto,
  aoFechar,
  focoAoFechar,
}: ChatLeituraProps) {
  const global = !titulo
  const janelaLarga = useLargo()
  const [aberto, setAberto] = React.useState(abertoInicial)
  const [movendo, setMovendo] = React.useState(false)
  const { ref: refArrasto, ...janela } = useArrastar<HTMLDivElement>("janela", aberto && janelaLarga)
  const refJanela = useInertBackground<HTMLDivElement>(refArrasto)

  /** Modo "Mover": setas andam 24px (Shift: 96px); Enter termina. */
  function teclasDeMover(e: React.KeyboardEvent) {
    if (!movendo) return
    const passo = e.shiftKey ? PASSO * 4 : PASSO
    const d: Record<string, [number, number]> = {
      ArrowLeft: [-passo, 0],
      ArrowRight: [passo, 0],
      ArrowUp: [0, -passo],
      ArrowDown: [0, passo],
    }
    if (d[e.key]) {
      e.preventDefault()
      e.stopPropagation()
      janela.mover(...d[e.key])
    } else if (e.key === "Enter" && (e.target as HTMLElement).tagName !== "INPUT") {
      e.preventDefault()
      setMovendo(false)
    }
  }
  const [conversa, setConversa] = React.useState<Mensagem[]>(() => lerGuardada(persistir))
  const [texto, setTexto] = React.useState("")
  const [enviando, setEnviando] = React.useState(false)
  /** Índice da resposta pedida agora (aparece palavra por palavra); a conversa restaurada aparece inteira. */
  const respostaNova = React.useRef(-1)
  const [aviso, setAviso] = React.useState<string | null>(null)
  const trecho = React.useRef("")
  const fim = React.useRef<HTMLDivElement>(null)
  const campo = React.useRef<HTMLInputElement>(null)
  // Ditado: o mesmo do campo da hero e de /conversar (components/conversa/use-ditado.ts).
  const ditado = useDitado({ texto, aoMudarTexto: setTexto })

  function aoMudar(v: boolean) {
    if (!v) ditado.cancelar()
    if (v && !global) trecho.current = capturarTrecho()
    if (!v) setMovendo(false)
    setAberto(v)
    aoMudarAberto?.(v)
    if (!v) aoFechar?.()
  }

  // Sem gatilho, o Radix não tem para onde devolver o foco: devolve a quem abriu.
  const devolverFoco = focoAoFechar
    ? (e: Event) => {
        const alvo = focoAoFechar()
        if (!alvo) return
        e.preventDefault()
        alvo.focus()
      }
    : undefined

  React.useEffect(() => {
    if (abertoInicial && !global) trecho.current = capturarTrecho()
    // Só na montagem: aberto pelo gatilho leve antes de este módulo chegar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Pergunta vinda do campo da hero: sai uma vez só (o ref segura o duplo efeito do StrictMode).
  const enviouInicial = React.useRef(false)
  React.useEffect(() => {
    if (!perguntaInicial || enviouInicial.current) return
    enviouInicial.current = true
    void enviar(perguntaInicial)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  React.useEffect(() => {
    fim.current?.scrollIntoView({ block: "end" })
  }, [conversa])

  React.useEffect(() => {
    if (!persistir || enviando) return
    try {
      window.sessionStorage.setItem(persistir, JSON.stringify(conversa.filter((m) => m.content)))
    } catch {
      /* aba privada ou cota cheia: a conversa só vive na memória */
    }
  }, [persistir, conversa, enviando])

  async function enviar(entrada: string) {
    const pergunta = entrada.trim()
    if (!pergunta || enviando) return
    ditado.cancelar()
    const historico: Mensagem[] = [...conversa, { role: "user", content: pergunta }]
    setConversa(historico)
    setTexto("")
    setAviso(null)
    setEnviando(true)
    respostaNova.current = historico.length
    const controle = new AbortController()
    const relogio = window.setTimeout(() => controle.abort(), TEMPO_LIMITE_MS)
    try {
      const res = await fetch("/api/koru-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          global
            ? { messages: historico }
            : { messages: historico, contexto: { slug, titulo, secao, trecho: trecho.current } }
        ),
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

  const espera = global ? "Procurando na história" : "Procurando no texto"
  const voltarAoCanto = (janelaLarga && !!janela.pos) || gatilhoMovido

  const titulos = global ? (
    <>
      <SheetTitle className="text-leitura-rotulo">{TITULO_GLOBAL}</SheetTitle>
      <SheetDescription className="text-balance">{descricao}</SheetDescription>
    </>
  ) : (
    <>
      <SheetTitle className="text-leitura-rotulo">Conversar</SheetTitle>
      <SheetDescription className="truncate">Sobre: {titulo}</SheetDescription>
    </>
  )

  // Mover e Voltar ao canto: ícones discretos ao lado do fechar (alternativa de teclado ao arrasto).
  const iconeCabecalho =
    "press inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-ink hover:bg-mist-100 aria-pressed:bg-mist-200"
  const botaoMover = janelaLarga && (
    <button
      type="button"
      aria-pressed={movendo}
      aria-label="Mover a janela"
      title="Mover a janela"
      onClick={() => setMovendo((v) => !v)}
      className={iconeCabecalho}
    >
      <ArrowsOutCardinalIcon aria-hidden="true" className="size-5" />
    </button>
  )
  const botaoVoltar = voltarAoCanto && (
    <button
      type="button"
      aria-label="Voltar ao canto"
      title="Voltar ao canto"
      onClick={() => {
        janela.resetar()
        aoVoltarAoCanto?.()
        setMovendo(false)
      }}
      className={iconeCabecalho}
    >
      <ArrowLineDownRightIcon aria-hidden="true" className="size-5" />
    </button>
  )
  const avisoMover = janelaLarga && (
    <p aria-live="polite" className={movendo ? "px-[18px] pt-2 font-sans text-ui" : "sr-only"}>
      {movendo ? "Use as setas para mover. Enter ou Esc termina." : ""}
    </p>
  )

  const conteudo = (
    <>
          <div
            role="log"
            aria-live="polite"
            aria-label="Conversa"
            className="flex min-h-0 flex-1 flex-col overflow-y-auto px-5 py-4"
          >
            {/* mt-auto: a conversa assenta junto do campo, como num chat; a rolagem segue normal. */}
            <div className="mt-auto flex flex-col gap-4">
            {conversa.length === 0 && !global && (
              <p className="rounded-[18px] bg-cartao px-4 py-3 font-serif text-read text-pretty shadow-cartao">
                Pergunte sobre o que está lendo. Se você selecionar um trecho antes de abrir, a conversa parte dele.
              </p>
            )}
            {conversa.length === 0 && global && sugestoes.length > 0 && (
              <ul aria-label="Sugestões de pergunta" data-slot="sugestoes-chat" className="flex flex-col items-start gap-2">
                {sugestoes.slice(0, 3).map((s) => (
                  <li key={s} className="max-w-full">
                    <button
                      type="button"
                      disabled={enviando}
                      onClick={() => void enviar(s)}
                      className={cn(PILULA, "max-w-full shadow-cartao")}
                    >
                      {s}
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {conversa.map((m, i) =>
              m.role === "user" ? (
                <p
                  key={i}
                  data-slot="pergunta-chat"
                  className="max-w-[85%] self-end whitespace-pre-wrap break-words rounded-[18px] rounded-br-md bg-ink px-4 py-2.5 font-sans text-ui text-paper text-pretty"
                >
                  {m.content}
                </p>
              ) : (
                <div
                  key={i}
                  data-slot="resposta-chat"
                  className="flex max-w-[92%] flex-col gap-3 self-start rounded-[18px] rounded-bl-md bg-cartao px-4 py-3 text-pretty font-sans text-ui leading-relaxed text-ink shadow-cartao"
                >
                  {m.content ? (
                    // A resposta que está chegando aparece palavra por palavra.
                    <TextoGradual texto={m.content} gradual={i === respostaNova.current} />
                  ) : (
                    <p className="font-sans text-ui">
                      <EsperaChat global={global} rotulo={espera} />
                    </p>
                  )}
                </div>
              )
            )}
            {/* HEU-02, IDV-03: antes do 1º pedaço, a espera dita em palavras; só as reticências ondulam. */}
            {enviando && conversa[conversa.length - 1]?.role === "user" && (
              <p role="status" className="self-start rounded-[18px] rounded-bl-md bg-cartao px-4 py-3 font-sans text-ui shadow-cartao">
                <EsperaChat global={global} rotulo={espera} />
              </p>
            )}
            </div>
            <div ref={fim} />
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              void enviar(texto)
            }}
            className="flex flex-col gap-2 px-2 pb-2">
            {(aviso ?? ditado.erro) && (
              <p role="alert" className="rounded-[14px] bg-cartao px-3 py-2 font-sans text-ui text-pretty shadow-cartao">
                {aviso ?? ditado.erro}
              </p>
            )}
            {/* Campo em cartão claro e elevado, o mesmo do campo da hero (estilo-conversa.ts); raio 20 = 28 da janela − 8 de recuo. */}
            <div className={cn(CARTAO_CAMPO, "flex-row items-center gap-2 rounded-[20px] py-1.5 pl-4 pr-1.5 shadow-campo")}>
              <input
                ref={campo}
                value={texto}
                onChange={(e) => {
                  if (ditado.ouvindo) ditado.cancelar()
                  if (ditado.erro) ditado.limparErro()
                  setTexto(e.target.value)
                }}
                aria-label="Sua pergunta"
                placeholder={global ? "Pergunte sobre Korú…" : "Pergunte sobre este texto…"}
                autoComplete="off"
                enterKeyHint="send"
                maxLength={500}
                disabled={enviando}
                className={cn(ENTRADA, "flex-1 py-2")}
              />
              {!enviando && <BotaoDitado ditado={ditado} />}
              <button
                type="submit"
                disabled={enviando || !texto.trim()}
                aria-label="Enviar pergunta"
                className={ENVIAR}
              >
                <ArrowUpIcon aria-hidden="true" weight="bold" className="size-4" />
              </button>
            </div>
          </form>
    </>
  )

  return (
    <Sheet open={aberto} onOpenChange={aoMudar}>
      {gatilho !== "nenhum" && (
      <SheetTrigger asChild>
        {gatilho === "flutuante" ? (
          <FloatingButton
            label={global ? TITULO_GLOBAL : "Conversar sobre este texto"}
            data-slot="abrir-chat"
            className="touch-none"
          >
            <ChatCircleTextIcon aria-hidden="true" />
          </FloatingButton>
        ) : (
          <Button variant="secundaria" size="compacto" data-slot="abrir-chat">
            <ChatCircleTextIcon aria-hidden="true" className="size-5 shrink-0" />
            Conversar sobre este texto
          </Button>
        )}
      </SheetTrigger>
      )}
      {janelaLarga ? (
        // >= 768px: janela flutuante que a leitora arrasta pelo cabeçalho.
        <DialogPrimitive.Portal>
          <DialogPrimitive.Content
            ref={refJanela}
            aria-modal="true"
            data-koru-dialog=""
            data-slot="janela-chat"
            data-arrastando={janela.arrastando ? "" : undefined}
            style={janela.estilo}
            onKeyDown={teclasDeMover}
            onCloseAutoFocus={devolverFoco}
            onOpenAutoFocus={(e) => {
              // Abre pronto para digitar (antes o foco caía em "Mover").
              e.preventDefault()
              campo.current?.focus()
            }}
            onEscapeKeyDown={(e) => {
              if (!movendo) return
              e.preventDefault()
              setMovendo(false)
            }}
            className={cn(
              "fundo-conversa fixed z-50 flex origin-bottom-right flex-col overflow-hidden rounded-[28px] bg-paper text-ink shadow-janela focus-visible:outline-none",
              "right-[max(18px,env(safe-area-inset-right))] bottom-[calc(18px+env(safe-area-inset-bottom)+var(--player-h))]",
              "h-[min(32rem,calc(100dvh-36px-env(safe-area-inset-top)-env(safe-area-inset-bottom)-var(--player-h)))] w-[min(26rem,calc(100vw-36px))]"
            )}
          >
            <div
              data-slot="alca-chat"
              {...janela.alca}
              onClickCapture={janela.onClickCapture}
              className={cn(
                "flex touch-none select-none items-start gap-1 py-2.5 pl-5 pr-2",
                janela.arrastando ? "cursor-grabbing" : "cursor-grab"
              )}
            >
              <div className="flex min-w-0 flex-1 flex-col gap-1 pt-2.5 pb-1">{titulos}</div>
              <div className="flex shrink-0 items-center" data-nao-arrasta="">
                {botaoMover}
                {botaoVoltar}
                <DialogPrimitive.Close className={iconeCabecalho}>
                  <XIcon aria-hidden="true" className="size-5" />
                  <span className="sr-only">Fechar a conversa</span>
                </DialogPrimitive.Close>
              </div>
            </div>
            {avisoMover}
            {conteudo}
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      ) : (
        <SheetContent
          side="bottom"
          rotuloFechar="Fechar a conversa"
          className="fundo-conversa h-[min(80dvh,36rem)] gap-0 rounded-t-[28px] p-0 shadow-janela"
          onCloseAutoFocus={devolverFoco}
        >
          <SheetHeader className={cn("pb-1", botaoVoltar && "pr-28")}>
            {titulos}
          </SheetHeader>
          {/* Ao lado do fechar do sheet (right-2.5 top-2.5). */}
          {botaoVoltar && <div className="absolute right-14 top-2.5">{botaoVoltar}</div>}
          {conteudo}
        </SheetContent>
      )}
    </Sheet>
  )
}
