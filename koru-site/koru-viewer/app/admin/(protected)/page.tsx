import Link from 'next/link'
import { CheckCircleIcon, CircleIcon } from '@phosphor-icons/react/dist/ssr'
import { CabecalhoTela } from '@/components/admin/painel-ui'
import { lerPrimeirosPassos, lerSite, OFFLINE } from './_dados'

export const dynamic = 'force-dynamic'

export default async function InicioPage() {
  const site = await lerSite()
  const passos = await lerPrimeirosPassos(site)
  const feitos = [passos.banco, passos.texto, passos.audio].filter(Boolean).length

  const checklist = [
    {
      feito: passos.banco,
      titulo: 'Conectar o banco',
      ajuda: 'É onde ficam guardadas as publicações, as imagens e os áudios.',
      href: '/admin/configuracoes#banco',
      acao: 'Ver como conectar',
    },
    {
      feito: passos.texto,
      titulo: 'Publicar o primeiro texto',
      ajuda: 'Abra um texto e toque em “Publicar”, no canto de cima.',
      href: '/admin/escrever',
      acao: 'Abrir Textos',
    },
    {
      feito: passos.audio,
      titulo: 'Subir o primeiro áudio',
      ajuda: 'A leitura em voz alta de um capítulo ou conto.',
      href: '/admin/audios',
      acao: 'Abrir Áudios',
    },
  ]

  return (
    <div className="mx-auto max-w-3xl">
      <CabecalhoTela
        titulo="Início"
        proposito="O resumo do seu site e o próximo passo. Para escrever, toque em Escrever."
        acao={{ rotulo: 'Escrever', href: '/admin/escrever' }}
      />

      {/* Linha de saúde do site: discreta quando está tudo bem. */}
      <p role="status" className="mb-8 flex items-center gap-2 text-sm text-muted-foreground">
        <span aria-hidden className={`h-2 w-2 rounded-full ${passos.banco ? 'bg-primary' : 'bg-destructive'}`} />
        {passos.banco
          ? 'Tudo certo com o site.'
          : OFFLINE
            ? 'Modo de teste, sem banco: o que você salva fica só neste computador.'
            : 'O banco não respondeu. Publicações e imagens novas podem não aparecer.'}
        {!passos.banco && (
          <Link href="/admin/configuracoes#banco" className="underline underline-offset-2 hover:text-foreground">Resolver</Link>
        )}
      </p>

      {feitos < 3 && (
        <section aria-labelledby="tres-passos" className="mb-10 rounded-lg border border-border bg-card p-5">
          <div className="mb-4 flex items-baseline justify-between gap-4">
            <h2 id="tres-passos" className="text-lg text-foreground">Seu site em 3 passos</h2>
            <span className="text-sm text-muted-foreground">{feitos} de 3</span>
          </div>
          <ol className="space-y-3">
            {checklist.map((p) => (
              <li key={p.titulo} className="flex items-start gap-3">
                {p.feito ? (
                  <CheckCircleIcon size={22} weight="fill" className="mt-0.5 shrink-0 text-primary" aria-label="Feito" />
                ) : (
                  <CircleIcon size={22} className="mt-0.5 shrink-0 text-muted-foreground" aria-label="A fazer" />
                )}
                <div className="min-w-0 flex-1">
                  <p className={`text-[15px] ${p.feito ? 'text-muted-foreground line-through' : 'text-foreground'}`}>{p.titulo}</p>
                  {!p.feito && <p className="text-sm text-muted-foreground">{p.ajuda}</p>}
                </div>
                {!p.feito && (
                  <Link href={p.href} className="inline-flex min-h-11 shrink-0 items-center rounded-md border border-border px-3 text-sm text-foreground hover:bg-muted">
                    {p.acao}
                  </Link>
                )}
              </li>
            ))}
          </ol>
        </section>
      )}

    </div>
  )
}
