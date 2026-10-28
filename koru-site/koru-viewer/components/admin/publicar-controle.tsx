"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import type { EstadoEditorial } from "@/lib/contracts"
import { acaoEstado, acaoExcluir } from "@/app/admin/_lib/acoes"
import { seguro } from "@/components/admin/acao-segura"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { toast } from "@/components/ui/toast"
import { dataCurta, localSaoPauloParaIso, rotuloEstado, sugestaoAgendamento } from "./estado"

/*
 * Botão único de publicação (ADM-02, HEU-03). Abrir o texto → "Publicar" →
 * "Agora" = 3 toques. Sem modal "tem certeza?": a confirmação é o toast
 * "Publicado. Desfazer" (8 s). Exclusão definitiva só para arquivados,
 * com diálogo que nomeia o texto.
 */

interface PublicarControleProps {
  slug: string
  titulo: string
  href: string
  estado: EstadoEditorial
  publicarEm: string | null
  canonico: boolean
  /** Garante que o texto em edição foi salvo antes de mudar o estado. */
  antesDeMudar?: () => Promise<boolean>
  onEstado: (estado: EstadoEditorial, publicarEm: string | null) => void
}

export function PublicarControle({
  slug,
  titulo,
  href,
  estado,
  publicarEm,
  canonico,
  antesDeMudar,
  onEstado,
}: PublicarControleProps) {
  const router = useRouter()
  const [aberto, setAberto] = React.useState(false)
  const [agendando, setAgendando] = React.useState(false)
  const [quando, setQuando] = React.useState(sugestaoAgendamento)
  const [erroQuando, setErroQuando] = React.useState<string | null>(null)
  const [excluir, setExcluir] = React.useState(false)

  const publicavel = estado === "rascunho" || estado === "agendado"

  async function mudar(novo: EstadoEditorial, em: string | null, aviso: string) {
    if (antesDeMudar && !(await antesDeMudar())) return
    const r = await seguro(acaoEstado(slug, novo, em))
    if (!r.ok) {
      toast.erro(r.erro, { tentarDeNovo: () => void mudar(novo, em, aviso) })
      return
    }
    const anterior = r.valor.anterior
    const anteriorEm = publicarEm
    onEstado(novo, em)
    setAberto(false)
    setAgendando(false)
    router.refresh()
    // A11Y-04: "Tirar do ar" some depois da ação; o foco não pode cair no body.
    requestAnimationFrame(() => {
      const ativo = document.activeElement
      if (!ativo || ativo === document.body || !ativo.isConnected) {
        barraRef.current?.querySelector<HTMLButtonElement>("button[data-gatilho-publicar]")?.focus()
      }
    })
    toast.sucesso(aviso, {
      desfazer: async () => {
        const volta = await seguro(acaoEstado(slug, anterior, anterior === "agendado" ? anteriorEm : null))
        if (!volta.ok) {
          toast.erro(volta.erro)
          return
        }
        onEstado(anterior, anterior === "agendado" ? anteriorEm : null)
        router.refresh()
        toast.aviso("Desfeito.")
      },
    })
  }

  function validarQuando(valor: string) {
    const iso = localSaoPauloParaIso(valor)
    if (!iso) return "Escolha o dia e a hora."
    if (Date.parse(iso) < Date.now() + 60_000) return "Escolha um horário daqui pra frente."
    return null
  }

  async function confirmarAgendamento() {
    const erro = validarQuando(quando)
    setErroQuando(erro)
    if (erro) return
    const iso = localSaoPauloParaIso(quando)!
    await mudar("agendado", iso, `Agendado para ${dataCurta(iso)}.`)
  }

  // A11Y-03: a barra é sticky no rodapé; publica a altura dela em --publicar-h
  // para o scroll-padding-bottom do html não deixar controle focado por baixo.
  const barraRef = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    const el = barraRef.current
    if (!el) return
    const raiz = document.documentElement
    const medir = () => raiz.style.setProperty("--publicar-h", `${el.offsetHeight}px`)
    medir()
    const ro = new ResizeObserver(medir)
    ro.observe(el)
    return () => {
      ro.disconnect()
      raiz.style.removeProperty("--publicar-h")
    }
  }, [])

  async function apagar() {
    const r = await seguro(acaoExcluir(slug))
    if (!r.ok) {
      toast.erro(r.erro, { tentarDeNovo: () => void apagar() })
      return
    }
    setExcluir(false)
    toast.sucesso("Texto excluído.")
    router.push("/admin")
  }

  return (
    <div
      ref={barraRef}
      data-slot="barra-publicar"
      className="sticky bottom-0 z-30 -mx-[var(--gutter)] mt-8 border-t border-ink bg-paper px-[var(--gutter)] pb-[max(12px,env(safe-area-inset-bottom))] pt-3 sm:-mx-5 sm:px-5"
    >
      <div className="flex items-center gap-3">
        <p className="min-w-0 flex-1 text-ui" aria-live="polite">
          <span className="sr-only">Estado: </span>
          <span className="font-bold">{rotuloEstado(estado, publicarEm)}</span>
        </p>
        {estado === "no_ar" && (
          <Button variant="secundaria" onClick={() => mudar("rascunho", null, "Saiu do ar.")}>
            Tirar do ar
          </Button>
        )}
        <Sheet open={aberto} onOpenChange={(v) => (setAberto(v), v || setAgendando(false))}>
          <SheetTrigger asChild>
            <Button data-gatilho-publicar="" variant={publicavel ? "primaria" : "secundaria"}>{publicavel ? "Publicar" : "Opções"}</Button>
          </SheetTrigger>
          <SheetContent side="bottom" className="sm:mx-auto sm:max-w-lg sm:rounded-b-none">
            <SheetHeader>
              <SheetTitle>{publicavel ? "Publicar" : "Opções"}</SheetTitle>
              <SheetDescription className="font-serif text-obra">{titulo}</SheetDescription>
            </SheetHeader>
            <div className="flex flex-col gap-2.5 px-[18px] pb-4">
              {publicavel && (
                <Button className="w-full" onClick={() => mudar("no_ar", null, "Publicado.")}>
                  Agora
                </Button>
              )}
              {publicavel && !agendando && (
                <Button variant="secundaria" className="w-full" onClick={() => setAgendando(true)}>
                  Agendar
                </Button>
              )}
              {publicavel && agendando && (
                <div className="flex flex-col gap-2 rounded-md border border-mist-200 bg-mist-50 p-3">
                  <Label htmlFor="quando">Dia e hora (horário de Brasília)</Label>
                  <Input
                    id="quando"
                    type="datetime-local"
                    value={quando}
                    onChange={(e) => setQuando(e.target.value)}
                    validar={validarQuando}
                    erro={erroQuando}
                  />
                  <Button variant="secundaria" className="w-full" onClick={confirmarAgendamento}>
                    Agendar
                  </Button>
                </div>
              )}
              <Button variant="secundaria" className="w-full" asChild>
                <a href={`/admin/ver-como-leitora?href=${encodeURIComponent(href)}`} target="_blank" rel="noopener">
                  Ver como leitora
                </a>
              </Button>
              {estado === "agendado" && (
                <Button variant="secundaria" className="w-full" onClick={() => mudar("rascunho", null, "Agendamento cancelado.")}>
                  Cancelar agendamento
                </Button>
              )}
              {estado === "no_ar" && (
                <Button variant="secundaria" className="w-full" onClick={() => mudar("rascunho", null, "Saiu do ar.")}>
                  Tirar do ar
                </Button>
              )}
              {estado === "arquivado" ? (
                <>
                  <Button variant="secundaria" className="w-full" onClick={() => mudar("rascunho", null, "Voltou para rascunho.")}>
                    Voltar para rascunho
                  </Button>
                  {/*
                    HEU-03, exceção documentada: "Excluir para sempre" só existe
                    em Arquivados, só para texto não canônico e passa pelo
                    diálogo que nomeia o item. É exclusão lógica (excluirTexto
                    marca o texto como excluído); a UI nunca dispara DELETE
                    físico no banco nem no Storage.
                  */}
                  {!canonico && (
                    <Button variant="secundaria" className="w-full border-dashed" onClick={() => setExcluir(true)}>
                      Excluir para sempre
                    </Button>
                  )}
                </>
              ) : (
                <Button variant="secundaria" className="w-full" onClick={() => mudar("arquivado", null, "Arquivado.")}>
                  Arquivar
                </Button>
              )}
            </div>
          </SheetContent>
        </Sheet>
      </div>

      <Dialog open={excluir} onOpenChange={setExcluir}>
        <DialogContent role="alertdialog">
          <DialogHeader>
            <DialogTitle>Excluir “{titulo}” para sempre?</DialogTitle>
            <DialogDescription>Depois disso não há como recuperar este texto.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              {/* Foco inicial no botão seguro (HEU-03). */}
              <Button variant="secundaria" autoFocus>
                Manter
              </Button>
            </DialogClose>
            <Button onClick={apagar}>Excluir “{titulo}”</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

/**
 * Controle direto na linha da lista (ADM-02): 1 toque publica ou tira do ar,
 * e o aviso traz "Desfazer". Agendar e o resto ficam dentro do texto.
 */
export function PublicarRapido({ slug, titulo, estado }: { slug: string; titulo: string; estado: EstadoEditorial }) {
  const router = useRouter()
  const [ocupado, setOcupado] = React.useState(false)
  if (estado === "arquivado" || estado === "agendado") return null
  const noAr = estado === "no_ar"

  async function trocar() {
    setOcupado(true)
    const r = await seguro(acaoEstado(slug, noAr ? "rascunho" : "no_ar", null))
    setOcupado(false)
    if (!r.ok) {
      toast.erro(r.erro)
      return
    }
    const anterior = r.valor.anterior
    router.refresh()
    toast.sucesso(noAr ? "Saiu do ar." : "Publicado.", {
      desfazer: async () => {
        const volta = await seguro(acaoEstado(slug, anterior, null))
        if (!volta.ok) return toast.erro(volta.erro)
        router.refresh()
        toast.aviso("Desfeito.")
      },
    })
  }

  return (
    <Button
      variant="secundaria"
      size="compacto"
      disabled={ocupado}
      onClick={trocar}
      aria-label={`${noAr ? "Tirar do ar" : "Publicar"}: ${titulo}`}
    >
      {noAr ? "Tirar do ar" : "Publicar"}
    </Button>
  )
}
