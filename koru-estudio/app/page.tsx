import { AppNav } from "@/components/studio/app-nav"
import { Overview } from "@/components/studio/overview"
import { fichasPorStatus, listAcervo, listDecisoes, listFichas, listPastas, listRecentes } from "@/lib/koru"

export const dynamic = "force-dynamic"

export default function Page() {
  const pastas = listPastas()
  const fichas = listFichas()
  const decisoes = listDecisoes()
  const pendentes = decisoes.filter((d) => d.pendente).length
  const entradas = listAcervo().reduce((n, g) => n + g.entradas, 0)
  const arquivos = pastas.reduce((n, p) => n + p.arquivos, 0)
  const recentes = listRecentes(60)
  return (
    <Overview
      navigation={<AppNav />}
      kpis={[
        { id: "fichas", label: "Fichas", value: fichas.length, format: "number" },
        { id: "pendentes", label: `Divergências pendentes (de ${decisoes.length})`, value: pendentes, format: "number" },
        { id: "acervo", label: "Entradas do acervo", value: entradas, format: "number" },
        { id: "ateliê", label: "Arquivos no ateliê", value: arquivos, format: "number" },
      ]}
      porPasta={pastas.map((p) => ({ pasta: p.numero, arquivos: p.arquivos }))}
      status={fichasPorStatus(fichas).map(({ status, total }) => ({ status, total }))}
      recentes={recentes.map((a) => ({ href: a.href, titulo: a.titulo, nome: a.nome, pasta: a.pastaNome, mtime: a.mtime }))}
      atividade={recentes.slice(0, 5).map((a) => ({ id: a.href, title: a.titulo, time: a.mtime }))}
    />
  )
}
