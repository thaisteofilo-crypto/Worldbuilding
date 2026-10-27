"use client"

import { ErroLeitura } from "@/components/leitura/erro-leitura"

export default function Erro({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <ErroLeitura tentarDeNovo={reset} />
}
