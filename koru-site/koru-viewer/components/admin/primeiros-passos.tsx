import { CheckCircleIcon, CircleIcon } from "@phosphor-icons/react/dist/ssr"

import type { PassoSite } from "@/app/admin/_lib/passos"

/*
 * "Seu site em 3 passos" (ADM-06): banco conectado, primeiro texto no ar,
 * primeiro áudio enviado. Calculado do estado real no servidor; some sozinho
 * quando os 3 estão feitos. Só texto (ADM-01): os caminhos já são a lista de
 * textos e a navegação, então o bloco não repete atalhos.
 */
export function SeuSiteEm3Passos({ passos }: { passos: PassoSite[] }) {
  if (passos.every((p) => p.feito)) return null
  const feitos = passos.filter((p) => p.feito).length
  return (
    <section aria-labelledby="seu-site-3-passos" data-slot="seu-site-3-passos" className="rounded-sm border border-ink p-4">
      <h2 id="seu-site-3-passos" className="text-ui font-bold uppercase tracking-[0.14em]">
        Seu site em 3 passos
      </h2>
      <p className="mt-1 text-caption">
        {feitos === 0 ? "Nenhum passo feito ainda." : feitos === 1 ? "Um passo feito." : "Falta um passo."} Este bloco some quando os três
        estiverem prontos.
      </p>
      <ol className="mt-3 flex flex-col">
        {passos.map((p) => (
          <li
            key={p.id}
            data-passo={p.id}
            data-feito={p.feito}
            className="flex items-start gap-3 border-b border-ink py-2 last:border-b-0"
          >
            {p.feito ? (
              <CheckCircleIcon size={20} weight="fill" className="mt-0.5 shrink-0 text-pinho" aria-hidden="true" />
            ) : (
              <CircleIcon size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
            )}
            <span className="flex flex-col">
              <span className="text-ui font-bold">
                {p.rotulo}
                <span className="sr-only">{p.feito ? " (feito)" : " (a fazer)"}</span>
              </span>
              <span className="text-caption">{p.ajuda}</span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}
