"use client"

import * as React from "react"
import Image from "next/image"
import { createPortal } from "react-dom"
import { useRouter } from "next/navigation"
import { ArrowCounterClockwiseIcon, UploadSimpleIcon } from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { cn } from "@/lib/utils"
import { BarraEnvio, CampoAlt, chamar } from "./grade-imagens"
import { SeletorArquivo } from "./seletor-arquivo"

/*
 * Editor ao vivo (pedido da autora, 2026-11-04: "nas configurações, igual o
 * site normal, apenas com os botões para subir imagem"). A página do site é
 * montada com os componentes reais (hero, seções, capa de leitura, telas de
 * estado) e fica `inert`: nada nela navega nem entra na ordem de Tab. Por
 * cima, numa camada própria, cada espaço de imagem ganha só uma pílula
 * "Trocar imagem", posicionada pela caixa medida do alvo (ResizeObserver).
 * Escolhido o arquivo, a prévia entra no próprio espaço (portal para dentro
 * do alvo: herda o recorte e o raio do site), a barra mostra o envio real e,
 * no fim, aparece um "Desfazer" discreto (o toast também traz Desfazer).
 * O envio é o mesmo dos Banners: /api/admin/imagens (uso "home"), via
 * `chamar` de grade-imagens. Falha = frase gentil no espaço + toast com
 * "Tentar de novo".
 * Depois de subir, um painel pequeno sob o espaço traz a descrição (alt)
 * opcional da imagem (CampoAlt, salva sozinha e tem Desfazer), o
 * "Desfazer" da troca e "Pronto". Assim a autora não precisa ir aos Banners.
 * `largo`: a prévia sai da coluna de 960px do admin e ocupa a largura real
 * da janela (desktop a 1440 e celular a 390 iguais ao site); vira uma faixa
 * de largura total, então fica reta, só com fios em cima e embaixo.
 */

export interface SlotAoVivo {
  /** Chave do espaço no bucket banners (ex.: "slot-inicio"). */
  chave: string
  /** Nome humano, usado no rótulo "Trocar imagem de <titulo>". */
  titulo: string
  /** Seletor CSS do espaço de imagem dentro da prévia. */
  alvo: string
  /** Descrição atual da imagem (alt), editável depois da troca. */
  alt?: string
}

type Resposta = { arquivada?: string | null }

export type EstadoSlot =
  | { fase: "parado" }
  | { fase: "subindo"; progresso: number }
  | { fase: "erro"; mensagem: string }
  | { fase: "trocada"; arquivada: string | null }

interface Caixa {
  el: HTMLElement
  top: number
  left: number
  width: number
  height: number
  raio: string
}

interface Props {
  slots: SlotAoVivo[]
  /** A página do site, montada com os componentes reais. */
  children: React.ReactNode
  /** Envio do arquivo (padrão: POST /api/admin/imagens com progresso). Stories injetam o seu. */
  enviar?: (form: FormData, aoProgredir: (fracao: number) => void) => Promise<Resposta>
  /** Desfazer (padrão: PATCH /api/admin/imagens). */
  restaurar?: (chave: string, arquivada: string | null) => Promise<unknown>
  /** Só para stories: estado e prévia de partida de cada espaço. */
  inicial?: Record<string, { estado: EstadoSlot; previa?: string }>
  /** Ocupa a largura inteira da janela, fora da coluna do admin. */
  largo?: boolean
  className?: string
}

const ACEITA = "image/jpeg,image/png,image/webp,image/avif"

const enviarPadrao = (form: FormData, aoProgredir: (f: number) => void) => chamar("POST", form, aoProgredir)
const restaurarPadrao = (chave: string, arquivada: string | null) => chamar("PATCH", { uso: "home", chave, arquivada })

