"use client"

/*
 * Galeria (P3, MUN-04): grade com next/image em caixas de proporção fixa
 * (sem salto de layout), lazy abaixo da dobra; filtro por tag atrás de 1 botão
 * "Filtrar" no mobile (sheet) e seletor segmentado no desktop; 1 toque abre a
 * imagem num diálogo acessível com swipe, setas ← → (só enquanto aberto) e Esc.
 */

import * as React from "react"
import Image from "next/image"
import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import { Segmented } from "@/components/ui/segmented"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import type { Galeria as DadosGaleria, ImagemGaleria } from "@/components/galeria/dados"

const TODAS = "__todas__"

function Filtro({ tags, valor, aoMudar }: { tags: string[]; valor: string; aoMudar: (v: string) => void }) {
  const [aberto, setAberto] = React.useState(false)
  const opcoes = [{ value: TODAS, label: "Todas" }, ...tags.map((t) => ({ value: t, label: t }))]
  const atual = valor === TODAS ? null : valor
  return (
    <>
      {/* Mobile: 1 botão abre o sheet */}
      <div className="md:hidden">
        <Sheet open={aberto} onOpenChange={setAberto}>
          <SheetTrigger asChild>
            <Button variant="secundaria" size="compacto">
              {atual ? `Filtrar: ${atual}` : "Filtrar"}
            </Button>
          </SheetTrigger>
          <SheetContent side="bottom" aria-modal="true">
            <SheetHeader>
              <SheetTitle>Filtrar cenas</SheetTitle>
            </SheetHeader>
            <div className="px-[18px] pb-4">
              <Segmented
                label="Filtrar cenas por tema"
                options={opcoes}
                value={valor}
                onValueChange={(v) => {
                  aoMudar(v)
                  setAberto(false)
                }}
              />
            </div>
          </SheetContent>
        </Sheet>
      </div>
      {/* Desktop: seletor segmentado à vista */}
      <div className="hidden md:block">
        <Segmented label="Filtrar cenas por tema" options={opcoes} value={valor} onValueChange={aoMudar} />
      </div>
    </>
  )
}

function Lightbox({
  imagens,
  indice,
  aoMudar,
  id,
  aoFechar,
}: {
  imagens: ImagemGaleria[]
  indice: number | null
  aoMudar: (i: number | null) => void
  id: string
  /** Devolve o foco à miniatura que abriu o diálogo. */
  aoFechar: () => void
}) {
  const inicioToque = React.useRef<number | null>(null)
  const aberta = indice !== null && imagens[indice] ? imagens[indice] : null
  const total = imagens.length

  const ir = React.useCallback(
    (delta: number) => {
      if (indice === null || total < 2) return
      aoMudar((indice + delta + total) % total)
    },
    [indice, total, aoMudar]
  )

  return (
    <Dialog open={aberta !== null} onOpenChange={(abrir) => !abrir && aoMudar(null)}>
      {aberta && (
        <DialogContent
          id={id}
          aria-modal="true"
          aria-describedby={undefined}
          onCloseAutoFocus={(e) => {
            e.preventDefault()
            aoFechar()
          }}
          className="w-[min(calc(100%-20px),1100px)] max-w-none gap-3 p-2.5 sm:p-4"
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") {
              e.preventDefault()
              ir(1)
            } else if (e.key === "ArrowLeft") {
              e.preventDefault()
              ir(-1)
            }
          }}
        >
          <div
            className="relative h-[min(72dvh,820px)] w-full touch-pan-y select-none overflow-hidden rounded-sm bg-mist-100"
            onPointerDown={(e) => {
              inicioToque.current = e.clientX
            }}
            onPointerUp={(e) => {
              if (inicioToque.current === null) return
              const dx = e.clientX - inicioToque.current
              inicioToque.current = null
              if (Math.abs(dx) > 48) ir(dx < 0 ? 1 : -1)
            }}
            onPointerCancel={() => {
              inicioToque.current = null
            }}
          >
            <Image
              key={aberta.url}
              src={aberta.url}
              alt={aberta.alt}
              fill
              sizes="(min-width: 1120px) 1100px, 100vw"
              className="object-contain"
              draggable={false}
            />
          </div>
          <div className="flex min-h-11 items-center gap-2 pr-12">
            <DialogTitle className="mr-auto font-serif text-obra">{aberta.alt}</DialogTitle>
            {total > 1 && (
              <>
                <Button variant="secundaria" size="icone" aria-label="Imagem anterior" onClick={() => ir(-1)}>
                  <CaretLeftIcon aria-hidden="true" className="size-5" />
                </Button>
                <Button variant="secundaria" size="icone" aria-label="Próxima imagem" onClick={() => ir(1)}>
                  <CaretRightIcon aria-hidden="true" className="size-5" />
                </Button>
              </>
            )}
          </div>
        </DialogContent>
      )}
    </Dialog>
  )
}

export function Galeria({ imagens, tags }: DadosGaleria) {
  const [filtro, setFiltro] = React.useState(TODAS)
  const [indice, setIndice] = React.useState<number | null>(null)
  const [origem, setOrigem] = React.useState<number | null>(null)
  const miniaturas = React.useRef<(HTMLButtonElement | null)[]>([])
  const idDialogo = React.useId()
  const visiveis = React.useMemo(
    () => (filtro === TODAS ? imagens : imagens.filter((i) => i.tags.includes(filtro))),
    [imagens, filtro]
  )

  return (
    <>
      {tags.length > 0 && (
        <div className="mb-6">
          <Filtro tags={tags} valor={filtro} aoMudar={setFiltro} />
        </div>
      )}
      <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-3 lg:grid-cols-4">
        {visiveis.map((img, i) => (
          <li key={img.nome}>
            <button
              type="button"
              aria-haspopup="dialog"
              ref={(el) => {
                miniaturas.current[i] = el
              }}
              aria-expanded={indice !== null && origem === i}
              aria-controls={indice !== null && origem === i ? idDialogo : undefined}
              onClick={() => {
                setOrigem(i)
                setIndice(i)
              }}
              className="group relative block aspect-[4/5] w-full overflow-hidden rounded-sm border border-ink bg-mist-100"
            >
              <Image
                src={img.url}
                alt={img.alt}
                fill
                sizes="(min-width: 992px) 25vw, (min-width: 768px) 33vw, 50vw"
                loading={i < 4 ? "eager" : "lazy"}
                className="object-cover transition-transform duration-300 ease-[ease] group-hover:scale-[1.03]"
              />
            </button>
          </li>
        ))}
      </ul>
      <Lightbox
        imagens={visiveis}
        indice={indice}
        aoMudar={setIndice}
        id={idDialogo}
        aoFechar={() => origem !== null && miniaturas.current[origem]?.focus()}
      />
    </>
  )
}
