"use client"

import * as React from "react"

import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"

/*
 * Textos da home numa tela só (ADM-01). Cada campo salva sozinho ao sair
 * dele, com "Desfazer" no aviso (HEU-03). Sem botão Salvar.
 */

export interface CampoHome {
  chave: string
  rotulo: string
  ajuda: string
  valor: string
}

async function gravar(chave: string, valor: string) {
  const res = await fetch("/api/site-content", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ key: chave, value: valor }),
  })
  if (!res.ok) {
    const dados = await res.json().catch(() => ({}))
    throw new Error(dados.error ?? "Não deu para salvar. Tente de novo.")
  }
}

function Campo({ campo }: { campo: CampoHome }) {
  const [valor, setValor] = React.useState(campo.valor)
  const salvo = React.useRef(campo.valor)
  const [estado, setEstado] = React.useState<"" | "Salvando…" | "Salvo">("")
  const id = `home-${campo.chave.replace(/\./g, "-")}`

  async function sair() {
    const novo = valor.trim()
    if (!novo || novo === salvo.current) return
    const anterior = salvo.current
    setEstado("Salvando…")
    try {
      await gravar(campo.chave, novo)
      salvo.current = novo
      setEstado("Salvo")
      toast.sucesso(`${campo.rotulo}: salvo.`, {
        desfazer: async () => {
          try {
            await gravar(campo.chave, anterior)
            salvo.current = anterior
            setValor(anterior)
            toast.aviso("Desfeito.")
          } catch (e) {
            toast.erro((e as Error).message)
          }
        },
      })
    } catch (e) {
      setEstado("")
      toast.erro((e as Error).message)
    }
  }

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline gap-3">
        <Label htmlFor={id}>{campo.rotulo}</Label>
        <span className="ml-auto text-caption" aria-live="polite">
          {estado}
        </span>
      </div>
      <p id={`${id}-ajuda`} className="text-caption">
        {campo.ajuda}
      </p>
      <Textarea
        id={id}
        value={valor}
        rows={3}
        aria-describedby={`${id}-ajuda`}
        onChange={(e) => {
          setValor(e.target.value)
          setEstado("")
        }}
        validar={(v) => (v.trim() ? null : "Este texto não pode ficar vazio.")}
        onBlur={sair}
        className="font-serif text-read"
      />
    </div>
  )
}

export function TextosHome({ campos }: { campos: CampoHome[] }) {
  return (
    <div className="flex flex-col gap-8">
      {campos.map((c) => (
        <Campo key={c.chave} campo={c} />
      ))}
    </div>
  )
}
