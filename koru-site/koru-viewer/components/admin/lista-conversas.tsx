"use client"

import * as React from "react"

import type { Conversa } from "@/app/admin/_lib/conversas"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { dataCurta } from "./estado"

/*
 * Moderação das perguntas ao mundo: 1 botão por linha ("Aprovar" ou
 * "Ocultar"), com "Desfazer" no aviso. Pendentes primeiro.
 */

async function mudar(id: string, oculta: boolean) {
  const res = await fetch(`/api/admin/conversas/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ oculta }),
  })
  if (!res.ok) {
    const dados = await res.json().catch(() => ({}))
    throw new Error(dados.error ?? "Não deu para mudar agora. Tente de novo.")
  }
}

export function ListaConversas({ conversas }: { conversas: Conversa[] }) {
  const [ocultas, setOcultas] = React.useState(() => new Map(conversas.map((c) => [c.id, c.oculta])))

  async function alternar(c: Conversa) {
    const atual = ocultas.get(c.id) ?? true
    try {
      await mudar(c.id, !atual)
      setOcultas((m) => new Map(m).set(c.id, !atual))
      toast.sucesso(atual ? "Aprovada. Já aparece no site." : "Ocultada.", {
        desfazer: async () => {
          try {
            await mudar(c.id, atual)
            setOcultas((m) => new Map(m).set(c.id, atual))
            toast.aviso("Desfeito.")
          } catch (e) {
            toast.erro((e as Error).message)
          }
        },
      })
    } catch (e) {
      toast.erro((e as Error).message, { tentarDeNovo: () => void alternar(c) })
    }
  }

  const ordenadas = [...conversas].sort((a, b) => Number(!a.oculta) - Number(!b.oculta))

  return (
    <ul>
      {ordenadas.map((c) => {
        const oculta = ocultas.get(c.id) ?? true
        return (
          <li key={c.id} className="flex flex-col gap-2 border-b border-ink py-3 sm:flex-row sm:items-start sm:gap-4">
            <details className="group/c min-w-0 flex-1">
              <summary className="flex min-h-11 cursor-pointer list-none flex-col justify-center">
                <span className="font-serif text-obra">{c.pergunta}</span>
                <span className="text-caption">
                  {dataCurta(c.em)} · <span className="font-bold">{oculta ? "Esperando aprovação" : "No site"}</span>
                </span>
              </summary>
              <p className="mt-2 rounded-md border border-mist-200 bg-mist-50 p-3 font-serif text-read">{c.resposta}</p>
            </details>
            <Button
              variant="secundaria"
              size="compacto"
              className="self-start"
              onClick={() => alternar(c)}
              aria-label={`${oculta ? "Aprovar" : "Ocultar"}: ${c.pergunta}`}
            >
              {oculta ? "Aprovar" : "Ocultar"}
            </Button>
          </li>
        )
      })}
    </ul>
  )
}
