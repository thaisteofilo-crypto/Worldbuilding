import type { Metadata } from "next"

import { EstudioShell } from "@/components/estudio/estudio-shell"
import { Painel } from "@/components/estudio/painel"
import { fichasPorStatus, listAcervo, listDecisoes, listFichas, listPastas, listRecentes } from "@/lib/estudio/koru"

export const metadata: Metadata = { title: "Painel" }

export default function Page() {
  const pastas = listPastas()
  const fichas = listFichas()
  const decisoes = listDecisoes()
  const pendentes = decisoes.filter((d) => d.pendente).length
  const entradas = listAcervo().reduce((n, g) => n + g.entradas, 0)
  const arquivos = pastas.reduce((n, p) => n + p.arquivos, 0)
  const recentes = listRecentes(60)
  return (
    <EstudioShell title="Visão geral" description="Como anda o desenvolvimento do mundo de Korú, do ateliê ao cânone." breadcrumb="Estúdio / Visão geral">
      <Painel
        kpis={[
          { id: "fichas", label: "Fichas", value: fichas.length },
          { id: "pendentes", label: `Divergências pendentes (de ${decisoes.length})`, value: pendentes },
          { id: "acervo", label: "Entradas do acervo", value: entradas },
          { id: "atelie", label: "Arquivos no ateliê", value: arquivos },
        ]}
        porPasta={pastas.map((p) => ({ pasta: p.numero, nome: p.nome, arquivos: p.arquivos }))}
        status={fichasPorStatus(fichas).map(({ status, total }) => ({ status, total }))}
        recentes={recentes.map((a) => ({ href: a.href, titulo: a.titulo, nome: a.nome, pasta: a.pastaNome, mtime: a.mtime }))}
      />
    </EstudioShell>
  )
}
