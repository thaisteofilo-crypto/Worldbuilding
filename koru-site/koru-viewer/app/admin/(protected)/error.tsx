"use client"

import { Button } from "@/components/ui/button"

/* Erro do admin: uma frase e 1 ação (HEU-02, HEU-05). */
export default function AdminErro({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-start gap-4 py-10">
      <p className="font-serif text-obra">Esta tela não carregou.</p>
      <Button variant="secundaria" onClick={() => reset()}>
        Tentar de novo
      </Button>
    </div>
  )
}
