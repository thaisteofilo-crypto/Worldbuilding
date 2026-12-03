"use client"

import Link from "next/link"

import { cn } from "@/lib/utils"
import { CharacterDot } from "@/components/koru/character-dot"
import type { ItemBusca, RespostaBusca } from "@/components/busca/tipos"

/*
 * Lista de resultados da busca (P4): listbox com grupos Livro · Contos ·
 * Mundo na ordem que a API manda (Mundo primeiro quando o título de um
 * termo, personagem ou parte da bíblia coincide com a busca), cada item com a bolinha de cor, o título e 1 linha de trecho.
 * O foco fica no campo (combobox); o item ativo vem por
 * aria-activedescendant. Cada opção é um <a> (role=option) para que clique,
 * toque e "abrir em nova aba" funcionem sem JavaScript extra.
 */

interface ResultadosProps {
  idLista: string
  resposta: RespostaBusca
  /** Índice ativo na lista achatada (-1 = nenhum). */
  ativo: number
  idOpcao: (i: number) => string
  aoApontar: (i: number) => void
  aoEscolher: (item: ItemBusca) => void
}

export function Resultados({ idLista, resposta, ativo, idOpcao, aoApontar, aoEscolher }: ResultadosProps) {
  // Posição do primeiro item de cada grupo na lista achatada.
  const inicios = resposta.grupos.map((_, g) =>
    resposta.grupos.slice(0, g).reduce((soma, anterior) => soma + anterior.itens.length, 0)
  )
  return (
    <div id={idLista} role="listbox" aria-label="Resultados da busca" className="flex flex-col">
      {resposta.grupos.map((grupo, g) => {
        const idGrupo = `${idLista}-${grupo.id}`
        return (
          <div key={grupo.id} role="group" aria-labelledby={idGrupo} className="flex flex-col">
            <div
              id={idGrupo}
              aria-hidden="true"
              className="border-b border-ink px-4 pb-1.5 pt-4 text-leitura-rotulo font-bold uppercase"
            >
              {grupo.rotulo}
            </div>
            {grupo.itens.map((item, k) => {
              const indice = inicios[g] + k
              const selecionado = indice === ativo
              return (
                <Link
                  key={`${item.href}-${item.titulo}`}
                  id={idOpcao(indice)}
                  role="option"
                  aria-selected={selecionado}
                  tabIndex={-1}
                  href={item.href}
                  onMouseMove={() => aoApontar(indice)}
                  onClick={() => aoEscolher(item)}
                  className={cn(
                    "group flex min-h-11 items-start gap-3 border-b border-mist-200 px-4 py-3 text-ink last:border-b-0",
                    "transition-colors duration-150 hover:bg-mist-50",
                    selecionado && "bg-mist-50"
                  )}
                >
                  <CharacterDot label={item.titulo} cor={item.cor} decorativa className="mt-[7px]" />
                  <span className="flex min-w-0 flex-col gap-1">
                    <span className="flex flex-wrap items-baseline gap-x-2">
                      <span
                        className={cn(
                          "wght-hover font-serif text-obra",
                          selecionado && "[font-variation-settings:'wght'_700]"
                        )}
                      >
                        {item.titulo}
                      </span>
                      {item.tipo && <span className="text-leitura-rotulo uppercase">{item.tipo}</span>}
                    </span>
                    <span className="line-clamp-2 text-leitura-nota">
                      {item.trecho.map((s, j) =>
                        s.marcado ? (
                          <mark key={j} className="bg-mist-200 font-semibold text-ink">
                            {s.texto}
                          </mark>
                        ) : (
                          <span key={j}>{s.texto}</span>
                        )
                      )}
                    </span>
                  </span>
                </Link>
              )
            })}
          </div>
        )
      })}
    </div>
  )
}

export function achatar(resposta: RespostaBusca | null): ItemBusca[] {
  return resposta ? resposta.grupos.flatMap((g) => g.itens) : []
}
