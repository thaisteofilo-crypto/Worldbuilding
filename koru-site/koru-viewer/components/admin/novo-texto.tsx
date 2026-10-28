"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { acaoCriar } from "@/app/admin/_lib/acoes"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Segmented } from "@/components/ui/segmented"
import { toast } from "@/components/ui/toast"

/* Texto novo: título + tipo e pronto. Nasce sempre como rascunho (HEU-03). */

type Tipo = "conto" | "capitulo" | "biblia"

const TIPOS = [
  { value: "conto", label: "Conto" },
  { value: "capitulo", label: "Capítulo" },
  { value: "biblia", label: "Bíblia" },
] as const

const validarTitulo = (v: string) => (v.trim() ? null : "Escreva um título para começar.")

export function NovoTexto() {
  const router = useRouter()
  const [titulo, setTitulo] = React.useState("")
  const [tipo, setTipo] = React.useState<Tipo>("conto")
  const [erro, setErro] = React.useState<string | null>(null)
  const [enviando, setEnviando] = React.useState(false)
  // Trava síncrona: o estado só chega no próximo render, e um duplo clique
  // dispara os dois submits antes dele (HEU-01: 1 requisição por ação).
  const travado = React.useRef(false)

  async function criar(e: React.FormEvent) {
    e.preventDefault()
    if (travado.current) return
    const problema = validarTitulo(titulo)
    setErro(problema)
    if (problema) return
    travado.current = true
    setEnviando(true)
    const r = await acaoCriar(tipo, titulo)
    if (!r.ok) {
      travado.current = false
      setEnviando(false)
      toast.erro(r.erro)
      return
    }
    router.push(`/admin/texto/${r.valor}`)
  }

  return (
    <form onSubmit={criar} className="flex flex-col gap-6" noValidate>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="novo-titulo">Título</Label>
        <Input
          id="novo-titulo"
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          validar={validarTitulo}
          erro={erro}
          autoComplete="off"
        />
      </div>
      <Segmented label="Tipo de texto" mostrarRotulo options={TIPOS} value={tipo} onValueChange={setTipo} />
      <div>
        <Button type="submit" carregando={enviando}>
          Criar rascunho
        </Button>
      </div>
    </form>
  )
}
