import Link from "next/link"

/*
 * Abas do Arquivo (ADM-01): agrupa telas irmãs atrás de uma porta só.
 * Links simples (sem JS), a aba atual leva aria-current="page".
 */
export function Abas({ itens, atual, rotulo }: { itens: { href: string; titulo: string }[]; atual: string; rotulo: string }) {
  return (
    <nav aria-label={rotulo} className="-mx-1 overflow-x-auto">
      <ul className="flex min-w-max gap-1 border-b border-ink">
        {itens.map((i) => {
          const ativa = i.href === atual
          return (
            <li key={i.href}>
              <Link
                href={i.href}
                aria-current={ativa ? "page" : undefined}
                className={`inline-flex min-h-11 items-center px-3 text-ui ${ativa ? "border-b-2 border-ink font-medium" : "hover:bg-mist-50"}`}
              >
                {i.titulo}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export const ABAS_IMAGENS = [
  { href: "/admin/arquivo/imagens", titulo: "Todas" },
  { href: "/admin/arquivo/imagens/capa", titulo: "Capas" },
  { href: "/admin/arquivo/imagens/personagem", titulo: "Personagens" },
  { href: "/admin/arquivo/imagens/home", titulo: "Home" },
  { href: "/admin/arquivo/imagens/galeria", titulo: "Galeria" },
]

export const ABAS_LEITORAS = [
  { href: "/admin/arquivo/conversas", titulo: "Perguntas ao mundo" },
  { href: "/admin/arquivo/cadastros", titulo: "Cadastros" },
]
