import Link from "next/link"

/* Linha de índice do admin: a linha inteira é o link, fio de 1px embaixo (05 §9.5). */
export function LinhaIndice({ href, titulo, legenda }: { href: string; titulo: string; legenda?: string }) {
  return (
    <li className="border-b border-ink">
      <Link
        href={href}
        className="group flex min-h-14 items-center gap-3 px-1 py-3 transition-[background-color] duration-150 hover:bg-mist-50"
      >
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="font-serif text-obra font-bold md:font-normal md:wght-hover">{titulo}</span>
          {legenda && <span className="text-caption">{legenda}</span>}
        </span>
        <span aria-hidden="true" className="text-ui">
          →
        </span>
      </Link>
    </li>
  )
}
