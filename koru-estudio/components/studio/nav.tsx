"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  BookBookmarkIcon,
  BookOpenIcon,
  FlaskIcon,
  BooksIcon,
  BuildingsIcon,
  CloudSunIcon,
  CrownIcon,
  FilmSlateIcon,
  GavelIcon,
  GearSixIcon,
  GlobeHemisphereWestIcon,
  HouseIcon,
  LeafIcon,
  MagnifyingGlassIcon,
  MapTrifoldIcon,
  MaskHappyIcon,
  NotebookIcon,
  PaletteIcon,
  PawPrintIcon,
  PencilLineIcon,
  ScrollIcon,
  SealCheckIcon,
  SparkleIcon,
  TranslateIcon,
  TreeIcon,
  UserIcon,
  UsersThreeIcon,
} from "@phosphor-icons/react"

const ICONES_PASTA: Record<string, React.ElementType> = {
  "00": NotebookIcon,
  "01": MagnifyingGlassIcon,
  "02": ScrollIcon,
  "03": SparkleIcon,
  "04": MapTrifoldIcon,
  "05": CloudSunIcon,
  "06": TreeIcon,
  "07": LeafIcon,
  "08": PawPrintIcon,
  "09": UsersThreeIcon,
  "10": TranslateIcon,
  "11": CrownIcon,
  "12": GlobeHemisphereWestIcon,
  "13": PaletteIcon,
  "14": BuildingsIcon,
  "15": UserIcon,
  "16": MaskHappyIcon,
  "17": PencilLineIcon,
  "18": FilmSlateIcon,
  "19": BookBookmarkIcon,
  "20": SealCheckIcon,
}

import {
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

export interface NavData {
  pastas: { slug: string; numero: string; nome: string; arquivos: number }[]
  acervo: { slug: string; titulo: string }[]
}

function Item({
  href,
  label,
  icon: Icon,
  badge,
  active,
  prefix,
}: {
  href: string
  label: string
  icon?: React.ElementType
  badge?: number
  active: boolean
  prefix?: string
}) {
  return (
    <SidebarMenuItem>
      <SidebarMenuButton asChild size="sm" className="h-8 group-data-[collapsible=icon]:size-8!" isActive={active} tooltip={prefix ? `${prefix} ${label}` : label} closeOnSelect>
        <Link href={href} aria-current={active ? "page" : undefined}>
          {Icon ? <Icon aria-hidden="true" /> : <span aria-hidden="true" className="w-5 shrink-0 text-caption tabular-nums text-muted-foreground">{prefix}</span>}
          <span>{label}</span>
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  )
}

export function NavView({ pastas, acervo }: NavData) {
  const pathname = decodeURIComponent(usePathname())
  const is = (href: string) => pathname === href || pathname.startsWith(href + "/")
  return (
    <>
      <SidebarHeader>
        <Link href="/" className="px-2 font-display text-lead group-data-[collapsible=icon]:hidden">
          Korú estúdio
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Visão geral</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5">
              <Item href="/" label="Painel" icon={HouseIcon} active={pathname === "/"} />
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Processo</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5">
              {pastas.map((p) => (
                <Item key={p.slug} href={`/pasta/${p.slug}`} label={p.nome} prefix={p.numero} icon={ICONES_PASTA[p.numero] ?? NotebookIcon} active={is(`/pasta/${p.slug}`)} />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Acervo</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5">
              <Item href="/acervo" label="Todos os acervos" icon={BooksIcon} active={pathname === "/acervo"} />
              {acervo.map((g) => (
                <Item key={g.slug} href={`/acervo/${g.slug}`} label={g.titulo} icon={BooksIcon} active={is(`/acervo/${g.slug}`)} />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Pesquisas</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5">
              <Item href="/pesquisas#metodologia" label="Métodos dos estúdios" icon={FilmSlateIcon} active={pathname.startsWith("/pesquisas/01-pesquisa-e-referencias/metodologias")} />
              <Item href="/pesquisas" label="Relatórios e notas" icon={FlaskIcon} active={pathname === "/pesquisas"} />
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Decisões</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5">
              <Item href="/decisoes" label="Divergências" icon={GavelIcon} active={is("/decisoes")} />
              <Item href="/canone" label="Cânone" icon={SealCheckIcon} active={is("/canone")} />
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Sistema</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5">
              <Item href="/sistema/passo-a-passo" label="Passo a passo" icon={MapTrifoldIcon} active={is("/sistema/passo-a-passo")} />
              <Item href="/sistema/sistema-de-desenvolvimento" label="Sistema de desenvolvimento" icon={GearSixIcon} active={is("/sistema/sistema-de-desenvolvimento")} />
              <Item href="/sistema/guia-mestre" label="Guia mestre" icon={BookOpenIcon} active={is("/sistema/guia-mestre")} />
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <p className="px-2 text-caption text-muted-foreground group-data-[collapsible=icon]:hidden">Privado e local.</p>
      </SidebarFooter>
    </>
  )
}
