"use client"

import * as React from "react"

import type { ListaPerguntas } from "@/app/admin/_lib/conversas"
import { CaretDownIcon } from "@phosphor-icons/react"

import { DETALHES_SUAVE } from "@/components/koru/detalhes"
import { Input } from "@/components/ui/input"
import { dataCurta } from "./estado"

/*
 * "Todas as perguntas": uma linha por pergunta da leitora, das mais novas para
 * as mais antigas, com a posição na conversa ("2ª de 4") e a resposta do mundo
 * ao abrir. Busca por texto no cliente (sem acento, sem caixa).
 */

const normalizar = (t: string) => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()

export function TodasPerguntas({ perguntas, conversas, cortada }: ListaPerguntas) {
  const [busca, setBusca] = React.useState("")
  const termo = normalizar(busca.trim())
  const filtradas = termo ? perguntas.filter((p) => normalizar(p.pergunta).includes(termo)) : perguntas

  if (!perguntas.length) {
    return <p className="max-w-[56ch] text-ui">Nenhuma pergunta chegou ainda.</p>
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-ui" role="status" aria-live="polite">
        {termo
          ? `${filtradas.length} de ${perguntas.length} perguntas`
          : `${perguntas.length} ${perguntas.length === 1 ? "pergunta" : "perguntas"} em ${conversas} ${conversas === 1 ? "conversa" : "conversas"}`}
        {cortada && !termo ? ". Só as conversas mais recentes aparecem." : ""}
      </p>
      <label className="flex max-w-[56ch] flex-col gap-1 text-ui font-bold">
        Buscar nas perguntas
        <Input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Uma palavra da pergunta" />
      </label>
      {filtradas.length ? (
        <ul className="border-b border-mist-200">
          {filtradas.map((p) => (
            <li key={p.chave} className="border-t border-mist-200">
              <details className={`group/pergunta ${DETALHES_SUAVE}`}>
                <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 py-3 [&::-webkit-details-marker]:hidden">
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="font-serif text-obra">{p.pergunta}</span>
                    <span className="text-ui text-ink-muted">
                      {dataCurta(p.em)} · {p.posicao}ª pergunta de {p.totalNaConversa} · conversa {p.conversaId.slice(0, 8)}
                      {p.oculta ? " · oculta no site" : " · no site"}
                    </span>
                  </span>
                  <CaretDownIcon size={18} aria-hidden="true" className="shrink-0 transition-transform duration-200 ease-out group-open/pergunta:rotate-180" />
                </summary>
                <div className="flex flex-col gap-1 pb-4">
                  <p className="text-ui font-bold">Resposta do mundo</p>
                  <p className="max-w-[56ch] font-serif text-read">{p.resposta || "Sem resposta guardada."}</p>
                </div>
              </details>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-ui">Nenhuma pergunta com essa palavra.</p>
      )}
    </div>
  )
}
