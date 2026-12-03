"use client"

import * as React from "react"
import Link from "next/link"
import { CaretDownIcon } from "@phosphor-icons/react"

import type { TextoAdmin } from "@/app/admin/_lib/textos"
import { CharacterDot } from "@/components/koru/character-dot"
import { DETALHES_SUAVE } from "@/components/koru/detalhes"
import { cn } from "@/lib/utils"
import { ROTULO_TIPO } from "./estado"
import { agruparNoPlano, estadoDe, posicaoDe, resumoDaEtapa } from "./plano"

/*
 * Plano de lançamento (R6: FLX-02, HIE-02, PAR-03, PAR-06, ADM-11).
 * Os textos ficam em 3 grupos, na ordem em que a autora lança: 1 · Bíblia
 * do Mundo, 2 · Contos, 3 · Livro. Cada grupo é recolhível e diz no próprio
 * rótulo quantos itens tem e em que estado estão ("9 partes · 7 no ar ·
 * 2 rascunhos"), então o plano inteiro se lê sem abrir nada. Dentro, cada
 * linha mostra a posição, o título e o estado (com o horário, se agendado).
 * Cada linha tem 1 controle só: abrir o texto, onde estão Publicar, Áudio e
 * Divulgar (PAR-04: a ação não se repete na lista). Grupos com ≤ 9 itens
 * dispensam busca e filtros (PAR-06). Arquivados ficam num grupo à parte.
 * R6 rodada 2 (BP-01, A11Y-12, PAR-03): as 3 etapas abrem já abertas, na
 * ordem do plano, com cada texto alcançável por Tab; recolher continua a 1
 * toque. Arquivados começam recolhidos (fora do plano).
 */

function Linha({ t }: { t: TextoAdmin }) {
  const posicao = posicaoDe(t)
  const destaque = t.estado !== "no_ar"
  return (
    <li className="border-b border-mist-200 last:border-b-0">
      <Link
        href={`/admin/texto/${t.slug}`}
        data-estado={t.estado}
        className="group flex min-h-16 items-center gap-3 rounded-md px-2 py-3 transition-[background-color] duration-150 ease-suave hover:bg-mist-50"
      >
        <CharacterDot
          label={t.personagem ? `Personagem: ${t.personagem}` : ROTULO_TIPO[t.tipo]}
          personagem={t.personagem ?? undefined}
          cor={t.personagem ? undefined : t.cores[1]}
          decorativa
        />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="truncate font-serif text-obra md:wght-hover">{t.titulo}</span>
          {posicao && <span className="text-ui text-ink-muted">{posicao}</span>}
        </span>
        <span className={cn("shrink-0 text-right text-ui", destaque ? "font-bold" : "text-ink-muted")}>{estadoDe(t)}</span>
      </Link>
    </li>
  )
}

function Grupo({
  titulo,
  resumo,
  explica,
  children,
  id,
  aberto = false,
}: {
  titulo: string
  resumo: string
  explica?: string
  children: React.ReactNode
  id: string
  aberto?: boolean
}) {
  return (
    <details open={aberto} className={`group/grupo border-t border-ink ${DETALHES_SUAVE}`} data-grupo={id}>
      <summary className="flex min-h-16 cursor-pointer list-none items-center gap-4 py-3 [&::-webkit-details-marker]:hidden">
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span id={`grupo-${id}`} className="font-serif text-obra font-bold">
            {titulo}
          </span>
          <span className="text-ui">{resumo}</span>
        </span>
        <CaretDownIcon size={20} aria-hidden="true" className="shrink-0 transition-transform duration-200 ease-out group-open/grupo:rotate-180" />
      </summary>
      <div className="flex flex-col gap-2 pb-6">
        {explica && <p className="max-w-[56ch] px-2 text-ui text-ink-muted">{explica}</p>}
        {children}
      </div>
    </details>
  )
}

export function ListaTextos({ textos }: { textos: TextoAdmin[] }) {
  const grupos = agruparNoPlano(textos)
  const arquivados = textos.filter((t) => t.estado === "arquivado")

  if (textos.length === 0) {
    return (
      <p className="text-ui" role="status">
        Nenhum texto ainda. Comece por um novo: ele nasce como rascunho.
      </p>
    )
  }

  return (
    <div data-slot="lista-textos" className="flex flex-col border-b border-ink">
      {grupos.map(({ etapa, itens }) => (
        <Grupo
          key={etapa.id}
          id={etapa.id}
          titulo={`${etapa.ordinal} · ${etapa.titulo}`}
          resumo={resumoDaEtapa({ etapa, itens })}
          explica={etapa.explica}
          aberto
        >
          {itens.length > 0 ? (
            <ul aria-labelledby={`grupo-${etapa.id}`}>
              {itens.map((t) => (
                <Linha key={t.slug} t={t} />
              ))}
            </ul>
          ) : (
            <p className="px-2 text-ui">Nenhum {etapa.item[0]} ainda. Use Novo texto, no alto.</p>
          )}
        </Grupo>
      ))}
      {arquivados.length > 0 && (
        <Grupo id="arquivados" titulo="Arquivados" resumo={`${arquivados.length} ${arquivados.length === 1 ? "texto fora do plano" : "textos fora do plano"}`}>
          <ul aria-labelledby="grupo-arquivados">
            {arquivados.map((t) => (
              <Linha key={t.slug} t={t} />
            ))}
          </ul>
        </Grupo>
      )}
    </div>
  )
}
