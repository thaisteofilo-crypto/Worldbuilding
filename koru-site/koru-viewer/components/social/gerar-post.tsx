"use client"

/*
 * "Gerar post" (P7, SOC-02). Montado pela P5 na página do documento no admin.
 * Assinatura congelada: `GerarPost({ obra })`.
 *
 * Orçamento: 1 toque abre a prévia dos 3 formatos já preenchida (título,
 * frase, capa, link). Editar a frase é opcional (0 campos obrigatórios).
 * 1 toque baixa um formato; 1 toque baixa os três (no computador) ou
 * compartilha os três pela Web Share API (no celular). "Copiar link" leva o
 * link com UTM e o texto alternativo sugerido juntos.
 */

import * as React from "react"
import Image from "next/image"
import { DownloadSimpleIcon, ExportIcon, LinkSimpleIcon } from "@phosphor-icons/react"

import type { Obra } from "@/lib/contracts"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { altSugerido } from "@/lib/social/alt-sugerido"
import {
  caminhoImagem,
  FORMATOS,
  MAX_FRASE,
  nomeArquivo,
  ORDEM_FORMATOS,
  pecaBase,
  type FormatoPeca,
} from "@/lib/social/peca"
import { linkComUtm } from "@/lib/social/utm"
import { cn } from "@/lib/utils"

interface GerarPostProps {
  obra: Obra
}

interface DadosPeca {
  chave: string
  href: string
  titulo: string
  rotulo: string
  frase: string | null
}

/* ─── Ambiente: celular com Web Share de arquivos? ─────────────────── */

function assinarMidia(query: string) {
  return (aviso: () => void) => {
    const mql = window.matchMedia(query)
    mql.addEventListener("change", aviso)
    return () => mql.removeEventListener("change", aviso)
  }
}

function useMidia(query: string): boolean {
  const assinar = React.useMemo(() => assinarMidia(query), [query])
  return React.useSyncExternalStore(
    assinar,
    () => window.matchMedia(query).matches,
    () => false
  )
}

function podeCompartilharArquivos(): boolean {
  try {
    const teste = new File([new Uint8Array(1)], "teste.png", { type: "image/png" })
    return typeof navigator.canShare === "function" && navigator.canShare({ files: [teste] })
  } catch {
    return false
  }
}

const nada = () => () => {}

/* ─── Arquivos ─────────────────────────────────────────────────────── */

async function baixarBlob(url: string): Promise<Blob> {
  const r = await fetch(url)
  if (!r.ok) throw new Error(String(r.status))
  return r.blob()
}

function salvar(blob: Blob, nome: string) {
  const a = document.createElement("a")
  const href = URL.createObjectURL(blob)
  a.href = href
  a.download = nome
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(href), 10_000)
}

/* ─── Componente ───────────────────────────────────────────────────── */

