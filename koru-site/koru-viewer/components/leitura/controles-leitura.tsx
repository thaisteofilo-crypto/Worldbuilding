"use client"

/*
 * Caixa de controles da leitura (R6: CTL-01, CTL-02, PAR-02, PAR-05;
 * tarefas T4, T5, T7). UM componente, montado uma vez pela CromoLeitura,
 * igual nos 4 tipos de leitura (livro, contos, bíblia, mundo) e nas 2
 * larguras: uma pílula fixa na base, centrada na coluna de texto, com 3
 * controles sempre na mesma ordem e com o mesmo DOM:
 *
 *   1. Ouvir    ("Ouvir" → "Pausar"/"Continuar"; sem faixa publicada, o
 *               mesmo botão mostra o estado "Áudio em breve", aria-disabled,
 *               sem mudar o layout). Estado anunciado (role=status).
 *   2. Aa       tamanho da letra (A−, tamanho atual, A+) e as ações raras
 *               (conversar, modo imersivo, voltar ao topo), num popover:
 *               1 toque para abrir, 1 para aumentar (T5 = 2).
 *   3. Sumário  sheet com o sumário e o progresso (T7 = 2).
 *
 * Nenhuma variante escondida por CSS: o que muda entre obras (faixa, mapa
 * de sincronia) muda o ESTADO de um controle, nunca a lista de controles.
 * O conteúdo dos popovers/sheets mora em portal, fora da caixa.
 *
 * Parcimônia (PAR-02): 3 interativos + os 3 do cabeçalho = 6 no 1º viewport.
 * Revelação (PAR-05): rolar para baixo recolhe a caixa junto com o
 * cabeçalho (html[data-cromo-oculto], da CromoLeitura); subir, tocar no
 * texto ou focar pelo teclado traz de volta. Sob movimento reduzido, só
 * opacidade. No fim do texto ela sai do caminho do "Próximo" (inert).
 */

import * as React from "react"
import { Popover } from "radix-ui"
import {
  ArrowUpIcon,
  ChatCircleTextIcon,
  HeadphonesIcon,
  ListIcon,
  PauseIcon,
  PlayIcon,
  TextAaIcon,
} from "@phosphor-icons/react"

import type { Obra } from "@/lib/contracts"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { PontoCor } from "@/components/koru/ponto-cor"
import { useEstadoLeitura } from "@/lib/reading/observador-paragrafos"
import {
  alternar,
  definirImersivo,
  tocarPagina,
  useAudio,
  type OfertaAudio,
} from "@/components/audio/audio-store"
import { AjusteTexto, aplicarEscalaSalva } from "@/components/leitura/ajuste-texto"
import { SumarioSheet } from "@/components/leitura/sumario-sheet"
import { irPara } from "@/components/leitura/sumario"
import { useNavegacaoLeitura } from "@/components/leitura/navegacao-leitura"
import type { ItemSumario } from "@/components/leitura/leitura-shell"
import { ChatTardio, abrirConversaLeitura, prepararConversa } from "@/components/chat/chat-tardio"
import styles from "@/components/leitura/controles-leitura.module.css"

const useIsoLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

interface ControlesLeituraProps {
  obra: Obra
  itens: readonly ItemSumario[]
  /** Faixa publicada da página (SSR); null = "Áudio em breve". */
  oferta: OfertaAudio | null
  extras?: React.ReactNode
}

/* ─── 1. Ouvir ─────────────────────────────────────────────────────── */

/*
 * CTL-01: a largura do "Ouvir" não muda com o estado. Todos os rótulos
 * ficam empilhados na mesma célula (o mais longo dá a largura); só o do
 * estado atual aparece. Aa e Sumário nunca andam entre páginas com e sem
 * áudio, nem ao tocar ou pausar. O nome acessível vem do aria-label.
 */
const ROTULOS_OUVIR = ["Ouvir", "Pausar", "Continuar", "Ouvir de novo", "Áudio em breve"] as const
type RotuloOuvir = (typeof ROTULOS_OUVIR)[number]

