import ReactMarkdown, { type Components } from "react-markdown"
import remarkGfm from "remark-gfm"

import { cn } from "@/lib/utils"

/* Tipografia do markdown com os tokens da muundo. Links http abrem em nova aba. */
const components: Components = {
  h1: (p) => <h1 className="mt-2 font-display text-heading text-foreground" {...p} />,
  h2: (p) => <h2 className="mt-10 font-display text-heading-sm text-foreground" {...p} />,
  h3: (p) => <h3 className="mt-6 text-lead font-bold text-foreground" {...p} />,
  h4: (p) => <h4 className="mt-4 text-body font-bold text-foreground" {...p} />,
  p: (p) => <p className="max-w-(--measure) text-body text-foreground" {...p} />,
  ul: (p) => <ul className="flex max-w-(--measure) list-disc flex-col gap-1.5 pl-6 text-body marker:text-muted-foreground" {...p} />,
  ol: (p) => <ol className="flex max-w-(--measure) list-decimal flex-col gap-1.5 pl-6 text-body marker:text-muted-foreground" {...p} />,
  blockquote: (p) => <blockquote className="max-w-(--measure) border-l-2 border-border pl-4 text-muted-foreground" {...p} />,
  hr: () => <hr className="border-border" />,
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
    <code className={cn("rounded-control bg-surface px-1 py-0.5 font-mono text-[0.9em]", className)} {...p} />
  ),
  pre: (p) => <pre className="overflow-x-auto rounded-(--dashboard-kpi-radius) bg-surface p-4 text-body-sm [&_code]:bg-transparent [&_code]:p-0" {...p} />,
  table: (p) => (
    <div className="overflow-x-auto rounded-(--dashboard-kpi-radius) bg-surface">
      <table className="w-full min-w-[76rem] border-collapse text-left text-body-sm" {...p} />
    </div>
  ),
  th: (p) => <th className="border-b border-border px-3 py-2.5 align-bottom text-ui font-bold text-foreground" {...p} />,
  td: (p) => <td className="min-w-32 max-w-96 border-b border-border px-3 py-2.5 align-top break-words text-foreground" {...p} />,
}

export function Markdown({ children, className }: { children: string; className?: string }) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-4", className)}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {children}
      </ReactMarkdown>
    </div>
  )
}
