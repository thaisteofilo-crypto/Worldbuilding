/*
 * Rodapé curto (P4, NAV-01). Assinatura congelada: `SiteFooter()`.
 * #1C1C1C com a marca, 1 linha e o Instagram (05 §9.11, versão Korú).
 * O endereço do Instagram vem de NEXT_PUBLIC_KORU_INSTAGRAM_URL; sem ele o
 * link não aparece (nunca um link quebrado). Abaixo do conteúdo fica o
 * espaço do mini-player (--player-h) e da safe-area.
 */

import Link from "next/link"

const INSTAGRAM = process.env.NEXT_PUBLIC_KORU_INSTAGRAM_URL

export function SiteFooter() {
  return (
    <footer
      data-slot="site-footer"
      data-surface="dark"
      className="bg-ink-soft pb-[calc(var(--player-h)+env(safe-area-inset-bottom))] text-paper"
    >
      <div className="site-container flex flex-col items-center gap-4 py-12 text-center md:flex-row md:justify-between md:py-10 md:text-left">
        <Link href="/" className="inline-flex min-h-11 items-center font-display text-[1.5rem] leading-none">
          KORÚ
        </Link>
        <p className="text-ui">Um mundo cuja física é baseada em memória.</p>
        {INSTAGRAM ? (
          <a
            href={INSTAGRAM}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center rounded-full border border-paper px-4 text-ui"
          >
            Instagram
            <span className="sr-only"> (abre em nova aba)</span>
          </a>
        ) : (
          <span aria-hidden="true" className="hidden md:block md:w-[7.5rem]" />
        )}
      </div>
    </footer>
  )
}
