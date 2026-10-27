import type { Metadata } from "next"

import { AtualizarSozinho } from "@/components/admin/atualizar-sozinho"
import { Historias, Numeros, Origens, SemLeitoras } from "@/components/admin/leitoras"
import { SeletorPeriodo } from "@/components/admin/seletor-periodo"
import { dataCurta } from "@/components/admin/estado"
import { periodoValido, resumoLeitoras } from "../../_lib/leitoras"

export const metadata: Metadata = { title: "Leitoras" }

interface Props {
  searchParams: Promise<{ periodo?: string }>
}

/*
 * "Quem entra e quem lê" (ANL-03): 4 números, o período, as histórias com
 * funil e as 5 origens. Uma coluna até 767px. Dados só do servidor.
 */
export default async function LeitorasPage({ searchParams }: Props) {
  const periodo = periodoValido((await searchParams).periodo)
  const resumo = await resumoLeitoras(periodo)
  const vazio = resumo.entraram === 0 && resumo.obras.length === 0

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4">
        <h1 className="font-serif text-title font-medium md:text-title-lg">Leitoras</h1>
        <SeletorPeriodo periodo={periodo} />
      </div>

      {vazio ? (
        <SemLeitoras periodo={periodo} />
      ) : (
        <>
          <Numeros resumo={resumo} />
          {resumo.obras.length > 0 && <Historias obras={resumo.obras} periodo={periodo} />}
          {resumo.origens.length > 0 && <Origens origens={resumo.origens} />}
        </>
      )}

      {resumo.atualizadoEm && <p data-slot="atualizado" className="text-caption">Atualizado em {dataCurta(resumo.atualizadoEm)}.</p>}
      <AtualizarSozinho segundos={60} />
    </div>
  )
}
