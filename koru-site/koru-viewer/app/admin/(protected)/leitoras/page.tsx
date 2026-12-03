import type { Metadata } from "next"

import { AtualizarSozinho } from "@/components/admin/atualizar-sozinho"
import { ContasLeitoras, Origens, SemLeitoras, TabelaObras, Taxas } from "@/components/admin/leitoras"
import { ObrasLeitoras } from "@/components/admin/leitoras-obras"
import { SeletorPeriodo } from "@/components/admin/seletor-periodo"
import { dataCurta } from "@/components/admin/estado"
import { listarContas, periodoValido, resumoLeitoras } from "../../_lib/leitoras"

export const metadata: Metadata = { title: "Leitoras" }

interface Props {
  searchParams: Promise<{ periodo?: string; simular?: string }>
}

/*
 * Leitoras (ADM-13). Ordem = importância = DOM: título e período; 3 taxas
 * (rótulo, número, base); obras: a resposta de A2 ("Maior taxa de fim") com
 * a única ação primária ("Ver onde param") e os medidores agrupados por
 * seção; de onde vieram; contas no site e o aviso sobre quem lê sem conta.
 * ≤ 12 interativos no 1º viewport (PAR-03). Carregando: loading.tsx; erro: error.tsx.
 */
export default async function LeitorasPage({ searchParams }: Props) {
  const sp = await searchParams
  const periodo = periodoValido(sp.periodo)
  const [resumo, contas] = await Promise.all([
    resumoLeitoras(periodo, { simularErro: sp.simular === "erro" }),
    listarContas(),
  ])
  const vazio = resumo.entraram === 0 && resumo.obras.length === 0

  return (
    <div className="flex flex-col gap-8 md:gap-12">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <h1 className="font-display text-title font-light md:text-title-lg">Leitoras</h1>
        <SeletorPeriodo periodo={periodo} />
      </div>

      {vazio ? (
        <SemLeitoras periodo={periodo} />
      ) : (
        <>
          <Taxas resumo={resumo} />
          <div className="flex flex-col gap-4 md:gap-6">
            <ObrasLeitoras obras={resumo.obras} periodo={periodo} />
            <TabelaObras obras={resumo.obras} />
          </div>
          {resumo.origens.length > 0 && <Origens origens={resumo.origens} />}
        </>
      )}

      <ContasLeitoras contas={contas} />

      {resumo.atualizadoEm && (
        <p data-slot="atualizado" className="text-ui text-ink-muted">
          Atualizado em {dataCurta(resumo.atualizadoEm)}.
        </p>
      )}
      <AtualizarSozinho segundos={60} />
    </div>
  )
}
