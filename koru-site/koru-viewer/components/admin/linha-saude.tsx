import Link from "next/link"

import type { EstadoSaude } from "@/lib/contracts"
import { Button } from "@/components/ui/button"
import { dataCurta } from "./estado"

/*
 * Saúde do site numa linha (ADM-04). Discreta quando tudo está bem; quando
 * há problema, a frase em português e 1 ação. Sem números além de datas.
 */
export function LinhaSaude({ saude }: { saude: EstadoSaude }) {
  if (saude.ok) {
    return (
      <p role="status" data-slot="linha-saude" data-ok="true" className="flex items-center gap-2 text-ui">
        <span aria-hidden="true" className="size-3 shrink-0 rounded-full border border-ink bg-pinho" />
        <span>
          <span className="font-bold">{saude.mensagem || "Tudo no ar"}</span>
          {saude.ultimaPublicacao && <> · última publicação em {dataCurta(saude.ultimaPublicacao)}</>}
        </span>
      </p>
    )
  }

  const externo = saude.acao?.href.startsWith("http")
  return (
    <div
      role="status"
      data-slot="linha-saude"
      data-ok="false"
      className="flex flex-col gap-3 rounded-md border border-ink bg-mist-50 p-3 sm:flex-row sm:items-center"
    >
      <p className="flex flex-1 items-start gap-2 text-ui">
        <span aria-hidden="true" className="mt-1 size-3 shrink-0 rounded-full border border-ink bg-coral" />
        <span className="font-bold">{saude.mensagem}</span>
      </p>
      {saude.acao && (
        <Button variant="secundaria" size="compacto" asChild>
          {/* Sempre <Link>: um <a> cru como filho do Slot não saía no HTML do
              servidor e a ação só aparecia depois da hidratação (ADM-04). */}
          <Link
            href={saude.acao.href}
            {...(externo ? { target: "_blank", rel: "noopener noreferrer", prefetch: false } : {})}
          >
            {saude.acao.rotulo}
          </Link>
        </Button>
      )}
    </div>
  )
}