export function EditorAoVivo({
  slots,
  children,
  enviar = enviarPadrao,
  restaurar = restaurarPadrao,
  inicial,
  largo = false,
  className,
}: Props) {
  const raiz = React.useRef<HTMLDivElement>(null)
  const conteudo = React.useRef<HTMLDivElement>(null)
  const [caixas, setCaixas] = React.useState<Record<string, Caixa>>({})

  // A prévia não tem ação primária: a pílula "primaria" do site vira figura neutra (PAR-03).
  React.useLayoutEffect(() => {
    conteudo.current?.querySelectorAll<HTMLElement>('[data-variant="primaria"]').forEach((el) => {
      el.dataset.variant = "previa"
      el.dataset.previaPrimaria = ""
    })
  })

  // 100vw inclui a barra de rolagem clássica (Windows): desconta para não rolar de lado.
  React.useLayoutEffect(() => {
    if (!largo) return
    const r = raiz.current
    const ajustar = () => r?.style.setProperty("--barra", `${window.innerWidth - document.documentElement.clientWidth}px`)
    ajustar()
    window.addEventListener("resize", ajustar)
    return () => window.removeEventListener("resize", ajustar)
  }, [largo])

  React.useLayoutEffect(() => {
    const r = raiz.current
    const c = conteudo.current
    if (!r || !c) return
    let quadro = 0
    const observados = new Set<Element>()
    const ro = new ResizeObserver(() => agendar())

    function medir() {
      quadro = 0
      const base = r!.getBoundingClientRect()
      const novas: Record<string, Caixa> = {}
      for (const s of slots) {
        const el = c!.querySelector<HTMLElement>(s.alvo)
        if (!el) continue
        if (!observados.has(el)) {
          observados.add(el)
          ro.observe(el)
        }
        const b = el.getBoundingClientRect()
        if (b.width === 0 || b.height === 0) continue
        novas[s.chave] = {
          el,
          top: b.top - base.top,
          left: b.left - base.left,
          width: b.width,
          height: b.height,
          raio: getComputedStyle(el).borderRadius,
        }
      }
      setCaixas((antes) => (iguais(antes, novas) ? antes : novas))
    }
    function agendar() {
      if (!quadro) quadro = requestAnimationFrame(medir)
    }

    medir()
    ro.observe(c)
    // O servidor pode trocar a imagem por baixo (router.refresh): mede de novo.
    const mo = new MutationObserver(agendar)
    mo.observe(c, { childList: true, subtree: true })
    window.addEventListener("resize", agendar)
    void document.fonts?.ready.then(agendar)
    return () => {
      cancelAnimationFrame(quadro)
      ro.disconnect()
      mo.disconnect()
      window.removeEventListener("resize", agendar)
    }
  }, [slots])

  return (
    <div
      ref={raiz}
      data-slot="editor-ao-vivo"
      className={cn(
        "relative bg-paper",
        largo
          ? "left-[calc(50%-50vw+var(--barra,0px)/2)] w-[calc(100vw-var(--barra,0px))] border-y border-ink"
          : "rounded-lg border border-ink",
        className
      )}
    >
      {/* A página como a leitora vê; inert: sem navegação nem foco aqui dentro. */}
      {/*
        PAR-03: a página de fundo tem os botões do site (ex.: "Começar pela Bíblia"); aqui eles são
        só figura. data-previa troca a pílula preta pela neutra, para a única primária da tela ser a
        troca de imagem (ver o efeito abaixo).
      */}
      <div
        ref={conteudo}
        inert
        className="select-none overflow-hidden rounded-[inherit] [&_[data-previa-primaria]]:border-ink [&_[data-previa-primaria]]:bg-mist-100 [&_[data-previa-primaria]]:text-ink"
      >
        {children}
      </div>
      <ul aria-label="Imagens desta página" className="pointer-events-none absolute inset-0">
        {slots.map((s, i) =>
          caixas[s.chave] ? (
            <SlotBotao
              key={s.chave}
              principal={i === 0}
              slot={s}
              caixa={caixas[s.chave]}
              enviar={enviar}
              restaurar={restaurar}
              inicial={inicial?.[s.chave]}
            />
          ) : null
        )}
      </ul>
    </div>
  )
}

function iguais(a: Record<string, Caixa>, b: Record<string, Caixa>) {
  const ka = Object.keys(a)
  if (ka.length !== Object.keys(b).length) return false
  return ka.every((k) => {
    const x = a[k]
    const y = b[k]
    return (
      y &&
      x.el === y.el &&
      Math.abs(x.top - y.top) < 0.5 &&
      Math.abs(x.left - y.left) < 0.5 &&
      Math.abs(x.width - y.width) < 0.5 &&
      Math.abs(x.height - y.height) < 0.5 &&
      x.raio === y.raio
    )
  })
}

