/**
 * Peças comuns das telas do admin (ADM-06): toda tela diz em uma frase o que
 * faz e qual é a próxima ação; toda lista vazia oferece 1 ação.
 * Sem estado: serve para componentes de servidor e de cliente.
 */
import Link from 'next/link'

function isLink(a: unknown): a is { rotulo: string; href: string } {
  return !!a && typeof a === 'object' && 'href' in a && 'rotulo' in a
}

export function CabecalhoTela({
  titulo, proposito, acao,
}: {
  titulo: string
  proposito: string
  acao?: { rotulo: string; href: string } | React.ReactNode
}) {
  return (
    <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="font-serif text-3xl text-foreground">{titulo}</h1>
        <p className="mt-1 max-w-prose text-[15px] text-muted-foreground" data-proposito>{proposito}</p>
      </div>
      {acao && (isLink(acao) ? (
        <Link
          href={acao.href}
          className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground"
          data-acao-primaria
        >
          {acao.rotulo}
        </Link>
      ) : acao)}
    </header>
  )
}

export function EstadoVazio({
  texto, acao,
}: {
  texto: string
  acao: { rotulo: string; href: string }
}) {
  return (
    <div className="rounded-lg border border-dashed border-border px-6 py-10 text-center">
      <p className="mx-auto max-w-sm text-[15px] text-muted-foreground">{texto}</p>
      <Link
        href={acao.href}
        className="mt-4 inline-flex min-h-11 items-center justify-center rounded-md border border-border px-5 text-sm text-foreground hover:bg-muted"
      >
        {acao.rotulo}
      </Link>
    </div>
  )
}

export function CartaoPorta({
  href, titulo, descricao, children,
}: {
  href: string
  titulo: string
  descricao: string
  children?: React.ReactNode
}) {
  return (
    <Link
      href={href}
      className="group flex min-h-11 items-start gap-4 rounded-lg border border-border bg-card p-5 transition-colors hover:bg-muted"
    >
      {children && <span className="mt-0.5 text-muted-foreground group-hover:text-foreground">{children}</span>}
      <span className="min-w-0">
        <span className="block text-[15px] font-medium text-foreground">{titulo}</span>
        <span className="mt-0.5 block text-sm text-muted-foreground">{descricao}</span>
      </span>
    </Link>
  )
}