function ControleOuvir({ oferta }: { oferta: OfertaAudio | null }) {
  const loja = useAudio()
  const pagina = loja.pagina ?? oferta
  const { atual, estado } = loja
  const daPagina = Boolean(pagina && atual?.faixa.id === pagina.faixa.id && estado !== "parado")
  const tocando = daPagina && (estado === "tocando" || estado === "carregando")

  let rotulo: RotuloOuvir = "Áudio em breve"
  let nome = "Áudio em breve: este texto ainda não tem narração"
  let anuncio = ""
  let Icone = HeadphonesIcon
  if (pagina && !daPagina) {
    rotulo = "Ouvir"
    nome = `Ouvir ${pagina.obra.titulo}`
  } else if (pagina && tocando) {
    rotulo = "Pausar"
    nome = "Pausar o áudio"
    anuncio = estado === "carregando" ? "Carregando o áudio" : "Tocando"
    Icone = PauseIcon
  } else if (pagina && daPagina) {
    rotulo = estado === "fim" ? "Ouvir de novo" : "Continuar"
    nome = estado === "fim" ? "Ouvir de novo do começo" : "Continuar o áudio"
    anuncio = estado === "erro" ? "Não foi possível tocar o áudio" : estado === "fim" ? "Fim do áudio" : "Pausado"
    Icone = PlayIcon
  }

  return (
    <>
      <Button
        variant="segmentado"
        size="compacto"
        data-controle="ouvir"
        aria-label={nome}
        aria-disabled={pagina ? undefined : true}
        carregando={daPagina && estado === "carregando"}
        title={pagina ? undefined : "A narração deste texto ainda não foi publicada"}
        className={cn(styles.botao, !pagina && "border-dashed hover:bg-mist-100")}
        onClick={() => {
          if (!pagina) return
          if (daPagina) alternar()
          else tocarPagina(pagina)
        }}
      >
        {/* Ícone dentro de cada rótulo: o conjunto ícone + palavra centra na
            célula (a mais larga), em vez de o ícone ficar na ponta do botão. */}
        <span aria-hidden="true" className={styles.rotulos}>
          {ROTULOS_OUVIR.map((r) => (
            <span key={r} data-ativo={r === rotulo ? "" : undefined}>
              <Icone aria-hidden="true" className={cn(styles.icone, "size-5", Icone === HeadphonesIcon && "translate-y-[0.94px]")} />
              <span>{r}</span>
            </span>
          ))}
        </span>
      </Button>
      {/* CTL-02: tocando/pausado anunciado (região sempre presente: o DOM não muda). */}
      <span role="status" data-slot="estado-audio" className="sr-only">
        {anuncio}
      </span>
    </>
  )
}

/* ─── 2. Aa: tamanho da letra + ações raras ─────────────────────────── */

