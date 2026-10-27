/*
 * STUB P0 → dono na onda 1: P4.
 * Assinatura final congelada: `SiteFooter()`.
 * Provisório: rodapé curto em #1C1C1C com a marca e 1 linha.
 * Pendente da P4: link do Instagram (endereço a confirmar com a autora).
 */

import Link from "next/link"

export function SiteFooter() {
  return (
    <footer data-slot="site-footer" data-surface="dark" className="bg-ink-soft pb-[env(safe-area-inset-bottom)] text-paper">
      <div className="site-container flex flex-col items-start gap-3 py-10 md:flex-row md:items-center md:justify-between">
        <Link href="/" className="inline-flex min-h-11 items-center font-display text-[1.5rem] leading-none">
          KORÚ
        </Link>
        <p className="text-ui">Um mundo cuja física é baseada em memória.</p>
      </div>
    </footer>
  )
}
