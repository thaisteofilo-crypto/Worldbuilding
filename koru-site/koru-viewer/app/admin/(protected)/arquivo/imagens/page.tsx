import type { Metadata } from "next"
import Link from "next/link"

import { GradeImagens } from "@/components/admin/grade-imagens"
import type { UsoImagem } from "@/lib/contracts"
import { TITULO_USO, itensDe } from "../../../_lib/imagens"

export const metadata: Metadata = { title: "Imagens" }

const USOS: UsoImagem[] = ["capa", "personagem", "home", "galeria"]

/*
 * Imagens (ADM-01/ADM-03): uma porta só para os 4 tipos e para os Banners
 * (as imagens da home vistas por área do site, em /admin/arquivo/banners). As abas são âncoras
 * na mesma página, então trocar qualquer imagem custa Arquivo → Imagens →
 * item → arquivo (4 toques); rolar não conta como toque.
 */
export default async function ImagensIndice() {
  const grupos = await Promise.all(USOS.map(async (uso) => ({ uso, itens: await itensDe(uso) })))
  return (
    <div className="flex flex-col gap-6">
      <Link href="/admin/arquivo" className="inline-flex h-11 items-center self-start text-ui underline underline-offset-4">
        ← Arquivo
      </Link>
      <div>
        <h1 className="font-serif text-title font-medium md:text-title-lg">Imagens</h1>
        <p className="mt-2 text-ui">Toque numa imagem para trocar. Sem imagem, o site usa a capa gerada.</p>
      </div>
      <nav aria-label="Tipos de imagem" className="-mx-1 overflow-x-auto">
        <ul className="flex min-w-max gap-1 border-b border-ink">
          {USOS.map((uso) => (
            <li key={uso}>
              <a href={`#img-${uso}`} className="inline-flex min-h-11 items-center px-3 text-ui hover:bg-mist-50">
                {TITULO_USO[uso]}
              </a>
            </li>
          ))}
          <li>
            <Link href="/admin/arquivo/banners" className="inline-flex min-h-11 items-center px-3 text-ui hover:bg-mist-50">
              Banners
            </Link>
          </li>
        </ul>
      </nav>
      {grupos.map(({ uso, itens }) => (
        <section key={uso} id={`img-${uso}`} aria-labelledby={`img-${uso}-t`} className="flex scroll-mt-20 flex-col gap-4">
          <h2 id={`img-${uso}-t`} className="font-serif text-obra font-bold">
            <Link href={`/admin/arquivo/imagens/${uso}`} className="underline-offset-4 hover:underline">
              {TITULO_USO[uso]}
            </Link>
          </h2>
          {itens.length === 0 && uso !== "galeria" ? (
            <p className="text-ui">Nada para mostrar aqui ainda.</p>
          ) : (
            <GradeImagens uso={uso} itens={itens} permitirNova={uso === "galeria"} />
          )}
        </section>
      ))}
    </div>
  )
}
