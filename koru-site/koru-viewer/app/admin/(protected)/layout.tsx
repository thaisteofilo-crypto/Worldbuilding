import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { AdminNav } from "@/components/admin/admin-nav"
import { isAdmin } from "@/lib/auth/require-admin"

// O admin depende da sessão: nunca é pré-renderizado.
export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin · Korú" },
  robots: { index: false, follow: false },
}

/*
 * Admin: um login só (o da autora, com papel admin, contrato P6) e 3 portas.
 * Sem papel de admin, volta para /entrar e depois retorna para cá.
 */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!(await isAdmin())) redirect("/entrar?next=/admin")

  return (
    <div className="min-h-svh bg-paper text-ink">
      <a
        href="#admin-conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-full focus:bg-paper focus:px-3 focus:py-2"
      >
        Pular para o conteúdo
      </a>
      <AdminNav />
      {/* HEU-02, MOV-02: o conteúdo que chega no lugar do esqueleto entra por opacidade (200ms). */}
      <main id="admin-conteudo" tabIndex={-1} className="mx-auto min-h-svh w-full max-w-[960px] px-[var(--gutter)] pb-24 pt-6 sm:px-5 sm:pt-10">
        <div className="chega">{children}</div>
      </main>
    </div>
  )
}
