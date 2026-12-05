"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "@/lib/utils"

export interface EstudioNavData {
  pastas: { slug: string; numero: string; nome: string }[]
  acervo: { slug: string; titulo: string }[]
}

const B = "/estudio"

function Item({ href, label, prefixo, ativo }: { href: string; label: string; prefixo?: string; ativo: boolean }) {
  return (
    <li>
      <Link
        href={href}
        aria-current={ativo ? "page" : undefined}
        className={cn(
          "flex min-h-9 items-baseline gap-2 rounded-sm px-2 py-1.5 text-ui text-ink transition-colors hover:bg-mist-200",
          ativo && "bg-mist-200 font-medium shadow-marcado"
        )}
      >
        {prefixo && <span aria-hidden="true" className="w-5 shrink-0 text-caption text-ink-muted tabular-nums">{prefixo}</span>}
        <span className="min-w-0">{label}</span>
      </Link>
    </li>
  )
}

function Grupo({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <p className="px-2 text-caption font-medium tracking-wide text-ink-muted uppercase">{titulo}</p>
      <ul className="flex flex-col gap-0.5">{children}</ul>
    </div>
  )
}

function Lista({ pastas, acervo }: EstudioNavData) {
  const pathname = decodeURIComponent(usePathname())
  const is = (href: string) => pathname === href || pathname.startsWith(href + "/")
  return (
    <div className="flex flex-col gap-6">
      <Grupo titulo="Visão geral">
        <Item href={B} label="Painel" ativo={pathname === B} />
      </Grupo>
      <Grupo titulo="Processo">
        {pastas.map((p) => (
          <Item key={p.slug} href={`${B}/pasta/${p.slug}`} label={p.nome} prefixo={p.numero} ativo={is(`${B}/pasta/${p.slug}`)} />
        ))}
      </Grupo>
      <Grupo titulo="Acervo">
        <Item href={`${B}/acervo`} label="Todos os acervos" ativo={pathname === `${B}/acervo`} />
        {acervo.map((g) => (
          <Item key={g.slug} href={`${B}/acervo/${g.slug}`} label={g.titulo} ativo={is(`${B}/acervo/${g.slug}`)} />
        ))}
      </Grupo>
      <Grupo titulo="Pesquisas">
        <Item href={`${B}/pesquisas#metodologia`} label="Métodos dos estúdios" ativo={pathname.startsWith(`${B}/pesquisas/01-pesquisa-e-referencias/metodologias`)} />
        <Item href={`${B}/pesquisas`} label="Relatórios e notas" ativo={pathname === `${B}/pesquisas`} />
      </Grupo>
      <Grupo titulo="Decisões">
        <Item href={`${B}/decisoes`} label="Divergências" ativo={is(`${B}/decisoes`)} />
        <Item href={`${B}/canone`} label="Cânone" ativo={is(`${B}/canone`)} />
      </Grupo>
      <Grupo titulo="Sistema">
        <Item href={`${B}/sistema/passo-a-passo`} label="Passo a passo" ativo={is(`${B}/sistema/passo-a-passo`)} />
        <Item href={`${B}/sistema/sistema-de-desenvolvimento`} label="Sistema de desenvolvimento" ativo={is(`${B}/sistema/sistema-de-desenvolvimento`)} />
        <Item href={`${B}/sistema/guia-mestre`} label="Guia mestre" ativo={is(`${B}/sistema/guia-mestre`)} />
      </Grupo>
    </div>
  )
}

/*
 * Navegação do estúdio. Desktop (lg+): coluna lateral fixa ao rolar.
 * Celular e tablet: recolhida num <details>, sem JS para abrir.
 */
export function EstudioNav(props: EstudioNavData) {
  return (
    <>
      <details className="group rounded-md bg-mist-100 lg:hidden">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between px-4 text-ui font-medium text-ink [&::-webkit-details-marker]:hidden">
          Navegar no estúdio
          <span aria-hidden="true" className="text-ink-muted transition-transform group-open:rotate-180">▾</span>
        </summary>
        <nav aria-label="Estúdio" className="px-2 pb-4">
          <Lista {...props} />
        </nav>
      </details>
      <nav
        aria-label="Estúdio"
        className="sticky top-[calc(var(--header-h)+1.5rem)] hidden max-h-[calc(100svh-var(--header-h)-3rem)] overflow-y-auto pr-2 lg:block"
      >
        <Lista {...props} />
      </nav>
    </>
  )
}