function ControleTexto({ obra, oferta }: { obra: Obra; oferta: OfertaAudio | null }) {
  const [aberto, setAberto] = React.useState(false)
  const gatilho = React.useRef<HTMLButtonElement>(null)
  const loja = useAudio()
  const pagina = loja.pagina ?? oferta
  const carregada = Boolean(pagina && loja.atual?.faixa.id === pagina.faixa.id && loja.estado !== "parado")
  const comMapa = carregada && Boolean(pagina?.faixa.mapa?.length)
  const idTamanho = React.useId()
  const idAcoes = React.useId()

  // UI-02: as ações raras são o Button do sistema (segmentado), na largura do popover.
  const item = "w-full justify-start gap-3"

  return (
    <Popover.Root open={aberto} onOpenChange={setAberto} modal>
      <Popover.Trigger asChild>
        <Button
          ref={gatilho}
          variant="segmentado"
          size="icone"
          data-controle="tamanho"
          aria-label="Tamanho da letra e outras ações"
          title="Tamanho da letra e outras ações"
          className={styles.botao}
        >
          <TextAaIcon aria-hidden="true" className="size-5" />
        </Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          data-slot="popover-tamanho"
          aria-label="Tamanho da letra e outras ações"
          side="top"
          align="center"
          sideOffset={10}
          collisionPadding={12}
          className={cn(
            styles.popover,
            "z-50 flex w-[min(20rem,calc(100vw-24px))] flex-col gap-5 rounded-lg border border-ink bg-paper p-4 text-ink shadow-sheet"
          )}
        >
          <div role="group" aria-labelledby={idTamanho} className="flex flex-col gap-2">
            <p id={idTamanho} className="font-sans text-leitura-rotulo font-bold uppercase text-ink">
              Tamanho da letra
            </p>
            <AjusteTexto />
          </div>
          <div role="group" aria-labelledby={idAcoes} className="flex flex-col gap-1 border-t border-mist-200 pt-4">
            <p id={idAcoes} className="pb-1 font-sans text-leitura-rotulo font-bold uppercase text-ink">
              Outras ações
            </p>
            <Button
              variant="segmentado"
              size="compacto"
              className={item}
              onPointerEnter={prepararConversa}
              onFocus={prepararConversa}
              onClick={() => {
                setAberto(false)
                // Depois que o popover devolveu o foco ao "Aa": a conversa volta para ele ao fechar.
                requestAnimationFrame(() => abrirConversaLeitura(gatilho.current))
              }}
            >
              <ChatCircleTextIcon aria-hidden="true" className="size-5 shrink-0" />
              Conversar sobre {obra.tipo === "mundo" ? "o mundo" : "este texto"}
            </Button>
            {comMapa && (
              <Button
                variant="segmentado"
                size="compacto"
                aria-pressed={loja.imersivo}
                className={item}
                onClick={() => {
                  definirImersivo(!loja.imersivo)
                  setAberto(false)
                }}
              >
                <HeadphonesIcon aria-hidden="true" className="size-5 shrink-0" />
                {loja.imersivo ? "Sair do modo imersivo" : "Modo imersivo: o texto segue a voz"}
              </Button>
            )}
            <Button
              variant="segmentado"
              size="compacto"
              className={item}
              onClick={() => {
                setAberto(false)
                irPara(() => window.scrollTo({ top: 0 }))
              }}
            >
              <ArrowUpIcon aria-hidden="true" className="size-5 shrink-0" />
              Voltar ao topo
            </Button>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}

/* ─── 3. Sumário ───────────────────────────────────────────────────── */

const BotaoSumarioCaixa = React.forwardRef<HTMLButtonElement, React.ComponentProps<typeof Button>>(
  function BotaoSumarioCaixa(props, ref) {
    const { cor } = useNavegacaoLeitura()
    return (
      <Button
        ref={ref}
        variant="segmentado"
        size="compacto"
        data-controle="sumario"
        {...props}
        className={cn(styles.botao, props.className)}
      >
        <ListIcon aria-hidden="true" className={cn(styles.icone, "size-5")} />
        <span>Sumário</span>
        <PontoCor cor={cor} />
      </Button>
    )
  }
)

/**
 * M8-HIE-01: true enquanto a caixa (fixa na base) cobriria um card dos blocos
 * largos da LeituraShell ([data-slot="leitura-largo"], os carrosséis da
 * /mundo). Mede a posição de repouso da caixa (sem o translate de recolher).
 * Sem blocos largos, nunca liga.
 */
function useSobreCardLargo(ref: React.RefObject<HTMLDivElement | null>): boolean {
  const [sobre, setSobre] = React.useState(false)
  React.useEffect(() => {
    const caixa = ref.current
    const largo = document.querySelector<HTMLElement>('[data-slot="leitura-largo"]')
    if (!caixa || !largo) return
    let quadro = 0
    const medir = () => {
      const r = caixa.getBoundingClientRect()
      const base = window.innerHeight - (parseFloat(getComputedStyle(caixa).bottom) || 0)
      const topo = base - caixa.offsetHeight - 8
      let cobre = false
      for (const a of largo.querySelectorAll<HTMLElement>("li > a")) {
        const c = a.getBoundingClientRect()
        if (c.bottom > topo && c.top < base && c.right > r.left && c.left < r.right) {
          cobre = true
          break
        }
      }
      setSobre(cobre)
    }
    const agendar = () => {
      cancelAnimationFrame(quadro)
      quadro = requestAnimationFrame(medir)
    }
    medir()
    window.addEventListener("scroll", agendar, { passive: true })
    window.addEventListener("resize", agendar)
    // Os trilhos rolam na horizontal: um card pode entrar sob a caixa sem scroll da página.
    largo.addEventListener("scroll", agendar, { passive: true, capture: true })
    return () => {
      cancelAnimationFrame(quadro)
      window.removeEventListener("scroll", agendar)
      window.removeEventListener("resize", agendar)
      largo.removeEventListener("scroll", agendar, { capture: true })
    }
  }, [ref])
  return sobre
}

/* ─── A caixa ──────────────────────────────────────────────────────── */

export function ControlesLeitura({ obra, itens, oferta, extras }: ControlesLeituraProps) {
  const { noFim: fimDoTexto } = useEstadoLeitura()
  const ref = React.useRef<HTMLDivElement>(null)
  // A11Y-12: com o foco dentro da caixa (ex.: Enter em "Ouvir" no fim do
  // texto), ela não vira inert: o foco nunca cai no <body>.
  const [focoDentro, setFocoDentro] = React.useState(false)
  const noFim = fimDoTexto && !focoDentro
  const sobreCard = useSobreCardLargo(ref)

  // CTL-02: a preferência de tamanho vale já na montagem (antes da pintura do cliente).
  useIsoLayoutEffect(() => {
    aplicarEscalaSalva()
  }, [])

  // Centro da coluna de texto (a caixa fica sob o texto, nunca solta no canto)
  // e altura reservada no scroll-padding do <html> (o foco nunca para sob ela).
  React.useEffect(() => {
    const caixa = ref.current
    const corpo = document.querySelector<HTMLElement>('[data-slot="leitura-corpo"]')
    const raiz = document.documentElement
    if (!caixa) return
    const medir = () => {
      if (corpo) {
        const r = corpo.getBoundingClientRect()
        caixa.style.setProperty("--controles-x", `${Math.round(r.left + r.width / 2)}px`)
      }
      raiz.style.setProperty("--flutuantes-h", `${Math.ceil(caixa.offsetHeight) + 28}px`)
    }
    medir()
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(medir)
    if (corpo) ro?.observe(corpo)
    ro?.observe(caixa)
    window.addEventListener("resize", medir)
    return () => {
      ro?.disconnect()
      window.removeEventListener("resize", medir)
      raiz.style.removeProperty("--flutuantes-h")
    }
  }, [])

  return (
    <>
      <div
        ref={ref}
        role="group"
        aria-label="Controles da leitura"
        data-slot="controles-leitura"
        // M8-HIE-01: sobre um card dos carrosséis (/mundo) a caixa recolhe,
        // mas continua no Tab (o foco de teclado a traz de volta).
        data-oculto={noFim || sobreCard ? "" : undefined}
        // No fim do texto a caixa sai do caminho do "Próximo" e do Tab.
        inert={noFim}
        onFocus={() => setFocoDentro(true)}
        onBlur={(e) => {
          // Foco que vai para o popover/sheet aberto pela caixa (portal) ainda conta como dentro:
          // ao fechar, ele volta ao gatilho, que não pode estar inert.
          const para = e.relatedTarget as HTMLElement | null
          const sobreposicao = '[role="dialog"], [data-radix-popper-content-wrapper]'
          if (para ? e.currentTarget.contains(para) || para.closest(sobreposicao) : document.querySelector(sobreposicao)) return
          setFocoDentro(false)
        }}
        className={cn(styles.caixa, "flex items-center gap-1 rounded-full border border-ink bg-paper p-1 shadow-float")}
      >
        {/* M8-PAR-04: a /mundo é o hub, não um texto para ouvir: sem controle de áudio. */}
        {obra.tipo !== "mundo" && <ControleOuvir oferta={oferta} />}
        <ControleTexto obra={obra} oferta={oferta} />
        <SumarioSheet obra={obra} itens={itens} extras={extras} gatilho={<BotaoSumarioCaixa />} />
      </div>
      {/* Conversa: fora do popover, para não fechar junto com ele. */}
      <ChatTardio slug={obra.slug} titulo={obra.titulo} secao={obra.tipo} semGatilho />
    </>
  )
}
