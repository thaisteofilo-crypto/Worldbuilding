"use client"

/*
 * Página /conversar (dez/26, ref. da autora): app de conversa com Korú.
 *
 * - Barra lateral (≥ 768px): "Nova conversa" e o histórico DESTA pessoa,
 *   guardado no aparelho (lib/chat/historico-conversas.ts), agrupado em
 *   "Hoje", "Últimos 7 dias" e "Mais antigas". Título = a 1ª pergunta;
 *   tocar reabre a conversa. No celular, a barra vira gaveta (Sheet à
 *   esquerda) aberta pelo botão "Histórico".
 * - Cada item tem um menu "⋯" (sempre visível no celular; no desktop, no
 *   hover/foco) com Arquivar e Apagar. Arquivadas saem dos grupos por data
 *   e ficam em "Arquivadas (N)", recolhível, no fim da lista (Desarquivar e
 *   Apagar). Apagar pede confirmação; se era a conversa aberta, volta à
 *   tela vazia. Nada disso enquanto uma resposta está chegando. Mandar uma
 *   nova pergunta numa conversa arquivada a traz de volta aos grupos.
 * - Estado vazio: orbe lilás/azul-frio, saudação em 2 linhas e o campo
 *   centrado, com um brilho bem sutil atrás (sem sombra pesada).
 * - Conversa: pergunta à direita em balão de tinta, resposta à esquerda em
 *   texto direto, sem caixa (pedido da autora); o campo fica preso embaixo.
 * - `perguntaInicial` (?pergunta=…, vinda do campo da hero): enviada uma vez
 *   ao abrir; o parâmetro sai da URL para recarregar não perguntar de novo.
 *
 * A conversa vai para /api/koru-chat por lib/chat/conversa-api.ts (mesma
 * leitura de stream e mesmos avisos de erro/tempo-limite do resto do site).
 * O círculo flutuante não aparece aqui (chat-global.tsx).
 */

import * as React from "react"
import {
  ArchiveIcon,
  CaretDownIcon,
  ClockCounterClockwiseIcon,
  DotsThreeIcon,
  PlusIcon,
  TrashIcon,
  TrayArrowUpIcon,
} from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { CampoConversa } from "@/components/conversa/campo-conversa"
import { TextoGradual } from "@/components/conversa/texto-gradual"
import { EsperaChat } from "@/components/chat/espera-chat"
import { sugestoesPara } from "@/components/chat/sugestoes"
import { ErroConversa, AVISOS_CONVERSA, pedirResposta, type MensagemConversa } from "@/lib/chat/conversa-api"
import {
  agruparPorData,
  apagarConversa,
  arquivarConversa,
  conversasArquivadas,
  desarquivarConversa,
  guardarConversa,
  lerConversas,
  novoIdConversa,
  type ConversaGuardada,
} from "@/lib/chat/historico-conversas"
import { semViuva } from "@/lib/sem-viuva"
import { MascoteKoru } from "@/components/home/mascote-koru"
import { cn } from "@/lib/utils"

import styles from "./pagina-conversa.module.css"

const VAZIO = "Escreva sua pergunta antes de enviar."
const SAUDACAO = ["Converse com Korú"] as const
const NOTA = "As respostas vêm da Bíblia do Mundo. Suas conversas ficam guardadas neste aparelho."

/** Altura útil abaixo do cabeçalho fixo (16px de folga em cima e embaixo). */
const ALTURA_UTIL = "h-[calc(100svh-var(--header-h)-32px)]"

