"use client"

import { ErroLeitoras } from "@/components/admin/leitoras"

/* Erro (HEU-11): uma frase, o que continua funcionando e duas saídas. Mesmo respiro das seções (ADM-11: 32/48). */
export default function LeitorasErro({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="flex flex-col gap-8 md:gap-12">
      <h1 className="font-display text-title font-light md:text-title-lg">Leitoras</h1>
      <ErroLeitoras onTentar={() => reset()} />
    </div>
  )
}
