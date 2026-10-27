"use client"

/*
 * Erro ao abrir um texto (HEU-02): 1 frase e 1 ação, sem código técnico.
 */

import { Button } from "@/components/ui/button"

export function ErroLeitura({ tentarDeNovo }: { tentarDeNovo: () => void }) {
  return (
    <section className="site-container flex min-h-[60svh] flex-col items-center justify-center gap-6 py-20 text-center">
      <h1 className="max-w-[24ch] text-balance font-serif text-[1.75rem] font-medium leading-tight">
        Este texto não abriu agora.
      </h1>
      <Button onClick={tentarDeNovo}>Tentar de novo</Button>
    </section>
  )
}
