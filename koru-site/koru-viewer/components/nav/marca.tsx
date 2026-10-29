import Link from "next/link"

import { cn } from "@/lib/utils"

/*
 * Marca "Korú" do cabeçalho (IDV-08): um componente só, usado no header do
 * leitor (components/nav/site-header.tsx) e no do admin
 * (components/admin/admin-nav.tsx). Leva sempre ao início do site.
 */
export function Marca({ className, atual }: { className?: string; atual?: boolean }) {
  return (
    <Link
      href="/"
      aria-current={atual ? "page" : undefined}
      data-slot="marca"
      className={cn("inline-flex min-h-11 items-center font-display text-marca font-extrabold", className)}
    >
      Korú
      <span className="sr-only"> · início</span>
    </Link>
  )
}
