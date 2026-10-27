import Link from "next/link"

import type { EstadoEditorial } from "@/lib/contracts"
import type { TextoAdmin } from "@/app/admin/_lib/textos"
import { CharacterDot } from "@/components/koru/character-dot"
import { SectionHeader } from "@/components/koru/section-header"
import { ROTULO_TIPO, dataCurta } from "./estado"

/*
 * Lista da porta "Escrever" (ADM-02): rascunhos primeiro, 1 controle por
 * linha (a linha inteira abre o texto). Arquivados ficam recolhidos.
 */

const GRUPOS: { estado: EstadoEditorial; titulo: string }[] = [
  { estado: "rascunho", titulo: "Rascunhos" },
  { estado: "agendado", titulo: "Agendados" },
  { estado: "no_ar", titulo: "No ar" },
]

function legenda(t: TextoAdmin) {
  const tipo = ROTULO_TIPO[t.tipo]
  if (t.tipo === "capitulo") return `${tipo} ${t.href.split("/").pop()}`
  if (t.estado === "agendado" && t.publicarEm) return `${tipo} · entra no ar em ${dataCurta(t.publicarEm)}`
  return tipo
}

function Linha({ t }: { t: TextoAdmin }) {
  return (
    <li className="border-b border-ink">
      <Link
        href={`/admin/texto/${t.slug}`}
        className="group flex min-h-14 items-center gap-3 px-1 py-3 transition-[background-color] duration-150 hover:bg-mist-50"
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
        <span aria-hidden="true" className="text-ui">
          →
        </span>
      </Link>
    </li>
  )
}

export function ListaTextos({ textos }: { textos: TextoAdmin[] }) {
  const arquivados = textos.filter((t) => t.estado === "arquivado")
  return (
    <div className="flex flex-col gap-10">
      {GRUPOS.map(({ estado, titulo }) => {
        const doGrupo = textos.filter((t) => t.estado === estado)
        if (!doGrupo.length) return null
        return (
          <section key={estado} aria-labelledby={`grupo-${estado}`}>
            <SectionHeader titulo={titulo} id={`grupo-${estado}`} />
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
            Arquivados
            <span aria-hidden="true" className="ml-auto transition-transform duration-150 group-open/arq:rotate-180">
              ▾
            </span>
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
