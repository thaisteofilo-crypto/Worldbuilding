"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import Link from "next/link"
import { ChartBarIcon } from "@phosphor-icons/react"

import type { EstadoEditorial, Obra } from "@/lib/contracts"
import { acaoSalvar } from "@/app/admin/_lib/acoes"
import { seguro } from "@/components/admin/acao-segura"
import { GerarPost } from "@/components/social/gerar-post"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import type { ControleEditor } from "./docs-editor/editor-de-texto"
import { AreaAudio, type AreaAudioProps } from "./area-audio"
import { LevarSubstack } from "./levar-substack"
import { PublicarControle } from "./publicar-controle"
import { ROTULO_TIPO } from "./estado"
import { paragrafosDe } from "./paragrafos"

/*
 * Página do texto (R6: ADM-11, PAR-03, PAR-04, HIE-01, FLX-02).
 * Antes Texto, Áudio e Post vinham empilhados (25–28 mil px). Agora são
 * abas: Texto | Áudio | Divulgar (com o link para as Leituras da obra).
 * Uma aba por vez; a do texto continua montada quando escondida, então
 * nada do que se digitou se perde ao trocar de aba. A aba atual fica na
 * URL (?parte=audio), para voltar direto a ela.
 * Barra presa sob o menu: as abas, o estado ("Rascunho · Salvo") e o
 * botão único de publicação (a ação primária da página). Voltar ao painel é o item "Escrever" do menu, sempre à vista
 * (sem um segundo "Voltar" para o mesmo lugar, PAR-04).
 * HEU-12: se a rede cai, o autosave vira "Não salvou" com Tentar de novo.
 */

/* Editor padrão Google Docs (ADM-05), só no admin: nenhum byte de Tiptap no leitor. */
const EditorDeTexto = dynamic(() => import("./docs-editor/editor-de-texto").then((m) => m.EditorDeTexto), {
  ssr: false,
  // HEU-11: enquanto o editor chega, um esqueleto com a forma da folha, não um retângulo vazio.
  loading: () => (
    <div aria-hidden="true" className="mx-auto flex w-full max-w-[56rem] flex-col gap-4 pt-16">
      <span className="h-11 w-full max-w-md animate-pulse rounded-full bg-mist-200 motion-reduce:animate-none" />
      {[92, 100, 86, 97, 64].map((w, i) => (
        <span key={i} className="h-4 animate-pulse rounded-full bg-mist-200 motion-reduce:animate-none" style={{ width: `${w}%` }} />
      ))}
    </div>
  ),
})

const ESPERA_MS = 2000

type Salvamento = "salvo" | "pendente" | "salvando" | "erro"

export type ParteDocumento = "texto" | "audio" | "divulgar"

const PARTES: { id: ParteDocumento; rotulo: string }[] = [
  { id: "texto", rotulo: "Texto" },
  { id: "audio", rotulo: "Áudio" },
  { id: "divulgar", rotulo: "Divulgar" },
]

export interface DocumentoProps {
  slug: string
  titulo: string
  corpo: string
  tipo: keyof typeof ROTULO_TIPO
  href: string
  estado: EstadoEditorial
  publicarEm: string | null
  canonico: boolean
  /** Obra do catálogo, para o "Gerar post" (P7). */
  obra: Obra | null
  audio: AreaAudioProps["publicada"]
  /** Veio de "Agendar": abre a barra já no agendamento. */
  abrirAgendando?: boolean
  /** Aba inicial (vem de ?parte=). */
  parte?: ParteDocumento
  /** Endereço do Substack de Conexões (lerLinksCanais), para "Levar para o Substack". */
  substack?: string | null
}

/* "Título do capítulo", "Título do conto", "Título da parte"… (gênero certo, HEU-14). */
const ROTULO_TITULO: Record<keyof typeof ROTULO_TIPO, string> = {
  capitulo: "Título do capítulo",
  epilogo: "Título do epílogo",
  conto: "Título do conto",
  biblia: "Título da parte",
  mundo: "Título da página",
}

/* Abas acessíveis (role=tablist): setas trocam de aba, Home/End vão às pontas. */
function Abas({ atual, aoTrocar }: { atual: ParteDocumento; aoTrocar: (p: ParteDocumento) => void }) {
  const refs = React.useRef<(HTMLButtonElement | null)[]>([])
  function teclas(e: React.KeyboardEvent, i: number) {
    const n = PARTES.length
    const alvo = e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowLeft" ? (i - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1
    if (alvo < 0) return
    e.preventDefault()
    aoTrocar(PARTES[alvo].id)
    refs.current[alvo]?.focus()
  }
  return (
    <div role="tablist" aria-label="Partes do texto" className="flex flex-wrap gap-2" data-slot="partes-do-texto">
        {PARTES.map((p, i) => {
          const ativa = p.id === atual
          return (
            <Button
              key={p.id}
              ref={(el) => {
                refs.current[i] = el
              }}
              type="button"
              role="tab"
              id={`aba-${p.id}`}
              aria-selected={ativa}
              aria-controls={`painel-${p.id}`}
              tabIndex={ativa ? 0 : -1}
              variant="segmentado"
              size="compacto"
              className="aria-selected:bg-mist-200 aria-selected:shadow-marcado"
              onClick={() => aoTrocar(p.id)}
              onKeyDown={(e) => teclas(e, i)}
            >
              {p.rotulo}
            </Button>
          )
        })}
    </div>
  )
}

