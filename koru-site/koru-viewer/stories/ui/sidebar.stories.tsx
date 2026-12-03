import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { BookOpenIcon, GearIcon, HouseIcon, UsersIcon } from "@phosphor-icons/react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuCollapsible,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarSeparator,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { Topbar, TopbarActions } from "@/components/ui/topbar"

/*
 * Barra lateral. Itens em pílula (repouso ink-muted, ativo mist-100 com
 * peso 500), nenhum abaixo de 44px; no modo ícone viram círculos com dica.
 * Atalho Ctrl/Cmd + B alterna. No celular vira a gaveta do Korú.
 */
function Navegacao({ ativo = "inicio", desabilitado = false }: { ativo?: string; desabilitado?: boolean }) {
  return (
    <>
      <SidebarHeader>
        <span className="font-display text-marca font-light group-data-[collapsible=icon]:hidden">Korú</span>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Mundo</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton isActive={ativo === "inicio"} tooltip="Início">
                  <HouseIcon aria-hidden="true" />
                  <span>Início</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton isActive={ativo === "livro"} tooltip="Livro">
                  <BookOpenIcon aria-hidden="true" />
                  <span>Livro</span>
                </SidebarMenuButton>
                <SidebarMenuBadge>6</SidebarMenuBadge>
              </SidebarMenuItem>
              <SidebarMenuCollapsible label="Personagens" icon={<UsersIcon aria-hidden="true" />} defaultOpen>
                <SidebarMenuSubItem>
                  <SidebarMenuSubButton isActive>Temiku</SidebarMenuSubButton>
                </SidebarMenuSubItem>
                <SidebarMenuSubItem>
                  <SidebarMenuSubButton>Amara</SidebarMenuSubButton>
                </SidebarMenuSubItem>
              </SidebarMenuCollapsible>
              {desabilitado && (
                <SidebarMenuItem>
                  <SidebarMenuButton disabled tooltip="Em breve">
                    <GearIcon aria-hidden="true" />
                    <span>Em breve</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarSeparator />
        <SidebarGroup>
          <SidebarGroupLabel>Carregando</SidebarGroupLabel>
          <SidebarMenu>
            <SidebarMenuSkeleton showIcon />
            <SidebarMenuSkeleton />
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenuButton size="sm">
          <GearIcon aria-hidden="true" />
          <span>Configurações</span>
        </SidebarMenuButton>
      </SidebarFooter>
    </>
  )
}

function Casca({
  collapsible = "icon",
  variant = "sidebar",
  defaultOpen = true,
  desabilitado,
}: {
  collapsible?: "offcanvas" | "icon" | "none"
  variant?: "sidebar" | "floating" | "inset"
  defaultOpen?: boolean
  desabilitado?: boolean
}) {
  return (
    <SidebarProvider defaultOpen={defaultOpen} className="min-h-[480px]">
      <Sidebar collapsible={collapsible} variant={variant}>
        <Navegacao desabilitado={desabilitado} />
      </Sidebar>
      <SidebarInset>
        <Topbar>
          <SidebarTrigger />
          <TopbarActions />
        </Topbar>
        <div className="p-6 text-ui">Conteúdo da página.</div>
      </SidebarInset>
    </SidebarProvider>
  )
}

const meta = {
  title: "UI/Sidebar",
  component: SidebarProvider,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof SidebarProvider>
export default meta
type Story = StoryObj<typeof meta>

export const ModoIcone: Story = { render: () => <Casca /> }
export const Offcanvas: Story = { render: () => <Casca collapsible="offcanvas" /> }
export const Flutuante: Story = { render: () => <Casca variant="floating" /> }
export const Embutida: Story = { render: () => <Casca variant="inset" /> }
export const Recolhida: Story = { render: () => <Casca defaultOpen={false} /> }
export const ComItemDesabilitado: Story = { render: () => <Casca desabilitado /> }
