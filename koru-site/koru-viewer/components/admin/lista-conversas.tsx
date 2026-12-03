"use client"

import * as React from "react"

import type { Conversa } from "@/app/admin/_lib/conversas"
import { CaretDownIcon } from "@phosphor-icons/react"

import { DETALHES_SUAVE } from "@/components/koru/detalhes"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { FALHA_DE_REDE } from "./acao-segura"
import { dataCurta } from "./estado"

/*
 * Moderação das perguntas ao mundo (R6: HIE-01, PAR-03, HEU-12). Uma
 * pergunta por vez, como uma fila: "Pergunta 1 de 7", a pergunta, a
 * resposta do mundo e 2 ações, "Aprovar" (a ação principal da tela) e
 * "Deixar oculta" (passa para a próxima sem mudar nada). Toda troca tem
 * "Desfazer" no aviso. As que já estão no site ficam num grupo recolhido,
 * cada uma com "Ocultar".
 */

async function mudar(id: string, oculta: boolean) {
  let res: Response
  try {
    res = await fetch(`/api/admin/conversas/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ oculta }),
    })
  } catch {
    // HEU-01: "Failed to fetch" nunca chega à autora.
    throw new Error(FALHA_DE_REDE.erro)
  }
  if (!res.ok) {
    const dados = await res.json().catch(() => ({}))
    throw new Error(dados.error ?? "Não deu para mudar agora. Tente de novo.")
  }
}

export function ListaConversas({ conversas }: { conversas: Conversa[] }) {
  const [ocultas, setOcultas] = React.useState(() => new Map(conversas.map((c) => [c.id, c.oculta])))
  const [indice, setIndice] = React.useState(0)

  async function alternar(c: Conversa) {
    const atual = ocultas.get(c.id) ?? true
    try {
      await mudar(c.id, !atual)
      setOcultas((m) => new Map(m).set(c.id, !atual))
      toast.sucesso(atual ? "Aprovada. Já aparece no site." : "Ocultada.", {
        desfazer: async () => {
          // HEU-12: o aviso fica aberto enquanto o PATCH não volta ("Desfazendo…" → "Desfeito.").
          const id = `desfazer-${c.id}-${Date.now()}`
          toast.aviso("Desfazendo…", { id, duration: Infinity })
          try {
            await mudar(c.id, atual)
            setOcultas((m) => new Map(m).set(c.id, atual))
            toast.aviso("Desfeito.", { id, duration: undefined })
          } catch (e) {
            toast.erro((e as Error).message, { id, duration: undefined })
          }
        },
      })
    } catch (e) {
      toast.erro((e as Error).message, { tentarDeNovo: () => void alternar(c) })
    }
  }

  const pendentes = conversas.filter((c) => ocultas.get(c.id) ?? true)
  const noSite = conversas.filter((c) => !(ocultas.get(c.id) ?? true))
  const atual = pendentes.length ? pendentes[indice % pendentes.length] : null
  const posicao = pendentes.length ? (indice % pendentes.length) + 1 : 0

  return (
    <div className="flex flex-col gap-8 md:gap-12">
      {atual ? (
        <section aria-labelledby="fila-titulo" data-slot="fila-perguntas" className="flex flex-col gap-6 rounded-md border border-ink p-5 md:p-6">
          {/* HIE-03: a pergunta primeiro; a posição na fila e a data vêm depois, menores. */}
          <div className="flex flex-col gap-1">
            <h3 id="fila-titulo" className="font-serif text-obra">
              {atual.pergunta}
            </h3>
            <p className="text-ui text-ink-muted" aria-live="polite">
              {posicao} de {pendentes.length} esperando · chegou em {dataCurta(atual.em)}
            </p>
          </div>
          <div className="flex flex-col gap-1">
            <p className="text-ui font-bold">Resposta do mundo</p>
            <p className="max-w-[56ch] font-serif text-read">{atual.resposta}</p>
          </div>
          {/* HIE-02: botões a 8px entre si; os subgrupos do cartão a 24px (razão 0,33). */}
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => alternar(atual)} aria-label={`Aprovar: ${atual.pergunta}`}>
              Aprovar
            </Button>
            {pendentes.length > 1 && (
              <Button variant="secundaria" onClick={() => setIndice((i) => i + 1)}>
                Deixar oculta e ver a próxima
              </Button>
            )}
          </div>
        </section>
      ) : (
        <p className="text-ui" role="status">
          Nenhuma pergunta esperando aprovação. Quando chegar uma nova, ela aparece aqui.
        </p>
      )}

      {noSite.length > 0 && (
        <details className={`group/site border-y border-ink ${DETALHES_SUAVE}`}>
          <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 text-ui font-bold [&::-webkit-details-marker]:hidden">
            Já no site ({noSite.length})
            <CaretDownIcon size={18} aria-hidden="true" className="ml-auto transition-transform duration-200 ease-out group-open/site:rotate-180" />
          </summary>
          <ul className="pb-4">
            {noSite.map((c) => (
              <li key={c.id} className="flex min-h-16 flex-col gap-2 border-t border-mist-200 py-3 sm:flex-row sm:items-center sm:gap-4">
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="font-serif text-obra">{c.pergunta}</span>
                  <span className="text-ui text-ink-muted">{dataCurta(c.em)}</span>
                </span>
                <Button variant="secundaria" size="compacto" className="self-start sm:self-center" onClick={() => alternar(c)} aria-label={`Ocultar: ${c.pergunta}`}>
                  Ocultar
                </Button>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  )
}