export function PaginaConversa({ perguntaInicial }: { perguntaInicial?: string }) {
  const [conversas, setConversas] = React.useState<ConversaGuardada[]>([])
  const conversasRef = React.useRef(conversas)
  conversasRef.current = conversas
  const [idAtual, setIdAtual] = React.useState<string | null>(null)
  const [mensagens, setMensagens] = React.useState<MensagemConversa[]>([])
  const [texto, setTexto] = React.useState("")
  const [enviando, setEnviando] = React.useState(false)
  const [aviso, setAviso] = React.useState<string | null>(null)
  const [gaveta, setGaveta] = React.useState(false)
  const campo = React.useRef<HTMLTextAreaElement>(null)
  const fim = React.useRef<HTMLDivElement>(null)
  const idAviso = React.useId()
  /** Índice da resposta pedida nesta visita (aparece palavra por palavra); as do histórico aparecem inteiras. */
  const respostaNova = React.useRef(-1)

  // O histórico mora no aparelho: lido depois da hidratação.
  React.useEffect(() => setConversas(lerConversas()), [])

  async function enviar(bruta: string) {
    const pergunta = bruta.trim()
    if (enviando) return
    if (!pergunta) {
      setAviso(VAZIO)
      campo.current?.focus()
      return
    }
    const anteriores = mensagens
    const idAnterior = idAtual
    const id = idAtual ?? novoIdConversa()
    const historico: MensagemConversa[] = [...anteriores, { role: "user", content: pergunta }]
    setIdAtual(id)
    setMensagens(historico)
    setTexto("")
    setAviso(null)
    setEnviando(true)
    respostaNova.current = historico.length
    let resposta = ""
    try {
      await pedirResposta(historico, {
        aoReceber: (pedaco) => {
          resposta += pedaco
          setMensagens([...historico, { role: "assistant", content: resposta }])
        },
      })
      const final: MensagemConversa[] = [...historico, { role: "assistant", content: resposta }]
      const agora = Date.now()
      const antes = conversasRef.current.find((c) => c.id === id)
      setConversas(
        guardarConversa(
          {
            id,
            titulo: antes?.titulo ?? final[0].content,
            criadaEm: antes?.criadaEm ?? agora,
            atualizadaEm: agora,
            mensagens: final,
          },
          conversasRef.current
        )
      )
    } catch (err) {
      // A pergunta volta ao campo; a conversa fica como estava.
      setMensagens(anteriores)
      setIdAtual(idAnterior)
      setTexto(pergunta)
      setAviso(err instanceof ErroConversa ? err.message : AVISOS_CONVERSA.falhou)
    } finally {
      setEnviando(false)
    }
  }

  // Pergunta vinda da home: sai uma vez só (o ref segura o duplo efeito do StrictMode).
  const inicialFeita = React.useRef(false)
  React.useEffect(() => {
    const inicial = perguntaInicial?.trim()
    if (!inicial || inicialFeita.current) return
    inicialFeita.current = true
    const url = new URL(window.location.href)
    url.searchParams.delete("pergunta")
    window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash)
    void enviar(inicial)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [perguntaInicial])

  const vazio = mensagens.length === 0

  // A conversa assenta junto do campo preso embaixo.
  React.useEffect(() => {
    if (!vazio) fim.current?.scrollIntoView({ block: "end" })
  }, [mensagens, enviando, vazio])

  function novaConversa() {
    if (enviando) return
    setIdAtual(null)
    setMensagens([])
    setTexto("")
    setAviso(null)
    setGaveta(false)
    window.scrollTo({ top: 0 })
    requestAnimationFrame(() => campo.current?.focus())
  }

  function arquivar(c: ConversaGuardada) {
    if (enviando) return
    setConversas(arquivarConversa(c.id, conversasRef.current))
  }

  function desarquivar(c: ConversaGuardada) {
    if (enviando) return
    setConversas(desarquivarConversa(c.id, conversasRef.current))
  }

  function apagar(c: ConversaGuardada) {
    if (enviando) return
    setConversas(apagarConversa(c.id, conversasRef.current))
    if (c.id === idAtual) {
      // A conversa aberta sumiu: volta à tela vazia (nova conversa).
      setIdAtual(null)
      setMensagens([])
      setTexto("")
      setAviso(null)
    }
  }

  function abrir(c: ConversaGuardada) {
    if (enviando) return
    setIdAtual(c.id)
    setMensagens(c.mensagens)
    setTexto("")
    setAviso(null)
    setGaveta(false)
  }

  const historico = (
    <Historico
      conversas={conversas}
      idAtual={idAtual}
      ocupado={enviando}
      aoAbrir={abrir}
      aoNova={novaConversa}
      aoArquivar={arquivar}
      aoDesarquivar={desarquivar}
      aoApagar={apagar}
    />
  )

  const avisoEl = aviso && (
    <div role="alert" id={idAviso} className="flex flex-col items-start gap-2 rounded-[14px] border border-mist-200 bg-cartao px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="font-sans text-ui text-pretty">{semViuva(aviso)}</p>
      {aviso !== VAZIO && (
        <Button type="button" variant="secundaria" size="compacto" className="shrink-0" onClick={() => enviar(texto)}>
          Tentar de novo
        </Button>
      )}
    </div>
  )

  const campoEl = (sugestoes: readonly string[], alturaCampo: string) => (
    <CampoConversa
      texto={texto}
      aoMudarTexto={(v) => {
        setTexto(v)
        if (aviso === VAZIO && v.trim()) setAviso(null)
      }}
      aoEnviar={enviar}
      sugestoes={sugestoes}
      ocupado={enviando}
      campoRef={campo}
      alturaCampo={alturaCampo}
      erroId={aviso ? idAviso : undefined}
      className="relative z-10 w-full text-left"
    />
  )

  return (
    <div data-slot="pagina-conversa" className="site-container py-4">
      <div className="grid gap-4 md:grid-cols-[16.5rem_minmax(0,1fr)] md:gap-5">
        {/* Barra lateral (≥ 768px). */}
        <aside
          aria-label="Suas conversas"
          className={cn(
            "sticky top-[calc(var(--header-h)+16px)] hidden flex-col overflow-hidden rounded-lg bg-mist-50 md:flex",
            ALTURA_UTIL
          )}
        >
          {historico}
        </aside>

        <section
          aria-label="Conversa"
          className="relative flex min-h-[calc(100svh-var(--header-h)-32px)] min-w-0 flex-col rounded-lg border border-mist-200 bg-paper"
        >
          {/* Celular: o histórico abre em gaveta. */}
          <div className="flex items-center justify-between gap-2 p-1.5 md:hidden">
            <Sheet open={gaveta} onOpenChange={setGaveta}>
              <SheetTrigger className="press inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-3 font-sans text-ui text-ink hover:bg-mist-100 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ink">
                <ClockCounterClockwiseIcon aria-hidden="true" className="size-5" />
                Histórico
              </SheetTrigger>
              <SheetContent side="left" rotuloFechar="Fechar o histórico" className="gap-0 bg-mist-50 pb-[max(18px,env(safe-area-inset-bottom))]">
                <SheetHeader className="pb-1">
                  <SheetTitle className="font-display text-leitura-sub font-light">Suas conversas</SheetTitle>
                  <SheetDescription className="font-sans text-ui text-ink-muted">Guardadas neste aparelho.</SheetDescription>
                </SheetHeader>
                {historico}
              </SheetContent>
            </Sheet>
            <button
              type="button"
              onClick={novaConversa}
              disabled={enviando}
              className="press inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-3 font-sans text-ui text-ink hover:bg-mist-100 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ink disabled:cursor-default disabled:opacity-60"
            >
              <PlusIcon aria-hidden="true" className="size-5" />
              Nova conversa
            </button>
          </div>

          {vazio ? (
            <div className="relative isolate flex flex-1 flex-col items-center justify-center overflow-hidden rounded-b-lg px-3 pb-10 pt-6 text-center sm:px-6 md:rounded-lg md:pt-10">
              {/* Tela vazia completa (dez/26): só o mascote de Korú, sem fundo ASCII (removido a pedido da autora). */}
              <MascoteKoru />
              <h1 className="mt-4 font-display text-leitura-secao font-light text-balance">
                {SAUDACAO[0]}
              </h1>
              <div className="relative mt-8 flex w-full max-w-[42rem] flex-col gap-3 md:mt-10">
                <span aria-hidden="true" className={styles.brilho} />
                {avisoEl && <div className="relative z-10 text-left">{avisoEl}</div>}
                {campoEl(sugestoesPara("/conversar").slice(0, 3), "min-h-24 md:min-h-28")}
                <p className="relative z-10 font-sans text-sm text-ink-muted text-balance">{semViuva(NOTA)}</p>
              </div>
            </div>
          ) : (
            <>
              <h1 className="sr-only">{SAUDACAO[0]}</h1>
              <div aria-live="polite" className="mx-auto flex w-full max-w-[48rem] flex-1 flex-col gap-4 px-3 pb-4 pt-4 sm:px-6 md:pt-8">
                {mensagens.map((m, i) =>
                  m.role === "user" ? (
                    <p
                      key={i}
                      className="max-w-[85%] self-end whitespace-pre-wrap break-words rounded-[18px] rounded-br-md bg-ink px-4 py-2.5 font-sans text-ui text-paper text-pretty"
                    >
                      {m.content}
                    </p>
                  ) : (
                    <div
                      key={i}
                      className="flex max-w-[92%] flex-col gap-3 self-start font-sans text-ui leading-relaxed text-ink text-pretty"
                    >
                      {/* A resposta que está chegando aparece palavra por palavra. */}
                      <TextoGradual texto={m.content} gradual={i === respostaNova.current} />

                    </div>
                  )
                )}
                {enviando && mensagens[mensagens.length - 1]?.role === "user" && (
                  <p role="status" className="self-start font-sans text-ui">
                    <EsperaChat global rotulo="Procurando a resposta" />
                  </p>
                )}
                <div ref={fim} className="scroll-mb-48" />
              </div>
              {/* Campo preso embaixo; a conversa some sob ele num degradê de papel. */}
              <div className="sticky bottom-0 z-10 rounded-b-lg bg-linear-to-t from-paper from-70% to-transparent px-3 pb-3 pt-6 sm:px-6 sm:pb-4">
                <div className="relative mx-auto flex w-full max-w-[48rem] flex-col gap-2">
                  {avisoEl}
                  {campoEl([], "min-h-14")}
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  )
}

const APAGAR = {
  titulo: "Apagar esta conversa?",
  descricao: "Ela sai deste aparelho e não dá para recuperar.",
} as const

function Historico({
  conversas,
  idAtual,
  ocupado,
  aoAbrir,
  aoNova,
  aoArquivar,
  aoDesarquivar,
  aoApagar,
}: {
  conversas: ConversaGuardada[]
  idAtual: string | null
  ocupado: boolean
  aoAbrir: (c: ConversaGuardada) => void
  aoNova: () => void
  aoArquivar: (c: ConversaGuardada) => void
  aoDesarquivar: (c: ConversaGuardada) => void
  aoApagar: (c: ConversaGuardada) => void
}) {
  const grupos = agruparPorData(conversas)
  const arquivadas = conversasArquivadas(conversas)
  const [paraApagar, setParaApagar] = React.useState<ConversaGuardada | null>(null)
  const [verArquivadas, setVerArquivadas] = React.useState(false)

  const item = (c: ConversaGuardada, arquivada: boolean) => (
    <ItemHistorico
      key={c.id}
      conversa={c}
      atual={c.id === idAtual}
      ocupado={ocupado}
      arquivada={arquivada}
      aoAbrir={aoAbrir}
      aoArquivar={aoArquivar}
      aoDesarquivar={aoDesarquivar}
      aoPedirApagar={setParaApagar}
    />
  )

  return (
    <div data-slot="historico-conversas" className="flex min-h-0 flex-1 flex-col gap-4 p-3">
      <Button type="button" size="compacto" onClick={aoNova} disabled={ocupado} className="w-full justify-center">
        <PlusIcon aria-hidden="true" weight="bold" />
        Nova conversa
      </Button>
      <div className="-mx-1 flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-1 pb-2">
        {grupos.length === 0 && arquivadas.length === 0 ? (
          <p className="px-2 font-sans text-sm text-ink-muted text-pretty">{semViuva("Suas conversas aparecem aqui.")}</p>
        ) : (
          grupos.map((g) => (
            <section key={g.rotulo} aria-label={g.rotulo} className="flex flex-col gap-0.5">
              <h2 className="px-2 pb-1 font-sans text-caption uppercase text-ink-muted">{g.rotulo}</h2>
              <ul className="flex flex-col gap-0.5">{g.itens.map((c) => item(c, false))}</ul>
            </section>
          ))
        )}
        {arquivadas.length > 0 && (
          <Collapsible open={verArquivadas} onOpenChange={setVerArquivadas} asChild>
            <section aria-label="Arquivadas" className="mt-auto flex flex-col gap-0.5 border-t border-mist-200 pt-3">
              <h2 className="font-sans text-caption uppercase text-ink-muted">
                <CollapsibleTrigger className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-[12px] px-2 uppercase text-ink-muted transition-colors hover:bg-mist-100 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ink">
                  Arquivadas ({arquivadas.length})
                  <CaretDownIcon
                    aria-hidden="true"
                    className={cn("size-4 transition-transform", verArquivadas && "rotate-180")}
                  />
                </CollapsibleTrigger>
              </h2>
              <CollapsibleContent>
                <ul className="flex flex-col gap-0.5">{arquivadas.map((c) => item(c, true))}</ul>
              </CollapsibleContent>
            </section>
          </Collapsible>
        )}
      </div>

      <AlertDialog open={paraApagar !== null} onOpenChange={(v) => !v && setParaApagar(null)}>
        <AlertDialogContent size="sm">
          <AlertDialogHeader>
            <AlertDialogTitle>{APAGAR.titulo}</AlertDialogTitle>
            <AlertDialogDescription className="text-pretty">{semViuva(APAGAR.descricao)}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (paraApagar) aoApagar(paraApagar)
                setParaApagar(null)
              }}
            >
              Apagar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

function ItemHistorico({
  conversa: c,
  atual,
  ocupado,
  arquivada,
  aoAbrir,
  aoArquivar,
  aoDesarquivar,
  aoPedirApagar,
}: {
  conversa: ConversaGuardada
  atual: boolean
  ocupado: boolean
  arquivada: boolean
  aoAbrir: (c: ConversaGuardada) => void
  aoArquivar: (c: ConversaGuardada) => void
  aoDesarquivar: (c: ConversaGuardada) => void
  aoPedirApagar: (c: ConversaGuardada) => void
}) {
  return (
    <li
      className={cn(
        "group/item flex items-center rounded-[12px] transition-colors hover:bg-mist-100 has-[[data-state=open]]:bg-mist-100",
        atual && "bg-mist-100"
      )}
    >
      <button
        type="button"
        onClick={() => aoAbrir(c)}
        aria-current={atual ? "true" : undefined}
        disabled={ocupado && !atual}
        title={c.titulo}
        className="flex min-h-11 min-w-0 flex-1 cursor-pointer items-center rounded-[12px] pl-2 text-left font-sans text-ui text-ink focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ink disabled:cursor-default disabled:opacity-60"
      >
        <span className="truncate">{c.titulo}</span>
      </button>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger
          disabled={ocupado}
          aria-label={`Ações da conversa ${c.titulo}`}
          className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-ink-muted transition-colors hover:text-ink focus-visible:text-ink focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ink disabled:cursor-default data-[state=open]:text-ink md:text-transparent md:group-hover/item:text-ink-muted md:group-focus-within/item:text-ink-muted md:hover:text-ink md:focus-visible:text-ink md:data-[state=open]:text-ink"
        >
          <DotsThreeIcon aria-hidden="true" weight="bold" className="size-5" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-40">
          {arquivada ? (
            <DropdownMenuItem onSelect={() => aoDesarquivar(c)}>
              <TrayArrowUpIcon aria-hidden="true" />
              Desarquivar
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem onSelect={() => aoArquivar(c)}>
              <ArchiveIcon aria-hidden="true" />
              Arquivar
            </DropdownMenuItem>
          )}
          <DropdownMenuItem variant="destructive" onSelect={() => aoPedirApagar(c)}>
            <TrashIcon aria-hidden="true" />
            Apagar
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </li>
  )
}
