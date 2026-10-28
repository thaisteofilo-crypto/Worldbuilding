import Link from 'next/link'
import { CabecalhoTela, EstadoVazio } from '@/components/admin/painel-ui'
import { NovoTexto } from '@/components/admin/novo-texto'
import { EditorDeTexto } from '@/components/admin/docs-editor/editor-de-texto'
import { caminhoValido, lerSite, listarTextos } from '../_dados'

export const dynamic = 'force-dynamic'

const ROTULO_ESTADO = { published: 'No ar', draft: 'Rascunho', scheduled: 'Agendado' } as const

export default async function TextosPage({
  searchParams,
}: {
  searchParams: Promise<{ texto?: string }>
}) {
  const { texto } = await searchParams
  const site = await lerSite()
  const grupos = listarTextos(site)

  if (caminhoValido(texto)) {
    const achado = grupos.flatMap((g) => g.textos).find((t) => t.caminho === texto)
    const rotulo = achado?.titulo ?? texto.split('/').pop()!.replace(/\.md$/, '').replace(/-/g, ' ')
    return <EditorDeTexto key={texto} caminho={texto} rotulo={rotulo} />
  }

  const proximoCapitulo = (grupos[0]?.textos.filter((t) => /capitulo-\d+/.test(t.caminho)).length ?? 0) + 1
  const total = grupos.reduce((n, g) => n + g.textos.length, 0)
  // Rascunhos primeiro: é o que pede trabalho.
  const ordenar = (a: { publicacao: { state: string } }, b: { publicacao: { state: string } }) =>
    Number(a.publicacao.state === 'published') - Number(b.publicacao.state === 'published')

  return (
    <div className="mx-auto max-w-3xl">
      <CabecalhoTela
        titulo="Textos"
        proposito="Aqui você escreve e publica os capítulos, contos e a bíblia do mundo. Toque num texto para abrir."
        acao={<NovoTexto proximoCapitulo={proximoCapitulo} />}
      />

      {total === 0 ? (
        <EstadoVazio texto="Ainda não há textos. Comece pelo primeiro." acao={{ rotulo: 'Escrever o primeiro texto', href: '/admin/escrever' }} />
      ) : (
        <div className="space-y-10">
          {grupos.map((g) => (
            <section key={g.nome} aria-labelledby={`grupo-${g.nome}`}>
              <h2 id={`grupo-${g.nome}`} className="mb-2 text-sm font-medium text-muted-foreground">{g.nome}</h2>
              {g.textos.length === 0 ? (
                <p className="text-sm text-muted-foreground">Nada aqui ainda.</p>
              ) : (
                <ul className="divide-y divide-border border-y border-border">
                  {[...g.textos].sort(ordenar).map((t) => {
                    const estado = ROTULO_ESTADO[t.publicacao.state]
                    return (
                      <li key={t.caminho}>
                        <Link
                          href={`/admin/escrever?texto=${encodeURIComponent(t.caminho)}`}
                          className="flex min-h-12 items-center gap-3 px-2 py-2 hover:bg-muted"
                        >
                          <span
                            aria-hidden
                            className={`h-2 w-2 shrink-0 rounded-full ${t.publicacao.state === 'published' ? 'bg-primary' : 'border border-muted-foreground'}`}
                          />
                          <span className="min-w-0 flex-1 truncate text-[15px] text-foreground">{t.titulo}</span>
                          <span className="shrink-0 text-xs text-muted-foreground">{estado}</span>
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              )}
            </section>
          ))}
          <section aria-labelledby="mais-textos">
            <h2 id="mais-textos" className="mb-2 text-sm font-medium text-muted-foreground">Mais</h2>
            <ul className="flex flex-wrap gap-2">
              {[
                ['/admin/publicacao', 'Publicar ou agendar vários de uma vez'],
                ['/admin/conteudo', 'Andamento de cada texto'],
                ['/admin/tasks', 'Tarefas'],
              ].map(([href, r]) => (
                <li key={href}>
                  <Link href={href} className="inline-flex min-h-11 items-center rounded-md border border-border px-4 text-sm text-muted-foreground hover:bg-muted hover:text-foreground">{r}</Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </div>
  )
}
