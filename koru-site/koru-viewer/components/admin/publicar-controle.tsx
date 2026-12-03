"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { ArrowSquareOutIcon, CalendarBlankIcon, PaperPlaneTiltIcon, PencilSimpleIcon, TrashIcon } from "@phosphor-icons/react"

import type { EstadoEditorial } from "@/lib/contracts"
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
import { localSaoPauloParaIso, quandoHumano, rotuloEstado, sugestaoAgendamento, sugestoesAgendamento } from "./estado"
import { LevarSubstack } from "./levar-substack"
import { ItemMenu, MenuOpcoes } from "./menu-opcoes"

/*
 * Publicação (ADM-02, ADM-05, HEU-03, UX-01). Na página do texto, o estado e
 * a ação ficam no cabeçalho, à direita (como no Google Docs, ADM-05 item
 * 14). R6 (HEU-14, HIE-01, HIE-03): o rótulo diz a ação.
 *   - rascunho/agendado: 1 botão primário "Publicar" (abre Agora/Agendar);
 *   - no ar/arquivado: o primário é "Ver como leitora" (conferir o que está
 *     no site) e "Mudar estado" (secundário, subordinado) abre Agendar,
 *     Tirar do ar, Arquivar ou Voltar para rascunho. Não há
 * mais barra flutuante no rodapé cobrindo a folha. Dentro: Agora, Agendar
 * (sugestões de 1 toque e dia/hora com rótulo humano), Ver como leitora,
 * Tirar do ar, Arquivar.
 * Sem modal "tem certeza?": toda troca de estado volta com "Desfazer" no
 * aviso (8 s). Exclusão definitiva só para arquivados, com diálogo nominal.
 */

/*
 * As Server Actions entram por import dinâmico: o Storybook (Vite) não
 * empacota o lado servidor, e assim as stories desta barra e da lista abrem.
 * No Next o efeito é o mesmo de um import estático.
 */
const acoes = () => import("@/app/admin/_lib/acoes")
const acaoEstado = async (...a: Parameters<Awaited<ReturnType<typeof acoes>>["acaoEstado"]>) => (await acoes()).acaoEstado(...a)
const acaoExcluir = async (slug: string) => (await acoes()).acaoExcluir(slug)

/** Troca o estado e oferece Desfazer no aviso (tarefa 18: 1 toque). */
function useMudarEstado(slug: string, aoMudar?: (estado: EstadoEditorial, em: string | null) => void) {
  const router = useRouter()
  return React.useCallback(
    async function mudar(
      novo: EstadoEditorial,
      em: string | null,
      aviso: string,
      anteriorEm: string | null = null,
      /** Texto do aviso que aparece na hora (HEU-01: retorno em ≤100 ms quando o menu fecha). */
      carregando?: string
    ): Promise<boolean> {
      // O mesmo aviso troca de texto no lugar ("Publicando…" → "Publicado."), sem pular.
      const id = carregando ? `estado-${slug}-${Date.now()}` : undefined
      if (id) toast.aviso(carregando!, { id, duration: Infinity })
      const r = await seguro(acaoEstado(slug, novo, em))
      if (!r.ok) {
        toast.erro(r.erro, { id, duration: undefined, tentarDeNovo: () => void mudar(novo, em, aviso, anteriorEm, carregando) })
        return false
      }
      const anterior = r.valor.anterior
      const voltaEm = anterior === "agendado" ? anteriorEm : null
      aoMudar?.(novo, em)
      router.refresh()
      toast.sucesso(aviso, {
        id,
        duration: undefined,
        desfazer: async () => {
          const volta = await seguro(acaoEstado(slug, anterior, voltaEm))
          if (!volta.ok) {
            toast.erro(volta.erro)
            return
          }
          aoMudar?.(anterior, voltaEm)
          router.refresh()
          toast.aviso("Desfeito.")
        },
      })
      return true
    },
    [slug, router, aoMudar]
  )
}

interface PublicarControleProps {
  slug: string
  titulo: string
  href: string
  estado: EstadoEditorial
  publicarEm: string | null
  canonico: boolean
  /** Abre já no agendamento (vindo de "Agendar" na lista: tarefa 17). */
  abrirAgendando?: boolean
  /** Garante que o texto em edição foi salvo antes de mudar o estado. */
  antesDeMudar?: () => Promise<boolean>
  /** Estado do salvamento ("Salvo"), ao lado do estado editorial. */
  aviso?: React.ReactNode
  /** Corpo atual do texto: com ele, publicar abre o passo "Levar para o Substack" (FLX-02). */
  corpo?: () => string
  /** Endereço do Substack (Conexões), para o passo depois de publicar. */
  substack?: string | null
  /** Só Storybook/testes: abre o painel já no passo do Substack (como depois de "Publicar agora"). */
  publicouInicial?: boolean
  onEstado: (estado: EstadoEditorial, publicarEm: string | null) => void
}

