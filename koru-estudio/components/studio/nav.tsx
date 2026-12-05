"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  BookOpenIcon,
  BooksIcon,
  GavelIcon,
  GearSixIcon,
  HouseIcon,
  SealCheckIcon,
} from "@phosphor-icons/react"

import {
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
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
      <SidebarMenuButton asChild isActive={active} tooltip={label} closeOnSelect>
        <Link href={href} aria-current={active ? "page" : undefined}>
          {Icon ? <Icon aria-hidden="true" /> : <span aria-hidden="true" className="w-5 shrink-0 text-caption tabular-nums text-muted-foreground">{prefix}</span>}
          <span>{label}</span>
        </Link>
      </SidebarMenuButton>
      {badge !== undefined && <SidebarMenuBadge>{badge}</SidebarMenuBadge>}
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
            <SidebarMenu>
              <Item href="/" label="Painel" icon={HouseIcon} active={pathname === "/"} />
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Processo</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {pastas.map((p) => (
                <Item key={p.slug} href={`/pasta/${p.slug}`} label={p.nome} prefix={p.numero} badge={p.arquivos} active={is(`/pasta/${p.slug}`)} />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Acervo</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {acervo.map((g) => (
                <Item key={g.slug} href={`/acervo/${g.slug}`} label={g.titulo} icon={BooksIcon} active={is(`/acervo/${g.slug}`)} />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Decisões</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <Item href="/decisoes" label="Divergências" icon={GavelIcon} active={is("/decisoes")} />
              <Item href="/canone" label="Cânone" icon={SealCheckIcon} active={is("/canone")} />
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Sistema</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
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
