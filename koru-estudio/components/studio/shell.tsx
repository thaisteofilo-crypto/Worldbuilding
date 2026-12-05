import { Sidebar, SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { Topbar, TopbarBreadcrumb } from "@/components/ui/topbar"
import { AppNav } from "./app-nav"

/* Mesma estrutura do template Dashboard (barra lateral + barra superior + page-container), para as páginas internas. */
export function Shell({
  title,
  description,
  breadcrumb,
  actions,
  children,
}: {
  title: React.ReactNode
  description?: React.ReactNode
  breadcrumb?: string
  actions?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <SidebarProvider defaultOpen className="min-h-dvh">
      <Sidebar collapsible="icon">
        <AppNav />
      </Sidebar>
      <SidebarInset aria-labelledby="titulo-pagina">
        <Topbar>
          <SidebarTrigger className="mr-auto md:mr-0" />
          {breadcrumb && <TopbarBreadcrumb className="mr-auto pl-3">{breadcrumb}</TopbarBreadcrumb>}
        </Topbar>
        <div className="page-container flex flex-col gap-8 py-6 md:py-8">
          <header className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex min-w-0 flex-col gap-1">
              <h1 id="titulo-pagina" className="font-display text-heading text-foreground">
                {title}
              </h1>
              {description && <p className="max-w-(--measure) text-body text-muted-foreground">{description}</p>}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
          </header>
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
