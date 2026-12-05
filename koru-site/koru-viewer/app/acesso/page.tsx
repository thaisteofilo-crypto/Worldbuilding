import type { Metadata } from "next"

import { destinoSeguro } from "@/lib/acesso"

import { AcessoForm } from "./acesso-form"

/*
 * /acesso: tela de senha do portão do site (lib/acesso.ts, proxy.ts).
 * Sem cabeçalho nem rodapé: nada do site aparece antes da senha.
 */

export const metadata: Metadata = {
  title: "Acesso",
  robots: { index: false, follow: false },
}

type Busca = Promise<Record<string, string | string[] | undefined>>

export default async function Acesso({ searchParams }: { searchParams: Busca }) {
  const bruto = (await searchParams).next
  const next = destinoSeguro(Array.isArray(bruto) ? bruto[0] : bruto)
  return (
    <main className="flex min-h-svh items-center justify-center bg-paper px-[18px] sm:px-5">
      <div className="flex w-full max-w-[360px] flex-col items-start">
        <h1 className="font-display text-leitura-titulo font-light">Korú</h1>
        <p className="mt-3 text-ui">Digite a senha para entrar.</p>
        <AcessoForm next={next} />
      </div>
    </main>
  )
}
