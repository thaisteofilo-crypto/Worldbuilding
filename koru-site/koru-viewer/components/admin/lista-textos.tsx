"use client"

import * as React from "react"
import Link from "next/link"
import { CaretDownIcon } from "@phosphor-icons/react"

import type { EstadoEditorial, TipoObra } from "@/lib/contracts"
import type { TextoAdmin } from "@/app/admin/_lib/textos"
import { CharacterDot } from "@/components/koru/character-dot"
import { SectionHeader } from "@/components/koru/section-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ROTULO_TIPO, dataCurta } from "./estado"
import { PublicarRapido } from "./publicar-controle"

/*
 * Lista da porta "Escrever" (ADM-01, ADM-02): rascunhos primeiro, busca por
 * título e filtro por tipo (a lista passa de 30 linhas). Cada linha abre o
 * texto e tem 1 controle direto: Publicar ou Tirar do ar, com Desfazer.
 * Arquivados ficam recolhidos.
 */

const GRUPOS: { estado: EstadoEditorial; titulo: string }[] = [
  { estado: "rascunho", titulo: "Rascunhos" },
  { estado: "agendado", titulo: "Agendados" },
  { estado: "no_ar", titulo: "No ar" },
]

const FILTROS: { valor: "todos" | TipoObra; rotulo: string }[] = [
  { valor: "todos", rotulo: "Todos" },
  { valor: "conto", rotulo: "Contos" },
  { valor: "capitulo", rotulo: "Livro" },
  { valor: "biblia", rotulo: "Bíblia" },
]

function legenda(t: TextoAdmin) {
  const tipo = ROTULO_TIPO[t.tipo]
  if (t.tipo === "capitulo") return `${tipo} ${t.href.split("/").pop()}`
  if (t.estado === "agendado" && t.publicarEm) return `${tipo} · entra no ar em ${dataCurta(t.publicarEm)}`
  return tipo
}

function semAcento(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
}

function Linha({ t }: { t: TextoAdmin }) {
  return (
    <li className="flex items-center gap-2 border-b border-ink">
      <Link
        href={`/admin/texto/${t.slug}`}
        className="group flex min-h-14 min-w-0 flex-1 items-center gap-3 px-1 py-3 transition-[background-color] duration-150 hover:bg-mist-50"
      >
        <CharacterDot
          label={t.personagem ? `Personagem: ${t.personagem}` : ROTULO_TIPO[t.tipo]}
          personagem={t.personagem ?? undefined}
          cor={t.personagem ? undefined : t.cores[1]}
          decorativa
        />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-serif text-obra font-bold md:font-normal md:wght-hover">{t.titulo}</span>
          <span className="text-caption">{legenda(t)}</span>
        </span>
      </Link>
      <PublicarRapido slug={t.slug} titulo={t.titulo} estado={t.estado} />
    </li>
  )
}

export function ListaTextos({ textos }: { textos: TextoAdmin[] }) {
  const [busca, setBusca] = React.useState("")
  const [tipo, setTipo] = React.useState<(typeof FILTROS)[number]["valor"]>("todos")

  const termo = semAcento(busca.trim())
  const visiveis = textos.filter(
    (t) =>
      (tipo === "todos" || t.tipo === tipo || (tipo === "capitulo" && t.tipo === "epilogo")) &&
      (!termo || semAcento(t.titulo).includes(termo))
  )
  const arquivados = visiveis.filter((t) => t.estado === "arquivado")

  return (
    <div data-slot="lista-textos" className="flex flex-col gap-10">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label htmlFor="busca-textos" className="sr-only">
          Buscar texto pelo título
        </label>
        {/* Mesmo campo e mesmo botão segmentado do leitor (IDV-08): nada de estilo só do admin. */}
        <Input
          id="busca-textos"
          type="search"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar pelo título"
          autoComplete="off"
          className="sm:max-w-xs"
        />
        <div role="group" aria-label="Tipo de texto" className="flex flex-wrap gap-2">
          {FILTROS.map((f) => (
            <Button
              key={f.valor}
              type="button"
              variant="segmentado"
              size="compacto"
              aria-pressed={tipo === f.valor}
              onClick={() => setTipo(f.valor)}
            >
              {f.rotulo}
            </Button>
          ))}
        </div>
      </div>

      {visiveis.length === 0 && (
        <p className="text-ui" role="status">
          Nenhum texto com esse título.{" "}
          <button type="button" className="underline underline-offset-4" onClick={() => (setBusca(""), setTipo("todos"))}>
            Limpar busca
          </button>
        </p>
      )}

      {GRUPOS.map(({ estado, titulo }) => {
        const doGrupo = visiveis.filter((t) => t.estado === estado)
        if (!doGrupo.length) return null
        return (
          <section key={estado} aria-labelledby={`grupo-${estado}`}>
            <SectionHeader titulo={`${titulo} (${doGrupo.length})`} id={`grupo-${estado}`} />
            <ul>
              {doGrupo.map((t) => (
                <Linha key={t.slug} t={t} />
              ))}
            </ul>
          </section>
        )
      })}
      {arquivados.length > 0 && (
        <details className="group/arq">
          <summary className="flex h-11 cursor-pointer list-none items-center border-b border-ink text-ui font-bold">
            Arquivados ({arquivados.length})
            <CaretDownIcon size={16} aria-hidden="true" className="ml-auto transition-transform duration-150 group-open/arq:rotate-180" />
          </summary>
          <ul>
            {arquivados.map((t) => (
              <Linha key={t.slug} t={t} />
            ))}
          </ul>
        </details>
      )}
    </div>
  )
}
