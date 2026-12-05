"use client"

import * as React from "react"
import { ArrowUpRightIcon } from "@phosphor-icons/react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import type { AcervoItem } from "@/lib/estudio/koru"
import { cn } from "@/lib/utils"

type VarianteSelo = "primary" | "info" | "default" | "outline"

const ACESSO: Record<AcervoItem["acessoTipo"], { label: string; variant: VarianteSelo }> = {
  gratuito: { label: "Gratuito", variant: "primary" },
  pago: { label: "Pago", variant: "info" },
  fisico: { label: "Físico", variant: "default" },
  restrito: { label: "Restrito", variant: "outline" },
  nd: { label: "Acesso a confirmar", variant: "default" },
}

export function AcervoCard({ item, pastaNomes }: { item: AcervoItem; pastaNomes: Record<string, string> }) {
  const [aberto, setAberto] = React.useState(false)
  const [corta, setCorta] = React.useState(false)
  const ref = React.useRef<HTMLParagraphElement>(null)
  React.useEffect(() => {
    const el = ref.current
    if (el && !aberto) setCorta(el.scrollHeight > el.clientHeight + 1)
  }, [item.ensina, aberto])
  const acesso = ACESSO[item.acessoTipo]
  return (
    <article className="flex h-full flex-col gap-3 rounded-md bg-mist-100 p-5">
      <header className="flex flex-col gap-1">
        <h3 className="font-display text-leitura-sub font-light text-balance text-ink">{item.titulo}</h3>
        {(item.autor || item.ano) && <p className="text-caption text-pretty text-ink-muted">{[item.autor, item.ano].filter(Boolean).join(" · ")}</p>}
      </header>
      <div className="flex flex-wrap gap-1.5">
        <Badge variant={acesso.variant} title={item.acesso || undefined}>
          {acesso.label}
        </Badge>
        {item.nv && <Badge variant="outline">Não verificado</Badge>}
      </div>
      {item.ensina && (
        <div className="flex flex-col items-start gap-1">
          <p className="text-caption font-medium text-ink-muted">O que ensina para Korú</p>
          <p ref={ref} className={cn("text-ui text-pretty text-ink", !aberto && "line-clamp-4")}>
            {item.ensina}
          </p>
          {(corta || aberto) && (
            <button type="button" onClick={() => setAberto((v) => !v)} aria-expanded={aberto} className="text-caption font-medium text-ink underline underline-offset-2">
              {aberto ? "Mostrar menos" : "Mostrar mais"}
            </button>
          )}
        </div>
      )}
      {item.pastas.length > 0 && (
        <ul className="flex flex-wrap gap-1" aria-label="Pastas Korú">
          {item.pastas.map((n) => (
            <li key={n}>
              <Badge title={pastaNomes[n]} className="tabular-nums">
                {n}
              </Badge>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-auto pt-2">
        {item.url ? (
          <Button asChild variant="secundaria" size="compacto">
            <a href={item.url} target="_blank" rel="noopener noreferrer">
              Visitar <ArrowUpRightIcon aria-hidden="true" />
            </a>
          </Button>
        ) : (
          <Button variant="secundaria" size="compacto" disabled>
            Sem link
          </Button>
        )}
      </div>
    </article>
  )
}

export const gradeCards = "grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3"

/** Cards agrupados por seção, com o título da seção acima de cada grupo. */
export function AcervoSecoes({ itens, pastaNomes }: { itens: AcervoItem[]; pastaNomes: Record<string, string> }) {
  const secoes: { titulo: string; itens: AcervoItem[] }[] = []
  for (const i of itens) {
    let s = secoes.find((x) => x.titulo === i.secao)
    if (!s) secoes.push((s = { titulo: i.secao, itens: [] }))
    s.itens.push(i)
  }
  return (
    <>
      {secoes.map((s) => (
        <section key={s.titulo} className="flex flex-col gap-4" aria-label={s.titulo || "Entradas"}>
          {s.titulo && <h2 className="font-display text-leitura-sub font-light text-balance text-ink">{s.titulo}</h2>}
          <div className={gradeCards}>
            {s.itens.map((i, k) => (
              <AcervoCard key={`${i.titulo}-${k}`} item={i} pastaNomes={pastaNomes} />
            ))}
          </div>
        </section>
      ))}
    </>
  )
}

/** Filtros no cliente: busca, só gratuitos e pasta. */
export function AcervoBrowser({ itens, pastaNomes }: { itens: AcervoItem[]; pastaNomes: Record<string, string> }) {
  const [busca, setBusca] = React.useState("")
  const [gratis, setGratis] = React.useState(false)
  const [pasta, setPasta] = React.useState("")
  const pastas = React.useMemo(() => [...new Set(itens.flatMap((i) => i.pastas))].sort(), [itens])
  const q = busca.trim().toLowerCase()
  const filtrados = itens.filter(
    (i) =>
      (!gratis || i.acessoTipo === "gratuito") &&
      (!pasta || i.pastas.includes(pasta)) &&
      (!q || [i.titulo, i.autor, i.ensina, i.secao].some((t) => t.toLowerCase().includes(q)))
  )
  return (
    <>
      <div className="flex flex-wrap items-end gap-4" role="search">
        <div className="min-w-60 flex-1 md:max-w-md">
          <Input type="search" aria-label="Buscar no acervo" placeholder="Buscar por título, autor ou tema" value={busca} onChange={(e) => setBusca(e.target.value)} />
        </div>
        <div className="w-full sm:w-64">
          <NativeSelect aria-label="Filtrar por pasta" value={pasta} onChange={(e) => setPasta(e.target.value)}>
            <NativeSelectOption value="">Todas as pastas</NativeSelectOption>
            {pastas.map((n) => (
              <NativeSelectOption key={n} value={n}>{`${n} ${pastaNomes[n] ?? ""}`.trim()}</NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
        <Checkbox rotulo="Só gratuitos" checked={gratis} onChange={(e) => setGratis(e.target.checked)} />
        <p className="min-h-11 content-center text-caption text-ink-muted" aria-live="polite">
          {filtrados.length} de {itens.length} entradas
        </p>
      </div>
      {filtrados.length ? <AcervoSecoes itens={filtrados} pastaNomes={pastaNomes} /> : <p className="text-ui text-ink-muted">Nenhuma entrada com esses filtros.</p>}
    </>
  )
}
