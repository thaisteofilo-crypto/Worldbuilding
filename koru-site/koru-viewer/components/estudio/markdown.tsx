import type { ComponentProps } from "react"
import { MDXRemote } from "next-mdx-remote/rsc"
import remarkGfm from "remark-gfm"

import { cn } from "@/lib/utils"

/*
 * Leitura de .md do estúdio. Markdown puro (format "md"): os arquivos de
 * criacao/ não são MDX, então < e { soltos não quebram a página e HTML cru é
 * ignorado. Tipografia do site (Hanken no texto, Inter Tight 300 nos títulos),
 * medida de ~72 caracteres e text-pretty contra viúvas e órfãs.
 * Links http abrem em nova aba.
 */
const medida = "max-w-[72ch] text-pretty"

const components = {
  h1: (p: ComponentProps<"h1">) => <h1 className="font-display text-leitura-sub font-light text-balance text-ink" {...p} />,
  h2: (p: ComponentProps<"h2">) => (
    <h2
      className="mt-8 border-t border-mist-200 pt-6 font-display text-leitura-sub font-light text-balance text-ink first:mt-0 first:border-0 first:pt-0"
      {...p}
    />
  ),
  h3: (p: ComponentProps<"h3">) => <h3 className="mt-4 text-ui font-bold text-balance text-ink" {...p} />,
  h4: (p: ComponentProps<"h4">) => <h4 className="mt-3 text-ui font-medium text-ink" {...p} />,
  p: (p: ComponentProps<"p">) => <p className={cn(medida, "text-ui text-ink")} {...p} />,
  ul: (p: ComponentProps<"ul">) => <ul className={cn(medida, "flex list-disc flex-col gap-1 pl-5 text-ui marker:text-ink-muted")} {...p} />,
  ol: (p: ComponentProps<"ol">) => <ol className={cn(medida, "flex list-decimal flex-col gap-1 pl-5 text-ui marker:text-ink-muted")} {...p} />,
  li: (p: ComponentProps<"li">) => <li className="pl-1" {...p} />,
  blockquote: (p: ComponentProps<"blockquote">) => <blockquote className={cn(medida, "border-l-2 border-ink pl-4 text-ink-muted")} {...p} />,
  hr: () => <hr className="border-mist-200" />,
  a: ({ href = "", children, ...rest }: ComponentProps<"a">) => {
    const externo = /^https?:\/\//.test(href)
    return (
      <a
        href={href}
        className="break-words underline underline-offset-2 hover:text-destaque"
        {...(externo ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...rest}
      >
        {children}
      </a>
    )
  },
  code: ({ className, ...p }: ComponentProps<"code">) => (
    <code className={cn("rounded-sm bg-mist-200 px-1 py-px font-diagrama text-[0.85em]", className)} {...p} />
  ),
  pre: (p: ComponentProps<"pre">) => (
    <pre
      className="max-w-[72ch] overflow-x-auto rounded-md border border-mist-200 bg-paper p-4 font-diagrama text-caption [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-[1em]"
      {...p}
    />
  ),
  table: (p: ComponentProps<"table">) => (
    <div className="overflow-x-auto rounded-md border border-mist-200">
      <table className="w-full border-collapse text-left text-caption" {...p} />
    </div>
  ),
  th: (p: ComponentProps<"th">) => (
    <th className="border-b border-ink bg-paper px-3 py-2 align-bottom text-caption font-bold tracking-wide text-ink uppercase" {...p} />
  ),
  td: (p: ComponentProps<"td">) => (
    <td className="max-w-[28rem] min-w-[8rem] border-b border-mist-200 px-3 py-2 align-top break-words text-pretty text-ink" {...p} />
  ),
}

export function Markdown({ children, className }: { children: string; className?: string }) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-3", className)}>
      <MDXRemote source={children} components={components} options={{ mdxOptions: { format: "md", remarkPlugins: [remarkGfm] } }} />
    </div>
  )
}
