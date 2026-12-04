import Link from "next/link"

import { cn } from "@/lib/utils"

/*
 * Item de menu do header (IDV-07/IDV-08): o mesmo no leitor e no admin.
 * Ativo = chip do Figma (Nav 21:52): mist-100 com fio 1px ink, raio 6,
 * rótulo em negrito 700 (NAV-01, IDV-07: ativo = negrito ou sublinhado;
 * pseudo atrás, sem mexer no layout nem no alvo de 44px);
 * hover inclina o rótulo (skewX −8°, 200ms ease-out, só com ponteiro fino:
 * a variante hover: do globals.css já exige mouse; sob reduce não inclina).
 * RESP-02: alvo de ao menos 44×44 (min-w-11), mesmo em rótulos curtos ("Livro").
 */
export function ItemMenu({
  href,
  ativo,
  children,
  className,
}: {
  href: string
  ativo: boolean
  children: React.ReactNode
  className?: string
}) {
  return (
    <Link
      href={href}
      aria-current={ativo ? "page" : undefined}
      className={cn(
        "centro-otico group relative isolate inline-flex min-h-11 min-w-11 items-center justify-center px-1 text-nav",
        ativo &&
          "font-bold before:absolute before:inset-x-[-8px] before:inset-y-[6px] before:-z-10 before:rounded-full before:border before:border-ink before:bg-mist-100",
        className
      )}
    >
      <span className="inline-block transition-transform duration-200 ease-out group-hover:[transform:skewX(-8deg)] motion-reduce:group-hover:[transform:none]">
        {children}
      </span>
    </Link>
  )
}
