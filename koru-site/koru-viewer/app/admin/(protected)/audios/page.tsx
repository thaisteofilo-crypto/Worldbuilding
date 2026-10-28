import { CabecalhoTela, EstadoVazio } from '@/components/admin/painel-ui'
import { PorAudio } from '@/components/admin/por-audio'
import { audioDoTexto, lerSite, listarTextos } from '../_dados'

export const dynamic = 'force-dynamic'

export default async function AudiosPage() {
  const grupos = listarTextos(await lerSite()).filter((g) => g.nome !== 'Bíblia do mundo')
  const linhas = grupos.map((g) => ({
    ...g,
    textos: g.textos.map((t) => ({ ...t, audio: audioDoTexto(t.caminho) })),
  }))
  const comAudio = linhas.reduce((n, g) => n + g.textos.filter((t) => t.audio).length, 0)
  const total = linhas.reduce((n, g) => n + g.textos.length, 0)

  return (
    <div className="mx-auto max-w-3xl">
      <CabecalhoTela
        titulo="Áudios"
        proposito="As leituras em voz alta de cada capítulo e conto. Toque em “Pôr áudio” ao lado do texto e escolha o arquivo."
      />
      {total === 0 ? (
        <EstadoVazio texto="Ainda não há textos para receber áudio." acao={{ rotulo: 'Escrever o primeiro texto', href: '/admin/escrever' }} />
      ) : (
        <>
          <p className="mb-6 text-sm text-muted-foreground">
            {comAudio === 0 ? 'Nenhum texto tem áudio ainda. Comece por um capítulo curto.' : `${comAudio} de ${total} textos com áudio.`}
          </p>
          <div className="space-y-8">
            {linhas.map((g) => (
              <section key={g.nome} aria-labelledby={`audio-${g.nome}`}>
                <h2 id={`audio-${g.nome}`} className="mb-2 text-sm font-medium text-muted-foreground">{g.nome}</h2>
                <ul className="divide-y divide-border border-y border-border">
                  {g.textos.map((t) => <PorAudio key={t.caminho} caminho={t.caminho} titulo={t.titulo} audio={t.audio} />)}
                </ul>
              </section>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
