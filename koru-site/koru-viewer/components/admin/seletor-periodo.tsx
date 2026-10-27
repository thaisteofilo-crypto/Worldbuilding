"use client"

import * as React from "react"
import { usePathname, useRouter } from "next/navigation"

import type { PeriodoLeitoras } from "@/lib/contracts"
import { Segmented } from "@/components/ui/segmented"

const OPCOES = [
  { value: "hoje", label: "Hoje" },
  { value: "7d", label: "7 dias" },
  { value: "30d", label: "30 dias" },
] as const

/** Hoje / 7 dias / 30 dias (ANL-03): 1 toque troca o período pela URL. */
export function SeletorPeriodo({ periodo }: { periodo: PeriodoLeitoras }) {
  const router = useRouter()
  const pathname = usePathname()
  const [valor, setValor] = React.useState(periodo)
  const [pendente, iniciar] = React.useTransition()

  return (
    <div aria-busy={pendente || undefined}>
      <Segmented
        label="Período"
        options={OPCOES}
        value={valor}
        onValueChange={(v) => {
          setValor(v)
          iniciar(() => router.replace(`${pathname}?periodo=${v}`, { scroll: false }))
        }}
      />
    </div>
  )
}
