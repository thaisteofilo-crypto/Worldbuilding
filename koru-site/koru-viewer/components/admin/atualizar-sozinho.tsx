"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

/** Recarrega os dados do servidor a cada `segundos` com a aba visível (ADM-04, ANL-03). */
export function AtualizarSozinho({ segundos = 60 }: { segundos?: number }) {
  const router = useRouter()
  useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh()
    }, segundos * 1000)
    return () => clearInterval(id)
  }, [router, segundos])
  return null
}
