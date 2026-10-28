"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import Link from "next/link"

import type { EstadoEditorial, Obra } from "@/lib/contracts"
import { acaoSalvar } from "@/app/admin/_lib/acoes"
import { GerarPost } from "@/components/social/gerar-post"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AreaAudio, type AreaAudioProps } from "./area-audio"
import { PublicarControle } from "./publicar-controle"
import { ROTULO_TIPO } from "./estado"
import { paragrafosDe } from "./paragrafos"

/*
 * Página do documento (ADM-02, AUD-04, SOC-02): título, texto com autosave
 * a cada ~2 s ("Salvo", sem botão Salvar), áudio, gerar post e a barra
 * com o botão único de publicação.
 */

/* Editor padrão Google Docs (ADM-05), só no admin: nenhum byte de Tiptap no leitor. */
const EditorDeTexto = dynamic(() => import("./docs-editor/editor-de-texto").then((m) => m.EditorDeTexto), {
  ssr: false,
  loading: () => <div aria-hidden="true" className="h-[80svh] rounded-sm border border-ink bg-mist-100" />,
})

const ESPERA_MS = 2000

type Salvamento = "salvo" | "pendente" | "salvando" | "erro"

interface DocumentoProps {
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
}

export function Documento(props: DocumentoProps) {
  const { slug, href, canonico, obra } = props
  const [titulo, setTitulo] = React.useState(props.titulo)
  const [estado, setEstado] = React.useState(props.estado)
  const [publicarEm, setPublicarEm] = React.useState(props.publicarEm)
  const [salvamento, setSalvamento] = React.useState<Salvamento>("salvo")
  const corpoRef = React.useRef(props.corpo)
  const tituloRef = React.useRef(props.titulo)
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  const emVoo = React.useRef<Promise<boolean> | null>(null)
  const paragrafos = React.useMemo(() => paragrafosDe(props.corpo), [props.corpo])

  const salvar = React.useCallback(async (): Promise<boolean> => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
    setSalvamento("salvando")
    const promessa = acaoSalvar(slug, tituloRef.current.trim() || "Sem título", corpoRef.current).then((r) => {
      setSalvamento(r.ok ? "salvo" : "erro")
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
    if (timer.current) return salvar()
    if (emVoo.current) return emVoo.current
    return salvamento !== "erro"
  }, [salvar, salvamento])

  React.useEffect(() => {
    function aviso(e: BeforeUnloadEvent) {
      if (timer.current) e.preventDefault()
    }
    window.addEventListener("beforeunload", aviso)
    return () => window.removeEventListener("beforeunload", aviso)
  }, [])

  return (
    <article className="flex flex-col">
      <div className="flex items-center gap-3">
        <Link href="/admin" className="inline-flex h-11 items-center text-ui underline underline-offset-4">
          ← Escrever
        </Link>
        <p className="ml-auto text-ui" aria-live="polite" data-slot="salvamento">
          {salvamento === "salvo" && "Salvo"}
          {salvamento === "pendente" && "Editando…"}
          {salvamento === "salvando" && "Salvando…"}
        </p>
        {salvamento === "erro" && (
          <div role="alert" className="flex items-center gap-2 text-ui">
            <span className="font-bold">Não salvou.</span>
            <Button variant="secundaria" size="compacto" onClick={salvar}>
              Tentar de novo
            </Button>
          </div>
        )}
      </div>

      {/* O título editável é um campo: o h1 da página fica para leitores de tela (A11Y-06). */}
      <h1 className="sr-only">{titulo.trim() || "Texto sem título"}</h1>
      <div className="mt-4 flex flex-col gap-1.5">
        <Label htmlFor="titulo">Título · {ROTULO_TIPO[props.tipo]}</Label>
        {/* HEU-03: valida ao sair do campo, com a mensagem junto dele. */}
        <Input
          id="titulo"
          validar={(v) => (v.trim() ? null : "Escreva um título para o texto.")}
          value={titulo}
          onChange={(e) => {
            setTitulo(e.target.value)
            tituloRef.current = e.target.value
            agendarSalvar()
          }}
          autoComplete="off"
          className="h-14 w-full rounded-sm border border-ink bg-paper px-3 font-serif text-obra font-medium sm:text-title"
        />
      </div>

      <div className="mt-6 flex flex-col gap-1.5">
        <span className="text-ui font-bold">Texto</span>
        <EditorDeTexto
          caminho={slug}
          rotulo={props.titulo}
          inicial={props.corpo}
          onSalvar={(md) => {
            corpoRef.current = md
            return salvar()
          }}
        />
      </div>

      <AreaAudio slug={slug} paragrafos={paragrafos} publicada={props.audio} />

      {obra && (
        <div className="mt-10">
          <GerarPost obra={obra} />
        </div>
      )}

      <PublicarControle
        slug={slug}
        titulo={titulo.trim() || "Sem título"}
        href={href}
        estado={estado}
        publicarEm={publicarEm}
        canonico={canonico}
        antesDeMudar={garantirSalvo}
        onEstado={(e, em) => {
          setEstado(e)
          setPublicarEm(em)
        }}
      />
    </article>
  )
}
