import { ArrowUpRightIcon } from "@phosphor-icons/react/dist/ssr"

import { cn } from "@/lib/utils"
import { BotaoLink } from "@/components/ui/botao-link"

/*
 * Convite para acompanhar no Substack (R6, FLX-02). Um componente só para a
 * home (posição secundária), o fim de texto e o livro em andamento: no
 * máximo 1 por tela, sempre dizendo o que a pessoa recebe.
 *
 * O endereço vem de configuração: `href` (ajuste do admin, quando houver)
 * ou NEXT_PUBLIC_KORU_SUBSTACK_URL. Sem endereço válido (https), o convite
 * não aparece: nunca um link quebrado.
 * Hierarquia (HIE-01): é apoio, nunca compete com a ação da tela; usa a
 * pílula secundária, título em Inter Tight 300 e texto de apoio.
 */

/** Endereço do Substack: o do admin vence o da variável de ambiente. null se não houver um https válido. */
export function linkSubstack(doAdmin?: string | null): string | null {
  const bruto = (doAdmin ?? "").trim() || (process.env.NEXT_PUBLIC_KORU_SUBSTACK_URL ?? "").trim()
  if (!bruto) return null
  try {
    const url = new URL(bruto)
    return url.protocol === "https:" ? url.toString() : null
  } catch {
    return null
  }
}

interface ConviteSubstackProps {
  /** Endereço já resolvido (linkSubstack()); sem ele nada é desenhado. */
  href: string | null
  /** Título curto (padrão "Acompanhe no Substack"). */
  titulo?: string
  /** O que a pessoa recebe. */
  texto?: string
  /** Rótulo do botão (diz a ação). */
  acao?: string
  /** "faixa": bloco com fio em cima (home, fim de texto); "linha": só frase e link (livro em andamento). */
  forma?: "faixa" | "linha"
  className?: string
}

export function ConviteSubstack({
  href,
  titulo = "Acompanhe no Substack",
  texto = "Cada nova parte da Bíblia, cada conto e cada capítulo do livro chegam no seu e-mail assim que saem.",
  acao = "Assinar no Substack",
  forma = "faixa",
  className,
}: ConviteSubstackProps) {
  if (!href) return null
  const botao = (
    <BotaoLink
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      data-acao="substack"
      variant="secundaria"
      className="h-auto min-h-12 max-w-full whitespace-normal py-3 text-center leading-[1.2]"
    >
      {acao}
      <ArrowUpRightIcon aria-hidden="true" />
      <span className="sr-only"> (abre em nova aba)</span>
    </BotaoLink>
  )
  if (forma === "linha") {
    return (
      <div data-slot="convite-substack" className={cn("flex flex-wrap items-center gap-x-4 gap-y-3", className)}>
        <p className="max-w-[48ch] font-sans text-ui">{texto}</p>
        {botao}
      </div>
    )
  }
  return (
    <aside
      data-slot="convite-substack"
      aria-labelledby="convite-substack-titulo"
      className={cn("flex flex-col items-start gap-3 border-t border-ink pt-6", className)}
    >
      <h2 id="convite-substack-titulo" className="font-display text-leitura-secao font-light">
        {titulo}
      </h2>
      <p className="max-w-[48ch] text-pretty font-serif text-obra">{texto}</p>
      <div className="mt-2">{botao}</div>
    </aside>
  )
}