function SlotBotao({
  principal = false,
  slot,
  caixa,
  enviar,
  restaurar,
  inicial,
}: {
  /** R6 (PAR-03): só o primeiro espaço da página é a pílula preta (1 ação primária por tela). */
  principal?: boolean
  slot: SlotAoVivo
  caixa: Caixa
  enviar: NonNullable<Props["enviar"]>
  restaurar: NonNullable<Props["restaurar"]>
  inicial?: { estado: EstadoSlot; previa?: string }
}) {
  const router = useRouter()
  const entrada = React.useRef<HTMLInputElement>(null)
  const [estado, setEstado] = React.useState<EstadoSlot>(inicial?.estado ?? { fase: "parado" })
  const [previa, setPrevia] = React.useState<string | null>(inicial?.previa ?? null)
  // Painel da descrição: abre ao fim de cada troca; "Pronto" recolhe (o Desfazer volta ao espaço).
  const [painel, setPainel] = React.useState(inicial?.estado.fase === "trocada")
  const id = `trocar-${slot.chave}`
  const subindo = estado.fase === "subindo"

  async function trocar(arquivo: File | undefined) {
    if (!arquivo || subindo) return
    const local = URL.createObjectURL(arquivo)
    setPrevia(local)
    setEstado({ fase: "subindo", progresso: 0 })
    const form = new FormData()
    form.set("uso", "home")
    form.set("chave", slot.chave)
    form.set("arquivo", arquivo)
    try {
      const { arquivada = null } = await enviar(form, (progresso) => setEstado({ fase: "subindo", progresso }))
      setEstado({ fase: "trocada", arquivada })
      setPainel(true)
      router.refresh()
      toast.sucesso(`${slot.titulo}: imagem trocada.`, { desfazer: () => void desfazer(arquivada) })
    } catch (e) {
      URL.revokeObjectURL(local)
      setPrevia(null)
      const mensagem = (e as Error).message
      setEstado({ fase: "erro", mensagem })
      toast.erro(mensagem, { tentarDeNovo: () => void trocar(arquivo) })
    }
  }

  async function desfazer(arquivada: string | null) {
    try {
      await restaurar(slot.chave, arquivada)
      setPrevia(null)
      setEstado({ fase: "parado" })
      setPainel(false)
      router.refresh()
      toast.aviso("Desfeito.")
    } catch (e) {
      toast.erro((e as Error).message)
    }
  }

  return (
    <li
      data-slot-ao-vivo={slot.chave}
      style={{ top: caixa.top, left: caixa.left, width: caixa.width, height: caixa.height, borderRadius: caixa.raio }}
      className={cn("group absolute flex flex-col items-center justify-center gap-2 p-3", painel && "z-10")}
    >
      {/* Contorno do espaço: aparece no hover e no foco, para a autora ver o que vai trocar. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] outline-2 -outline-offset-2 outline-transparent outline-dashed transition-[outline-color] duration-150 ease-[var(--ease-suave)] group-hover:outline-ink/50 group-has-[:focus-visible]:outline-ink motion-reduce:transition-none"
      />
      {previa &&
        createPortal(
          <Image
            src={previa}
            alt=""
            fill
            unoptimized
            sizes="100vw"
            data-previa-ao-vivo=""
            className="z-[1] object-cover transition-[scale] duration-200 ease-[var(--ease-out)] starting:scale-[1.02] motion-reduce:transition-none"
          />,
          caixa.el
        )}
      <Button
        id={id}
        variant={principal ? "primaria" : "secundaria"}
        size="compacto"
        className="pointer-events-auto shadow-sm"
        onClick={() => entrada.current?.click()}
        carregando={subindo}
        aria-label={`Trocar imagem de ${slot.titulo}`}
      >
        <UploadSimpleIcon aria-hidden="true" />
        Trocar imagem
      </Button>
      {estado.fase === "trocada" && !painel && (
        <BotaoDesfazer titulo={slot.titulo} onClick={() => void desfazer(estado.arquivada)} />
      )}
      {estado.fase === "trocada" && painel && (
        <div
          data-painel-alt=""
          role="group"
          aria-label={`Imagem nova: ${slot.titulo}`}
          className="pointer-events-auto absolute left-1/2 top-full mt-2 flex w-[min(22rem,calc(100vw-2rem))] -translate-x-1/2 flex-col gap-3 rounded-lg border border-ink bg-paper p-4 shadow-md transition-[translate] duration-200 ease-[var(--ease-out)] starting:-translate-y-1 motion-reduce:transition-none"
        >
          <CampoAlt uso="home" chave={slot.chave} inicial={slot.alt ?? ""} />
          <div className="flex flex-wrap items-center gap-2">
            <BotaoDesfazer titulo={slot.titulo} onClick={() => void desfazer(estado.arquivada)} />
            <Button variant="secundaria" size="compacto" className="ml-auto" onClick={() => setPainel(false)}>
              Pronto
            </Button>
          </div>
        </div>
      )}
      <span aria-live="polite" className="contents">
        {estado.fase === "erro" && (
          <span className="pointer-events-auto max-w-[32ch] text-balance rounded-lg bg-paper px-4 py-1.5 text-center text-ui text-ink">
            Não deu para enviar agora. A imagem de antes continua.
          </span>
        )}
      </span>
      {subindo && <BarraEnvio fracao={estado.progresso} className="absolute inset-x-2 bottom-2 z-[2]" />}
      <SeletorArquivo
        ref={entrada}
        accept={ACEITA}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          void trocar(e.target.files?.[0])
          e.target.value = ""
        }}
      />
    </li>
  )
}

function BotaoDesfazer({ titulo, onClick }: { titulo: string; onClick: () => void }) {
  return (
    <Button
      variant="secundaria"
      size="compacto"
      className="pointer-events-auto bg-paper"
      onClick={onClick}
      aria-label={`Desfazer a troca de ${titulo}`}
    >
      <ArrowCounterClockwiseIcon aria-hidden="true" />
      Desfazer
    </Button>
  )
}
