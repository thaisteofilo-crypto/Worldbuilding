"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import { useRouter } from "next/navigation"

import { acaoCriar, acaoSalvar } from "@/app/admin/_lib/acoes"
import { seguro } from "@/components/admin/acao-segura"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Segmented } from "@/components/ui/segmented"
import { toast } from "@/components/ui/toast"
import type { ControleEditor } from "./docs-editor/editor-de-texto"

/*
 * Texto novo: título + tipo e já dá para escrever (HEU-03). Nasce sempre
 * como rascunho. O rascunho é criado sozinho na primeira gravação com
 * título; antes disso (ou sem rede) o texto fica guardado neste aparelho.
 * "Criar rascunho" leva à página do texto (áudio, post, publicação).
 */

const EditorDeTexto = dynamic(() => import("./docs-editor/editor-de-texto").then((m) => m.EditorDeTexto), {
  ssr: false,
  loading: () => (
    <div aria-hidden="true" className="mx-auto flex w-full max-w-[56rem] flex-col gap-4 pt-16">
      {[92, 100, 86, 64].map((w, i) => (
        <span key={i} className="h-4 animate-pulse rounded-full bg-mist-200 motion-reduce:animate-none" style={{ width: `${w}%` }} />
      ))}
    </div>
  ),
})

type Tipo = "conto" | "capitulo" | "biblia"

/* Na ordem do plano de lançamento (R6, FLX-01): Bíblia → contos → livro. */
const TIPOS = [
  { value: "biblia", label: "Bíblia" },
  { value: "conto", label: "Conto" },
  { value: "capitulo", label: "Capítulo" },
] as const

const validarTitulo = (v: string) => (v.trim() ? null : "Escreva um título para começar.")
const ESPERA_TITULO_MS = 1500

export function NovoTexto() {
  const router = useRouter()
  const [titulo, setTitulo] = React.useState("")
  const [tipo, setTipo] = React.useState<Tipo>("conto")
  const [erro, setErro] = React.useState<string | null>(null)
  const [enviando, setEnviando] = React.useState(false)
  const [slug, setSlug] = React.useState<string | null>(null)
  // Trava síncrona: o estado só chega no próximo render, e um duplo clique
  // dispara os dois submits antes dele (HEU-01: 1 requisição por ação).
  const travado = React.useRef(false)
  const formRef = React.useRef<HTMLFormElement>(null)
  const controle = React.useRef<ControleEditor | null>(null)
  const tituloRef = React.useRef("")
  const tipoRef = React.useRef<Tipo>("conto")
  const corpoRef = React.useRef("")
  const slugRef = React.useRef<string | null>(null)
  const criando = React.useRef<Promise<string | null> | null>(null)
  const timerTitulo = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  /** Cria o rascunho uma vez só, mesmo com autosave e clique ao mesmo tempo. */
  const criarUmaVez = React.useCallback(async (): Promise<string | null> => {
    if (slugRef.current) return slugRef.current
    if (!criando.current) {
      criando.current = (async () => {
        const r = await seguro(acaoCriar(tipoRef.current, tituloRef.current))
        if (!r.ok) {
          criando.current = null
          toast.erro(r.erro, { tentarDeNovo: () => formRef.current?.requestSubmit() })
          return null
        }
        slugRef.current = r.valor
        setSlug(r.valor)
        // O endereço passa a ser o do texto: recarregar reabre o mesmo rascunho.
        // history.replaceState (integrado ao roteador do Next) troca a URL sem
        // navegar: o editor não remonta, cursor e desfazer continuam.
        window.history.replaceState(window.history.state, "", `/admin/texto/${r.valor}`)
        return r.valor
      })()
    }
    return criando.current
  }, [])

  /** Autosave do editor: sem título ainda, o texto fica neste aparelho. */
  const salvarCorpo = React.useCallback(
    async (md: string): Promise<boolean | "local"> => {
      corpoRef.current = md
      const t = tituloRef.current.trim()
      if (!slugRef.current && !t) return "local"
      const s = await criarUmaVez()
      if (!s) return false
      const r = await seguro(acaoSalvar(s, t || "Sem título", md))
      return r.ok
    },
    [criarUmaVez]
  )

  function mudarTitulo(v: string) {
    setTitulo(v)
    tituloRef.current = v
    if (timerTitulo.current) clearTimeout(timerTitulo.current)
    if (!v.trim()) return
    timerTitulo.current = setTimeout(() => {
      // Já criado: grava o título novo. Ainda não: se já há texto escrito, a gravação cria o rascunho.
      if (slugRef.current) void seguro(acaoSalvar(slugRef.current, v.trim(), corpoRef.current))
      else void controle.current?.salvar()
    }, ESPERA_TITULO_MS)
  }

  React.useEffect(() => () => { if (timerTitulo.current) clearTimeout(timerTitulo.current) }, [])

  async function criar(e: React.FormEvent) {
    e.preventDefault()
    if (travado.current) return
    const problema = validarTitulo(titulo)
    setErro(problema)
    if (problema) return
    travado.current = true
    setEnviando(true)
    if (timerTitulo.current) clearTimeout(timerTitulo.current)
    // HEU-01: offline a ação rejeita; seguro() devolve a falha e o botão volta a funcionar.
    const jaCriado = Boolean(slugRef.current)
    const s = await criarUmaVez()
    if (s) {
      // O que estiver pendente no editor vai junto antes de trocar de página.
      await controle.current?.salvar()
      // Criado antes pelo autosave: o título pode ter mudado depois.
      if (jaCriado) await seguro(acaoSalvar(s, tituloRef.current.trim(), corpoRef.current))
      router.push(`/admin/texto/${s}`)
      return
    }
    travado.current = false
    setEnviando(false)
  }

  return (
    <div className="flex flex-col gap-8 md:gap-12">
      <form ref={formRef} onSubmit={criar} className="flex flex-col gap-6" noValidate>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="novo-titulo">Título</Label>
          <Input
            id="novo-titulo"
            value={titulo}
            onChange={(e) => mudarTitulo(e.target.value)}
            validar={validarTitulo}
            erro={erro}
            autoComplete="off"
          />
        </div>
        {slug ? (
          <p className="text-ui" aria-live="polite">
            Rascunho criado como {TIPOS.find((t) => t.value === tipo)?.label.toLowerCase()}. O texto abaixo salva sozinho.
          </p>
        ) : (
          <Segmented
            label="Tipo de texto"
            mostrarRotulo
            options={TIPOS}
            value={tipo}
            onValueChange={(v) => {
              setTipo(v)
              tipoRef.current = v
            }}
          />
        )}
        <div>
          <Button type="submit" carregando={enviando}>
            {slug ? "Abrir o texto" : "Criar rascunho"}
          </Button>
        </div>
      </form>

      <section aria-label="Escrever o texto" className="flex flex-col">
        <EditorDeTexto caminho="admin/novo-texto" rotulo={titulo} inicial="" onSalvar={salvarCorpo} controle={controle} />
      </section>
    </div>
  )
}
