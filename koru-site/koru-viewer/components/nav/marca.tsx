import Link from "next/link"

import { cn } from "@/lib/utils"

/*
 * Marca "Korú" do cabeçalho do leitor (IDV-08, components/nav/site-header.tsx).
 * Leva sempre ao início do site. (O admin não usa mais: lá a marca é texto.)
 * RESP-02: alvo de ao menos 44×44 (min-w-11), mesmo com a palavra curta.
 */
export function Marca({ className, atual }: { className?: string; atual?: boolean }) {
  return (
    <Link
      href="/"
      aria-current={atual ? "page" : undefined}
      data-slot="marca"
      className={cn("inline-flex min-h-11 min-w-11 items-center justify-center font-display text-marca font-light", className)}
    >
      Korú
      <span className="sr-only"> · início</span>
    </Link>
  )
}
