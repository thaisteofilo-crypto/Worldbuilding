"use client"

/*
 * "Próximo: [título]" do fim do texto (LEI-03): pílula preta, largura
 * total no mobile, 48px. Registra next_clicked (ANL-01).
 */

import Link from "next/link"

import { track } from "@/lib/analytics/track"

export function ProximoLink({ origem, href, titulo }: { origem: string; href: string; titulo: string }) {
  return (
    <Link
      href={href}
      data-slot="proximo"
      onClick={() => track({ nome: "next_clicked", slug: origem, props: { destino: href } })}
      className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-ink px-6 py-3 centro-otico text-center font-sans text-ui font-medium text-paper press hover:translate-y-(--hover-lift) sm:w-auto"
    >
      <span>Próximo: {titulo}</span>
    </Link>
  )
}
