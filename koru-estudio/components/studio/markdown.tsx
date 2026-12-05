import ReactMarkdown, { type Components } from "react-markdown"
import remarkGfm from "remark-gfm"

import { cn } from "@/lib/utils"

/* Tipografia de leitura do estúdio: corpo em 15px, medida de ~72 caracteres,
   text-pretty contra viúvas e órfãs, títulos contidos. Links http abrem em nova aba. */
const medida = "max-w-[72ch] text-pretty"

const components: Components = {
  h1: (p) => <h1 className="font-display text-heading-sm text-foreground text-balance" {...p} />,
  h2: (p) => <h2 className="mt-8 border-t border-border-subtle pt-6 font-display text-lead text-foreground text-balance first:mt-0 first:border-0 first:pt-0" {...p} />,
  h3: (p) => <h3 className="mt-4 text-ui font-bold text-foreground text-balance" {...p} />,
  h4: (p) => <h4 className="mt-3 text-body-sm font-bold text-foreground" {...p} />,
  p: (p) => <p className={cn(medida, "text-ui leading-relaxed text-foreground")} {...p} />,
  ul: (p) => <ul className={cn(medida, "flex list-disc flex-col gap-1 pl-5 text-ui leading-relaxed marker:text-muted-foreground")} {...p} />,
  ol: (p) => <ol className={cn(medida, "flex list-decimal flex-col gap-1 pl-5 text-ui leading-relaxed marker:text-muted-foreground")} {...p} />,
  li: (p) => <li className="pl-1" {...p} />,
  blockquote: (p) => <blockquote className={cn(medida, "border-l-2 border-border pl-4 text-muted-foreground")} {...p} />,
  hr: () => <hr className="border-border-subtle" />,
  a: ({ href = "", children, ...rest }) => {
    const externo = /^https?:\/\//.test(href)
    return (
      <a
        href={href}
        className="break-words underline underline-offset-2 hover:text-primary"
        {...(externo ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...rest}
      >
        {children}
      </a>
    )
  },
  code: ({ className, ...p }) => (
    <code className={cn("rounded-control bg-surface-active/60 px-1 py-px font-mono text-[0.85em]", className)} {...p} />
  ),
  pre: (p) => (
    <pre
      className="max-w-[72ch] overflow-x-auto rounded-(--dashboard-kpi-radius) border border-border-subtle bg-background p-4 font-mono text-body-sm leading-relaxed [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-[1em]"
      {...p}
    />
  ),
  table: (p) => (
    <div className="overflow-x-auto rounded-(--dashboard-kpi-radius) border border-border-subtle">
      <table className="w-full border-collapse text-left text-body-sm" {...p} />
    </div>
  ),
  th: (p) => (
    <th
      className="border-b border-border bg-background px-3 py-2 align-bottom text-caption font-bold tracking-wide text-muted-foreground uppercase"
      {...p}
    />
  ),
  td: (p) => (
    <td className="min-w-[8rem] max-w-[28rem] border-b border-border-subtle px-3 py-2 align-top break-words text-pretty text-foreground" {...p} />
  ),
}

export function Markdown({ children, className }: { children: string; className?: string }) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-3", className)}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {children}
      </ReactMarkdown>
    </div>
  )
}