export function PublicarControle({
  slug,
  titulo,
  href,
  estado,
  publicarEm,
  canonico,
  abrirAgendando = false,
  antesDeMudar,
  aviso,
  corpo,
  substack,
  publicouInicial = false,
  onEstado,
}: PublicarControleProps) {
  const router = useRouter()
  const podeAgendar = estado !== "arquivado"
  const [aberto, setAberto] = React.useState((abrirAgendando && podeAgendar) || publicouInicial)
  const [agendando, setAgendando] = React.useState(abrirAgendando && podeAgendar)
  const sugestoes = React.useMemo(() => sugestoesAgendamento(), [])
  const [quando, setQuando] = React.useState(() => sugestoes[0]?.valor ?? sugestaoAgendamento())
  const [outro, setOutro] = React.useState(false)
  const [erroQuando, setErroQuando] = React.useState<string | null>(null)
  const [excluir, setExcluir] = React.useState(false)
  /** Depois de "Publicar agora": o mesmo painel mostra o passo do Substack. */
  const [publicou, setPublicou] = React.useState(publicouInicial)
  const barraRef = React.useRef<HTMLDivElement>(null)
  const mudarEstado = useMudarEstado(slug, onEstado)

  const publicavel = estado === "rascunho" || estado === "agendado"

  async function mudar(novo: EstadoEditorial, em: string | null, aviso: string) {
    if (antesDeMudar && !(await antesDeMudar())) {
      toast.erro("O texto não salvou, então nada mudou. Confira a conexão e tente de novo.", {
        tentarDeNovo: () => void mudar(novo, em, aviso),
      })
      return
    }
    const ok = await mudarEstado(novo, em, aviso, publicarEm)
    if (!ok) return
    setAgendando(false)
    if (novo === "no_ar" && corpo) {
      setPublicou(true)
      return
    }
    setAberto(false)
    // A11Y-04: o item tocado some depois da ação; o foco não pode cair no body.
    requestAnimationFrame(() => {
      const ativo = document.activeElement
      if (!ativo || ativo === document.body || !ativo.isConnected) {
        barraRef.current?.querySelector<HTMLButtonElement>("button[data-gatilho-publicar]")?.focus()
      }
    })
  }

  function validarQuando(valor: string) {
    const iso = localSaoPauloParaIso(valor)
    if (!iso) return "Escolha o dia e a hora."
    if (Date.parse(iso) < Date.now() + 60_000) return "Escolha um horário daqui pra frente."
    return null
  }

  const isoQuando = localSaoPauloParaIso(quando)
  const rotuloQuando = isoQuando ? quandoHumano(isoQuando) : null

  async function confirmarAgendamento() {
    const erro = validarQuando(quando)
    setErroQuando(erro)
    if (erro || !isoQuando) return
    await mudar("agendado", isoQuando, `Agendado para ${quandoHumano(isoQuando)}.`)
  }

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
    <div ref={barraRef} data-slot="barra-publicar" className="flex w-full min-w-0 items-center justify-between gap-3">
      <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
        <p className="min-w-0 truncate text-ui" aria-live="polite">
          <span className="sr-only">Estado: </span>
          <span className="font-bold">{rotuloEstado(estado, publicarEm)}</span>
        </p>
        {aviso}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {!publicavel && (
          // A ação principal de um texto no ar (ou arquivado): conferir como a leitora vê.
          <Button variant="primaria" asChild>
            <a href={`/admin/ver-como-leitora?href=${encodeURIComponent(href)}`} target="_blank" rel="noopener">
              <ArrowSquareOutIcon aria-hidden="true" />
              {/* No celular a linha divide espaço com o estado e "Mudar estado": rótulo curto. */}
              <span className="sm:hidden">Ver no site</span>
              <span className="hidden sm:inline">Ver como leitora</span>
            </a>
          </Button>
        )}
        <Sheet
          open={aberto}
          onOpenChange={(v) => {
            setAberto(v)
            if (!v) {
              setAgendando(false)
              setOutro(false)
              setErroQuando(null)
              setPublicou(false)
            }
          }}
        >
          <SheetTrigger asChild>
            {/* R6 (PAR-03, HEU-14): 1 primária por tela; o rótulo diz a ação. */}
            <Button data-gatilho-publicar="" variant={publicavel ? "primaria" : "secundaria"}>
              {publicavel ? "Publicar" : "Mudar estado"}
            </Button>
          </SheetTrigger>
          <SheetContent side="bottom" className="sm:mx-auto sm:max-w-lg">
            <SheetHeader>
              <SheetTitle>{publicou ? "Publicado. Agora, o Substack" : agendando ? "Agendar" : publicavel ? "Publicar" : "Mudar estado"}</SheetTitle>
              <SheetDescription className="font-serif text-obra">{titulo}</SheetDescription>
            </SheetHeader>
            <div className="flex flex-col gap-2.5 px-[18px] pb-4">
              {publicou && corpo ? (
                <div className="flex flex-col gap-6" data-slot="passo-substack">
                  <LevarSubstack slug={slug} href={href} titulo={titulo} corpo={corpo} nivel={3} endereco={substack} />
                  <Button variant="secundaria" className="w-full" onClick={() => setAberto(false)}>
                    Concluir
                  </Button>
                </div>
              ) : agendando ? (
                <div className="flex flex-col gap-3" data-slot="agendar">
                  {estado === "no_ar" && <p className="text-ui">O texto sai do ar agora e volta no horário escolhido.</p>}
                  <div role="group" aria-label="Quando" className="flex flex-wrap gap-2">
                    {sugestoes.map((s) => (
                      <Button
                        key={s.valor}
                        variant="segmentado"
                        size="compacto"
                        aria-pressed={!outro && quando === s.valor}
                        onClick={() => (setOutro(false), setQuando(s.valor), setErroQuando(null))}
                      >
                        {s.rotulo}
                      </Button>
                    ))}
                    <Button variant="segmentado" size="compacto" aria-pressed={outro} onClick={() => setOutro(true)}>
                      Outro dia
                    </Button>
                  </div>
                  {outro && (
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="quando">Dia e hora (horário de Brasília)</Label>
                      <Input
                        id="quando"
                        type="datetime-local"
                        value={quando}
                        onChange={(e) => (setQuando(e.target.value), setErroQuando(null))}
                        validar={validarQuando}
                        erro={erroQuando}
                      />
                    </div>
                  )}
                  <Button className="w-full" onClick={confirmarAgendamento} disabled={!rotuloQuando}>
                    {rotuloQuando ? `Agendar para ${rotuloQuando}` : "Agendar"}
                  </Button>
                  <Button variant="secundaria" className="w-full" onClick={() => setAgendando(false)}>
                    Voltar
                  </Button>
                </div>
              ) : (
                <>
                  {publicavel && (
                    <Button className="w-full" onClick={() => mudar("no_ar", null, "Publicado.")}>
                      Publicar agora
                    </Button>
                  )}
                  {podeAgendar && (
                    <Button variant="secundaria" className="w-full" onClick={() => setAgendando(true)}>
                      <CalendarBlankIcon aria-hidden="true" />
                      {estado === "agendado" ? "Mudar o horário" : "Agendar"}
                    </Button>
                  )}
                  {publicavel && (
                    <Button variant="secundaria" className="w-full" asChild>
                      <a href={`/admin/ver-como-leitora?href=${encodeURIComponent(href)}`} target="_blank" rel="noopener">
                        <ArrowSquareOutIcon aria-hidden="true" />
                        Ver como leitora
                      </a>
                    </Button>
                  )}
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
                        HEU-03, exceção a decidir com a autora: "Excluir para sempre"
                        só existe em Arquivados, só para texto não canônico e passa
                        pelo diálogo que nomeia o item. É o ÚNICO delete físico que
                        a UI dispara (excluirDefinitivo: apaga o arquivo de content/
                        e a linha de documents_catalog). Fio coral de 2px: parece
                        perigoso, nunca desabilitado (o tracejado é do disabled).
                      */}
                      {!canonico && (
                        <Button
                          variant="secundaria"
                          className="w-full border-2 border-coral bg-paper hover:bg-rosa-palido"
                          onClick={() => setExcluir(true)}
                        >
                          <TrashIcon aria-hidden="true" />
                          Excluir para sempre
                        </Button>
                      )}
                    </>
                  ) : (
                    <Button variant="secundaria" className="w-full" onClick={() => mudar("arquivado", null, "Arquivado.")}>
                      Arquivar
                    </Button>
                  )}
                </>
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
 * 1 controle por linha da lista (ADM-01, ADM-02, UX-01): o círculo "Opções",
 * sem ação destrutiva. Publicar está a 2 toques (tarefa 16) e mostra
 * "Publicando…" na hora em que o menu fecha (HEU-01); Agendar abre o texto já
 * no agendamento (tarefa 17). Tirar do ar, Cancelar agendamento e Arquivar
 * ficam só no sheet da página do texto, com Desfazer.
 */
export function OpcoesDaLinha({
  slug,
  titulo,
  estado,
  publicarEm,
  className,
}: {
  slug: string
  titulo: string
  estado: EstadoEditorial
  publicarEm: string | null
  className?: string
}) {
  const mudar = useMudarEstado(slug)
  const abrir = `/admin/texto/${slug}`
  return (
    <MenuOpcoes rotulo={`Opções: ${titulo}`} className={className}>
      {(estado === "rascunho" || estado === "agendado") && (
        <ItemMenu onSelect={() => void mudar("no_ar", null, "Publicado.", publicarEm, "Publicando…")}>
          <PaperPlaneTiltIcon size={18} aria-hidden="true" /> Publicar agora
        </ItemMenu>
      )}
      {estado !== "arquivado" && (
        <ItemMenu href={`${abrir}?agendar=1`}>
          <CalendarBlankIcon size={18} aria-hidden="true" /> {estado === "agendado" ? "Mudar o horário" : "Agendar"}
        </ItemMenu>
      )}
      <ItemMenu href={abrir}>
        <PencilSimpleIcon size={18} aria-hidden="true" /> Abrir o texto
      </ItemMenu>
    </MenuOpcoes>
  )
}
