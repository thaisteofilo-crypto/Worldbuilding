/*
 * "Comece por aqui" (Figma 55:150): lista numerada em linhas, cada linha um
 * link. Fio ink em cima, fios suaves entre as linhas; tudo à esquerda.
 * Cada linha leva o par de bolinhas na cor da obra, como a coluna de
 * autores do índice do switch-lit (IDV-09, library-row-hover).
 */

import Link from "next/link"

import { CORES_OBRA, CORES_PERSONAGEM } from "@/lib/characters"
import { CharacterDot } from "@/components/koru/character-dot"

const LINHAS = [
  { n: "01", titulo: "Mundo · as regras", nota: "Os acordos com o mundo", href: "/mundo", cores: CORES_OBRA.mundo },
  { n: "02", titulo: "Bíblia", nota: "Partes 00 a 08", href: "/biblia/parte-00", cores: CORES_OBRA.biblia },
  { n: "03", titulo: "Contos", nota: "Nove personagens", href: "/contos/temiku", cores: [CORES_PERSONAGEM.temiku.dot, CORES_PERSONAGEM.amara.dot] },
  { n: "04", titulo: "Livro", nota: "A História de Temiku · 12 capítulos e epílogo", href: "/livro/01", cores: CORES_OBRA.livro },
] as const

export function ComecePorAqui() {
  return (
    <section aria-labelledby="comece-titulo" className="site-container pb-12 md:pb-16">
      <h2 id="comece-titulo" className="pb-3 text-ui font-bold">
        Comece por aqui
      </h2>
      <ol className="border-t border-ink">
        {LINHAS.map((l) => (
          <li key={l.n} className="border-b border-mist-200">
            <Link
              href={l.href}
              className="group flex flex-wrap items-baseline gap-x-6 gap-y-0.5 py-4 hover:bg-mist-50 md:py-[17px]"
            >
              <span className="w-6 font-mono text-caption tabular-nums">{l.n}</span>
              <span aria-hidden="true" className="inline-flex gap-1 self-center">
                {l.cores.map((c) => (
                  <CharacterDot key={c} label="" decorativa cor={c} tamanho="sm" />
                ))}
              </span>
              <span className="font-serif text-obra">{l.titulo}</span>
              <span className="text-ui">{l.nota}</span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  )
}
