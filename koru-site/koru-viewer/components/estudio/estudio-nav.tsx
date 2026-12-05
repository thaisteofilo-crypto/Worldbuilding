"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  BookBookmarkIcon, BookOpenIcon, BooksIcon, BuildingsIcon, CloudSunIcon, CrownIcon, FilmSlateIcon,
  FlaskIcon, GavelIcon, GearSixIcon, GlobeHemisphereWestIcon, HouseIcon, LeafIcon, MagnifyingGlassIcon,
  MapTrifoldIcon, MaskHappyIcon, NotebookIcon, PaletteIcon, PawPrintIcon, PencilLineIcon, ScrollIcon,
  SealCheckIcon, SparkleIcon, TranslateIcon, TreeIcon, UserIcon, UsersThreeIcon, type Icon as PhIcon,
} from "@phosphor-icons/react"

import { cn } from "@/lib/utils"

export interface EstudioNavData {
  pastas: { slug: string; numero: string; nome: string }[]
  acervo: { slug: string; titulo: string }[]
}

const B = "/estudio"

/* Mesmo mapa de ícones do estúdio local (koru-estudio/components/studio/nav.tsx). */
const ICONES_PASTA: Record<string, PhIcon> = {
  "00": NotebookIcon, "01": MagnifyingGlassIcon, "02": ScrollIcon, "03": SparkleIcon, "04": MapTrifoldIcon,
  "05": CloudSunIcon, "06": TreeIcon, "07": LeafIcon, "08": PawPrintIcon, "09": UsersThreeIcon,
  "10": TranslateIcon, "11": CrownIcon, "12": GlobeHemisphereWestIcon, "13": PaletteIcon, "14": BuildingsIcon,
  "15": UserIcon, "16": MaskHappyIcon, "17": PencilLineIcon, "18": FilmSlateIcon, "19": BookBookmarkIcon,
  "20": SealCheckIcon,
}

function Item({ href, label, icone: Icone, ativo }: { href: string; label: string; icone: PhIcon; ativo: boolean }) {
  return (
    <li>
      <Link
        href={href}
        aria-current={ativo ? "page" : undefined}
        className={cn(
          "flex min-h-9 items-center gap-2 rounded-sm px-2 py-1.5 text-ui text-ink transition-colors hover:bg-mist-200",
          ativo && "bg-mist-200 font-medium shadow-marcado"
        )}
      >
        <Icone aria-hidden="true" className="size-4 shrink-0 text-ink-muted" />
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
        <Item href={B} label="Painel" icone={HouseIcon} ativo={pathname === B} />
      </Grupo>
      <Grupo titulo="Processo">
        {pastas.map((p) => (
          <Item key={p.slug} href={`${B}/pasta/${p.slug}`} label={p.nome} icone={ICONES_PASTA[p.numero] ?? NotebookIcon} ativo={is(`${B}/pasta/${p.slug}`)} />
        ))}
      </Grupo>
      <Grupo titulo="Acervo">
        <Item href={`${B}/acervo`} label="Todos os acervos" icone={BooksIcon} ativo={pathname === `${B}/acervo`} />
        {acervo.map((g) => (
          <Item key={g.slug} href={`${B}/acervo/${g.slug}`} label={g.titulo} icone={BooksIcon} ativo={is(`${B}/acervo/${g.slug}`)} />
        ))}
      </Grupo>
      <Grupo titulo="Pesquisas">
        <Item href={`${B}/pesquisas#metodologia`} label="Métodos dos estúdios" icone={FilmSlateIcon} ativo={pathname.startsWith(`${B}/pesquisas/01-pesquisa-e-referencias/metodologias`)} />
        <Item href={`${B}/pesquisas`} label="Relatórios e notas" icone={FlaskIcon} ativo={pathname === `${B}/pesquisas`} />
      </Grupo>
      <Grupo titulo="Decisões">
        <Item href={`${B}/decisoes`} label="Divergências" icone={GavelIcon} ativo={is(`${B}/decisoes`)} />
        <Item href={`${B}/canone`} label="Cânone" icone={SealCheckIcon} ativo={is(`${B}/canone`)} />
      </Grupo>
      <Grupo titulo="Sistema">
        <Item href={`${B}/sistema/passo-a-passo`} label="Passo a passo" icone={MapTrifoldIcon} ativo={is(`${B}/sistema/passo-a-passo`)} />
        <Item href={`${B}/sistema/sistema-de-desenvolvimento`} label="Sistema de desenvolvimento" icone={GearSixIcon} ativo={is(`${B}/sistema/sistema-de-desenvolvimento`)} />
        <Item href={`${B}/sistema/guia-mestre`} label="Guia mestre" icone={BookOpenIcon} ativo={is(`${B}/sistema/guia-mestre`)} />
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
