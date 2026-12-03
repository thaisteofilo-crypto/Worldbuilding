import Link from "next/link"
import { CaretDownIcon } from "@phosphor-icons/react/dist/ssr"

import { DETALHES_SUAVE } from "@/components/koru/detalhes"
import { GradeImagens, type ItemGrade } from "./grade-imagens"
import { ETAPAS } from "./plano"

/*
 * Capas dos textos e retratos das personagens, dentro de Site → Imagens
 * (R6: um só lugar para trocar imagens; PAR-03, PAR-06, HIE-02). Cada um é
 * um grupo recolhido (1 controle à vista); as capas abrem agrupadas na
 * ordem do plano (Bíblia, Contos, Livro), cada grupo com ≤ 13 capas.
 */

const PREFIXO = { biblia: "biblia-", contos: "contos-", livro: "livro-" } as const

function Grupo({ id, titulo, resumo, aberto, children }: { id: string; titulo: string; resumo: string; aberto?: boolean; children: React.ReactNode }) {
  return (
    <details id={id} open={aberto} className={`group/img scroll-mt-24 border-b border-ink ${DETALHES_SUAVE}`}>
      <summary className="flex min-h-16 cursor-pointer list-none items-center gap-4 py-3 [&::-webkit-details-marker]:hidden">
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-ui font-bold">{titulo}</span>
          <span className="text-ui text-ink-muted">{resumo}</span>
        </span>
        <CaretDownIcon size={20} aria-hidden="true" className="shrink-0 transition-transform duration-200 ease-out group-open/img:rotate-180" />
      </summary>
      <div className="flex flex-col gap-8 pb-8 pt-2">{children}</div>
    </details>
  )
}

/* HEU-11: vazio sempre com a próxima ação (um link, sem competir com a primária da tela). */
function Vazio({ frase, acao, href }: { frase: string; acao: string; href: string }) {
  return (
    <p className="flex flex-wrap items-center gap-x-2 text-ui">
      {frase}
      <Link href={href} className="inline-flex min-h-11 items-center underline underline-offset-4">
        {acao}
      </Link>
    </p>
  )
}

export function CapasERetratos({ capas, retratos, abrir }: { capas: ItemGrade[]; retratos: ItemGrade[]; abrir?: "capas" | "retratos" }) {
  return (
    <div className="flex flex-col border-t border-ink">
      <Grupo id="capas" aberto={abrir === "capas"} titulo="Capas dos textos" resumo={`${capas.length} capas · uma por parte da Bíblia, conto e capítulo`}>
        {capas.length === 0 ? (
          <Vazio frase="Nenhum texto com capa ainda." acao="Escrever um texto novo" href="/admin/texto/novo" />
        ) : (
          ETAPAS.map((etapa) => {
            const doGrupo = capas.filter((i) => i.chave.startsWith(PREFIXO[etapa.id]))
            if (!doGrupo.length) return null
            return (
              <section key={etapa.id} aria-labelledby={`capas-${etapa.id}`} className="flex flex-col gap-4">
                <h3 id={`capas-${etapa.id}`} className="text-ui font-bold">
                  {etapa.ordinal} · {etapa.titulo} ({doGrupo.length})
                </h3>
                <GradeImagens uso="capa" itens={doGrupo} />
              </section>
            )
          })
        )}
      </Grupo>
      <Grupo id="retratos" aberto={abrir === "retratos"} titulo="Retratos das personagens" resumo={`${retratos.length} retratos · o que aparece na ficha de cada personagem`}>
        {retratos.length === 0 ? (
          <Vazio frase="Nenhuma personagem com retrato ainda. As personagens vêm dos contos." acao="Ver os contos no plano" href="/admin#textos" />
        ) : (
          <GradeImagens uso="personagem" itens={retratos} />
        )}
      </Grupo>
    </div>
  )
}
