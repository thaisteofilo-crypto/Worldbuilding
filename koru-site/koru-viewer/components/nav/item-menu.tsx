import Link from "next/link"

import { cn } from "@/lib/utils"

/*
 * Item de menu do header (IDV-07/IDV-08): o mesmo no leitor e no admin.
 * Ativo = sublinhado + fundo tint atrás (pseudo, sem mexer no layout);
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
          "underline decoration-1 underline-offset-[6px] before:absolute before:inset-x-[-10px] before:inset-y-[7px] before:-z-10 before:rounded-sm before:border before:border-mist-200 before:bg-tint",
        className
      )}
    >
      <span className="inline-block transition-transform duration-300 ease-[ease] group-hover:[transform:skewX(-8deg)]">
        {children}
      </span>
    </Link>
  )
}