export function Documento(props: DocumentoProps) {
  const { slug, href, canonico, obra } = props
  const [titulo, setTitulo] = React.useState(props.titulo)
  const [estado, setEstado] = React.useState(props.estado)
  const [publicarEm, setPublicarEm] = React.useState(props.publicarEm)
  const [salvamento, setSalvamento] = React.useState<Salvamento>("salvo")
  const [parte, setParte] = React.useState<ParteDocumento>(props.parte ?? "texto")
  // Uma aba aberta continua montada (um envio de áudio não para ao trocar de aba).
  const [visitadas, setVisitadas] = React.useState<ReadonlySet<ParteDocumento>>(() => new Set([props.parte ?? "texto"]))
  const corpoRef = React.useRef(props.corpo)
  const tituloRef = React.useRef(props.titulo)
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  const emVoo = React.useRef<Promise<boolean> | null>(null)
  const paragrafos = React.useMemo(() => paragrafosDe(props.corpo), [props.corpo])
  const controleEditor = React.useRef<ControleEditor | null>(null)

  const salvar = React.useCallback(async (): Promise<boolean> => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
    setSalvamento("salvando")
    const promessa = seguro(acaoSalvar(slug, tituloRef.current.trim() || "Sem título", corpoRef.current)).then((r) => {
      setSalvamento(r.ok ? "salvo" : "erro")
      if (emVoo.current === promessa) emVoo.current = null
      return r.ok
    })
    emVoo.current = promessa
    return promessa
  }, [slug])

  const agendarSalvar = React.useCallback(() => {
    setSalvamento("pendente")
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => void salvar(), ESPERA_MS)
  }, [salvar])

  /** Antes de publicar: grava o que estiver pendente. */
  const garantirSalvo = React.useCallback(async () => {
    if (timer.current || salvamento === "erro") return salvar()
    if (emVoo.current) return emVoo.current
    return true
  }, [salvar, salvamento])

  React.useEffect(() => {
    function aviso(e: BeforeUnloadEvent) {
      if (timer.current) e.preventDefault()
    }
    window.addEventListener("beforeunload", aviso)
    return () => window.removeEventListener("beforeunload", aviso)
  }, [])

  function trocarParte(p: ParteDocumento) {
    setParte(p)
    setVisitadas((v) => (v.has(p) ? v : new Set([...v, p])))
    // A aba fica na URL sem recarregar a página (voltar direto a ela depois).
    const url = new URL(window.location.href)
    if (p === "texto") url.searchParams.delete("parte")
    else url.searchParams.set("parte", p)
    url.searchParams.delete("agendar")
    window.history.replaceState(window.history.state, "", url)
  }

  const tituloAtual = titulo.trim() || "Sem título"
  const lerCorpo = React.useCallback(() => corpoRef.current, [])

  return (
    <article
      className="flex flex-col gap-8 md:gap-12"
      // A barra do editor prende logo abaixo da barra de publicação.
      style={{ ["--editor-topo-pagina" as string]: "calc(var(--header-h) + 4.25rem)" }}
    >
      {/*
        Barra presa (HIE-02: um grupo só): as abas e, ao lado, o estado e Publicar.
        Uma linha no computador; duas no celular. Fundo de papel de ponta a
        ponta sem margem negativa (sombra + clip-path).
      */}
      <div className="sticky top-[var(--header-h)] z-30 flex flex-col gap-2 border-b border-ink bg-paper py-2 shadow-[0_0_0_100vmax_var(--color-paper)] [clip-path:inset(0_-100vmax)] sm:flex-row sm:items-center sm:gap-6">
        <Abas atual={parte} aoTrocar={trocarParte} />
        <div className="flex min-h-12 min-w-0 flex-1 items-center">
        <PublicarControle
          slug={slug}
          titulo={tituloAtual}
          href={href}
          estado={estado}
          publicarEm={publicarEm}
          canonico={canonico}
          abrirAgendando={props.abrirAgendando}
          antesDeMudar={garantirSalvo}
          corpo={lerCorpo}
          substack={props.substack}
          onEstado={(e, em) => {
            setEstado(e)
            setPublicarEm(em)
          }}
          aviso={
            salvamento === "erro" ? (
              <span role="alert" className="flex items-center gap-1 text-ui">
                <span className="font-bold">Não salvou.</span>
                <Button variant="secundaria" size="compacto" onClick={() => void salvar()}>
                  Tentar de novo
                </Button>
              </span>
            ) : (
              // "Salvo" fica só no canto do editor (PAR-04: o mesmo estado num lugar só).
              <span className="text-ui text-ink-muted" aria-live="polite" data-slot="salvamento">
                {salvamento === "pendente" && "Editando…"}
                {salvamento === "salvando" && "Salvando…"}
              </span>
            )
          }
        />
        </div>
      </div>

      {/* ── Texto ── */}
      <div role="tabpanel" id="painel-texto" aria-labelledby="aba-texto" hidden={parte !== "texto"} className="flex flex-col">
        {/*
          HIE-01: o título editável É o h1 da página (o maior peso visual e o
          primeiro na leitura); os títulos do markdown descem para h2+.
          A11Y-13: o campo tem fio de baixo em ink-muted (≥ 3:1), ink no foco.
        */}
        <div className="mx-auto flex w-full max-w-[56rem] flex-col gap-2">
          <Label htmlFor="titulo" className="text-ui text-ink-muted">
            {ROTULO_TITULO[props.tipo]}
          </Label>
          {/* HEU-12: valida ao sair do campo, com a mensagem junto dele. */}
          {/* Campo que quebra linha (field-sizing): título longo nunca fica cortado no celular (RESP-01). */}
          <h1 className="m-0">
          <Textarea
            id="titulo"
            rows={1}
            validar={(v) => (v.trim() ? null : "Escreva um título para o texto.")}
            value={titulo}
            onChange={(e) => {
              const v = e.target.value.replace(/\s*\n\s*/g, " ")
              setTitulo(v)
              tituloRef.current = v
              agendarSalvar()
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") e.preventDefault()
            }}
            autoComplete="off"
            placeholder="Título"
            className="min-h-0 w-full resize-none overflow-hidden rounded-none border-x-0 border-t-0 border-ink-muted bg-transparent px-0 py-2 font-display text-title font-light [field-sizing:content] placeholder:text-ink-muted hover:border-ink focus-visible:border-ink lg:text-title-lg"
          />
          </h1>
        </div>
        <div id="parte-texto" className="mt-6 flex flex-col">
          <EditorDeTexto
            caminho={slug}
            rotulo={props.titulo}
            inicial={props.corpo}
            controle={controleEditor}
            hrefLeitura={href}
            onSalvar={(md) => {
              corpoRef.current = md
              return salvar()
            }}
          />
        </div>
      </div>

      {/* ── Áudio ── (montado na primeira vez que abre: não pesa na edição) */}
      {/* HIE-02: o título fica a 16px do conteúdo e a 32/48px da barra (razão ≤ 0,5). */}
      <div role="tabpanel" id="painel-audio" aria-labelledby="aba-audio" hidden={parte !== "audio"} className="flex flex-col gap-4">
        {visitadas.has("audio") && (
          <>
            <h1 className="font-display text-title font-light md:text-title-lg">{tituloAtual}</h1>
            <AreaAudio slug={slug} paragrafos={paragrafos} publicada={props.audio} />
          </>
        )}
      </div>

      {/* ── Divulgar: Instagram e Substack ── */}
      <div role="tabpanel" id="painel-divulgar" aria-labelledby="aba-divulgar" hidden={parte !== "divulgar"} className="flex flex-col gap-4">
        {visitadas.has("divulgar") && (
          <>
            <h1 className="font-display text-title font-light md:text-title-lg">{tituloAtual}</h1>
            <div className="flex flex-col gap-8 md:gap-12">
            {estado !== "no_ar" && (
              <p className="max-w-[56ch] text-ui">
                Este texto ainda não está no ar: quem tocar no link vai encontrar a página fechada. Publique antes de divulgar.
              </p>
            )}
            {obra && (
              <section aria-labelledby="divulgar-instagram" className="flex flex-col gap-4">
                <div className="flex flex-col gap-1">
                  <h2 id="divulgar-instagram" className="font-serif text-obra font-bold">
                    Peça para o Instagram
                  </h2>
                  <p className="max-w-[56ch] text-ui">Feed, story e prévia de link, prontos para baixar, com o link marcado para saber quem veio do Instagram.</p>
                </div>
                <div>
                  <GerarPost obra={obra} />
                </div>
              </section>
            )}
            <LevarSubstack slug={slug} href={href} titulo={tituloAtual} corpo={lerCorpo} endereco={props.substack} />
            {estado === "no_ar" && (
              <section aria-labelledby="divulgar-leituras" className="flex flex-col gap-4">
                <div className="flex flex-col gap-1">
                  <h2 id="divulgar-leituras" className="font-serif text-obra font-bold">
                    Quem leu
                  </h2>
                  <p className="max-w-[56ch] text-ui">Depois de divulgar, veja quantas leitoras abriram, chegaram ao fim e onde param.</p>
                </div>
                <div>
                  <Link href={`/admin/leitoras/${slug}`} className="inline-flex min-h-11 items-center gap-2 text-ui underline underline-offset-4">
                    <ChartBarIcon size={18} aria-hidden="true" />
                    Ver as leituras desta obra
                  </Link>
                </div>
              </section>
            )}
            </div>
          </>
        )}
      </div>
    </article>
  )
}