export function GerarPost({ obra }: GerarPostProps) {
  const base = React.useMemo(() => pecaBase(obra.slug), [obra.slug])
  const [aberto, setAberto] = React.useState(false)
  const [dados, setDados] = React.useState<DadosPeca | null>(null)
  /** Texto no campo; null = ainda não carregou a frase padrão. */
  const [frase, setFrase] = React.useState<string | null>(null)
  /** Frase que as imagens usam (com atraso de digitação). */
  const [fraseImagem, setFraseImagem] = React.useState<string | null>(null)

  const celular = useMidia("(pointer: coarse)")
  const larga = useMidia("(min-width: 768px)")
  const compartilhavel = React.useSyncExternalStore(nada, podeCompartilharArquivos, () => false)
  const compartilhar = celular && compartilhavel

  // Dados preenchidos (título do texto, frase padrão) ao abrir pela 1ª vez.
  React.useEffect(() => {
    if (!aberto || dados) return
    let vivo = true
    fetch(`/og/dados/${obra.slug}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: DadosPeca) => {
        if (!vivo) return
        setDados(d)
        setFrase((atual) => atual ?? d.frase ?? "")
      })
      .catch(() => vivo && toast.erro("Não deu para carregar os dados da obra. Feche e abra de novo."))
    return () => {
      vivo = false
    }
  }, [aberto, dados, obra.slug])

  // Atualiza as prévias 600ms depois da última tecla.
  React.useEffect(() => {
    if (frase === null) return
    const t = setTimeout(() => setFraseImagem(frase), 600)
    return () => clearTimeout(t)
  }, [frase])

  if (!base) return null

  /** undefined = frase padrão (URL curta, mesma do cache); string = frase editada. */
  const fraseParam =
    fraseImagem === null || (dados && fraseImagem.trim() === (dados.frase ?? "")) ? undefined : fraseImagem.trim()
  const url = (f: FormatoPeca) => caminhoImagem(obra.slug, f, fraseParam)
  // prévia leve (WebP de 360px); o PNG inteiro só vai no download
  const urlPrevia = (f: FormatoPeca) => caminhoImagem(obra.slug, f, fraseParam, { mini: true })
  const fraseAtual = frase ?? dados?.frase ?? null
  const peca = { ...base, titulo: dados?.titulo ?? base.titulo }
  const alt = altSugerido(peca, fraseAtual)
  // utm_content = "post" completa o UTM (o painel "De onde vieram" agrupa por campaign)
  const link = linkComUtm(base.href, base.chave, { conteudo: "post" })

  async function baixar(formatos: readonly FormatoPeca[]) {
    try {
      for (const f of formatos) {
        salvar(await baixarBlob(url(f)), nomeArquivo(obra.slug, f))
        // navegadores aceitam melhor downloads em sequência com um respiro
        if (formatos.length > 1) await new Promise((r) => setTimeout(r, 250))
      }
      toast.sucesso(formatos.length > 1 ? "Três imagens baixadas." : `${FORMATOS[formatos[0]].nome} baixado.`)
    } catch {
      toast.erro("Não deu para baixar. Tente de novo.")
    }
  }

  async function compartilharTres() {
    try {
      const arquivos = await Promise.all(
        ORDEM_FORMATOS.map(
          async (f) => new File([await baixarBlob(url(f))], nomeArquivo(obra.slug, f), { type: "image/png" })
        )
      )
      await navigator.share({ files: arquivos, title: peca.titulo, text: link })
    } catch (erro) {
      if ((erro as DOMException)?.name === "AbortError") return
      toast.erro("Não deu para compartilhar. Baixe as imagens e envie pelo app.")
    }
  }

  async function copiarLink() {
    const texto = `${link}\n\nTexto alternativo: ${alt}`
    try {
      await navigator.clipboard.writeText(texto)
      toast.sucesso("Link e texto alternativo copiados.")
    } catch {
      toast.erro("Não deu para copiar. Selecione o link abaixo e copie.")
    }
  }

  return (
    <Sheet open={aberto} onOpenChange={setAberto}>
      <SheetTrigger asChild>
        <Button variant="secundaria" size="compacto">
          <ExportIcon aria-hidden="true" />
          Gerar post
        </Button>
      </SheetTrigger>
      <SheetContent
        side={larga ? "right" : "bottom"}
        className={cn(larga && "w-[min(92vw,46rem)]", "gap-5")}
        aria-describedby="gerar-post-desc"
      >
        <SheetHeader>
          <SheetTitle>Gerar post</SheetTitle>
          <SheetDescription id="gerar-post-desc" className="font-serif text-obra">
            {peca.titulo}
          </SheetDescription>
        </SheetHeader>

        {/* Prévias: rolam de lado no celular, cabem lado a lado no computador */}
        <ul
          aria-label="Prévias"
          className="flex shrink-0 snap-x snap-mandatory scroll-px-[18px] items-end gap-4 overflow-x-auto px-[18px] pb-2 md:snap-none"
        >
          {ORDEM_FORMATOS.map((f) => (
            <Previa key={f} formato={f} src={urlPrevia(f)} onBaixar={() => baixar([f])} />
          ))}
        </ul>

        <div className="flex flex-col gap-1.5 px-[18px]">
          <Label htmlFor="gerar-post-frase">Frase (opcional)</Label>
          <Textarea
            id="gerar-post-frase"
            className="min-h-20"
            maxLength={MAX_FRASE}
            value={frase ?? ""}
            placeholder={frase === null ? "Carregando a frase do texto…" : "Sem frase"}
            disabled={frase === null}
            aria-describedby="gerar-post-frase-dica"
            onChange={(e) => setFrase(e.target.value)}
          />
          <p id="gerar-post-frase-dica" className="text-caption">
            Já vem do texto. Apague para a peça sair sem frase.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 px-[18px] sm:flex-row">
          {compartilhar ? (
            <Button className="sm:flex-1" onClick={compartilharTres}>
              <ExportIcon aria-hidden="true" />
              Compartilhar
            </Button>
          ) : (
            <Button className="sm:flex-1" onClick={() => baixar(ORDEM_FORMATOS)}>
              <DownloadSimpleIcon aria-hidden="true" />
              Baixar os três
            </Button>
          )}
          <Button variant="secundaria" className="sm:flex-1" onClick={copiarLink}>
            <LinkSimpleIcon aria-hidden="true" />
            Copiar link
          </Button>
        </div>

        <dl className="flex flex-col gap-2 border-t border-ink px-[18px] pt-3 text-caption">
          <div className="flex flex-col gap-0.5">
            <dt className="font-semibold uppercase tracking-[0.1em]">Link</dt>
            <dd className="select-all break-all font-mono">{link}</dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="font-semibold uppercase tracking-[0.1em]">Texto alternativo</dt>
            <dd className="select-all">{alt}</dd>
          </div>
        </dl>
      </SheetContent>
    </Sheet>
  )
}

/* Altura comum das prévias (220px; 200px no painel lateral do computador); a largura sai da proporção. */
function Previa({ formato, src, onBaixar }: { formato: FormatoPeca; src: string; onBaixar: () => Promise<void> }) {
  const { largura, altura, nome } = FORMATOS[formato]
  const [estado, setEstado] = React.useState<"carregando" | "pronta" | "erro">("carregando")
  const [srcAnterior, setSrcAnterior] = React.useState(src)
  if (src !== srcAnterior) {
    setSrcAnterior(src)
    setEstado("carregando")
  }
  const proporcao = largura / altura
  return (
    <li className="flex shrink-0 snap-start flex-col gap-2">
      <figure className="flex flex-col gap-1.5">
        <div
          className={cn(
            "relative h-[220px] overflow-hidden rounded-sm border border-ink bg-mist-100 md:h-[200px]",
            estado === "carregando" && "animate-pulse"
          )}
          style={{ aspectRatio: String(proporcao) }}
        >
          {/* PNG gerado na hora pela rota /og: sem otimizador. */}
          <Image
            unoptimized
            src={src}
            alt={`Prévia do formato ${nome}`}
            width={largura}
            height={altura}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 size-full object-cover"
            onLoad={() => setEstado("pronta")}
            onError={() => setEstado("erro")}
          />
          {estado === "erro" && (
            <p role="alert" className="absolute inset-0 flex items-center bg-mist-100 p-3 text-caption">
              Não deu para gerar esta peça. Feche e abra de novo.
            </p>
          )}
        </div>
        <figcaption className="text-ui font-semibold uppercase tracking-[0.1em]">{nome}</figcaption>
      </figure>
      <Button variant="secundaria" size="compacto" onClick={onBaixar} aria-label={`Baixar ${nome}`}>
        <DownloadSimpleIcon aria-hidden="true" />
        Baixar
      </Button>
    </li>
  )
}
