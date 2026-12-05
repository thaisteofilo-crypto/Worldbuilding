/*
 * Cabeçalho de cada página do estúdio: trilha, título, descrição e ações.
 * A navegação lateral fica no layout (app/(viewer)/estudio/layout.tsx).
 */
export function EstudioShell({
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
    <div className="flex min-w-0 flex-col gap-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-2">
          {breadcrumb && <p className="text-caption text-ink-muted">{breadcrumb}</p>}
          <h1 className="font-display text-leitura-secao font-light text-balance text-ink">{title}</h1>
          {description && <p className="max-w-[72ch] text-ui text-pretty text-ink-muted">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </header>
      {children}
    </div>
  )
}

/** Bloco em areia, cantos de 12px (o "surface" do estúdio). */
export const painel = "rounded-md bg-mist-100 p-5"
