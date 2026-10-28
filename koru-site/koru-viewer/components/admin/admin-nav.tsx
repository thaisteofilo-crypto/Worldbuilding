"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "@/lib/utils"

/*
 * As 3 portas do admin (ADM-01): Escrever · Leitoras · Arquivo.
 * Cabem numa linha a 320px, então não há menu escondido no celular.
 */
const PORTAS = [
  { href: "/admin", rotulo: "Escrever", ativa: (p: string) => p === "/admin" || p.startsWith("/admin/texto") },
  { href: "/admin/leitoras", rotulo: "Leitoras", ativa: (p: string) => p.startsWith("/admin/leitoras") },
  { href: "/admin/arquivo", rotulo: "Arquivo", ativa: (p: string) => p.startsWith("/admin/arquivo") },
] as const

export function AdminNav() {
  const pathname = usePathname() ?? "/admin"
  return (
    <header className="sticky top-0 z-40 border-b border-ink bg-paper pt-safe pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]">
      <div className="mx-auto flex h-14 max-w-[960px] items-center gap-2 px-[var(--gutter)] sm:gap-3 sm:px-5">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center font-display text-nav font-extrabold uppercase tracking-[0.04em]"
          aria-label="Korú, abrir o site"
        >
          Korú
        </Link>
        <nav aria-label="Admin" className="ml-auto">
          <ul className="flex items-center min-[360px]:gap-1 sm:gap-2">
            {PORTAS.map((porta) => {
              const ativa = porta.ativa(pathname)
              return (
                <li key={porta.href}>
                  <Link
                    href={porta.href}
                    aria-current={ativa ? "page" : undefined}
                    className={cn(
                      "inline-flex h-11 items-center rounded-sm border px-1.5 text-ui min-[360px]:px-2.5 sm:px-3.5",
                      ativa ? "border-mist-200 bg-tint font-bold" : "border-transparent hover:bg-mist-50"
                    )}
                  >
                    {porta.rotulo}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
      </div>
    </header>
  )
}
