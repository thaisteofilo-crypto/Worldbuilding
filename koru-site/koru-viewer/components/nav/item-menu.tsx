import Link from "next/link"

import { cn } from "@/lib/utils"

/*
 * Item de menu do header (IDV-07/IDV-08): o mesmo no leitor e no admin.
 * Ativo = chip do Figma (Nav 21:52): mist-100 com fio 1px ink, raio 6,
 * rótulo Medium (pseudo atrás, sem mexer no layout nem no alvo de 44px);
 * hover inclina o rótulo (skewX −8°, só com ponteiro fino via group-hover).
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
        "group relative isolate inline-flex min-h-11 items-center px-1 text-nav",
        ativo &&
          "font-medium before:absolute before:inset-x-[-8px] before:inset-y-[6px] before:-z-10 before:rounded-sm before:border before:border-ink before:bg-mist-100",
        className
      )}
    >
      <span className="inline-block transition-transform duration-300 ease-[ease] group-hover:[transform:skewX(-8deg)]">
        {children}
      </span>
    </Link>
  )
}
