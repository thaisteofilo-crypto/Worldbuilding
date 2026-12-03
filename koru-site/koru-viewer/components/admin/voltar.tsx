import Link from "next/link"
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/ssr"

/*
 * "Voltar" do admin (ADMIN-UX): uma só forma em todas as telas internas,
 * com a seta do Phosphor (nada de "←" digitado) e o mesmo nome da porta
 * da navegação ("Escrever", "Leitoras", "Arquivo"), para a autora reconhecer
 * para onde vai. Alvo de 44px.
 */
export function Voltar({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      data-slot="voltar"
      className="inline-flex min-h-11 items-center gap-2 self-start text-ui underline underline-offset-4"
    >
      <ArrowLeftIcon size={16} aria-hidden="true" />
      {children}
    </Link>
  )
}
