"use client"

import * as React from "react"
import { Slot } from "radix-ui"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

/*
 * Três tipos de botão e nenhum outro (IDV-04):
 * - primaria: pílula de tinta sólida, uma por viewport (h-12); hover → fev #B5373A.
 * - secundaria: pílula areia #EADFD0 com fio de tinta; hover → #DCCDB9.
 * - segmentado: pílula areia #EADFD0 com fio de tinta (mesma tupla do botão
 *   Menu); opção de um seletor (ver components/ui/segmented.tsx).
 * Todo botão é redondo (pílula ou círculo); nunca quadrado ou retangular
 * (pedido da autora, 2026-11-03).
 * O botão flutuante (só ícone) mora em components/ui/floating-button.tsx.
 *
 * Alvo de toque ≥ 44px em todas as variantes e tamanhos (A11Y-01).
 * Carregamento (HEU-01): `carregando` ou um onClick que devolve Promise
 * deixa o botão em aria-busy na hora e ignora cliques repetidos.
 *
 * Movimento (MOV-02, 09-movimento.md §4.1): `.press` (app/globals.css)
 * encolhe para 0.97 no pointer-down em 150ms ease-out e transiciona fundo,
 * cor, borda e sombra; o primário sobe 3px no hover (só mouse). Desabilitado
 * e ocupado não sobem nem encolhem. Sob reduced-motion fica só a cor.
 * A opção marcada do segmentado não muda o peso (a largura não pode mudar,
 * IDV-07): ganha fundo mist-200 e um fio de 2px por sombra interna.
 *
 * Base do shadcn (new-york-v4) mantida: data-slot/data-variant/data-size,
 * asChild via Slot, svg sem eventos. Fora de propósito: anel de foco e
 * opacity-50 do shadcn. O foco é o contorno de 2px da camada base
 * (A11Y-03) e o desabilitado é borda tracejada, sem opacidade (IDV-03).
 * aria-invalid ganha o fio interno de 2px (shadow-marcado), como o campo.
 */
const buttonVariants = cva(
  [
    "press relative inline-flex shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap",
    "centro-otico font-sans text-ui font-medium leading-none",
    "disabled:cursor-not-allowed aria-disabled:cursor-not-allowed aria-busy:cursor-progress",
    // asChild desabilitado (link): sem `:disabled`, o estado vem de data-disabled.
    "data-disabled:pointer-events-none",
    "aria-invalid:shadow-marcado",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ].join(" "),
  {
    variants: {
      variant: {
        primaria: [
          "rounded-full border border-transparent bg-ink text-paper",
          "hover:translate-y-(--hover-lift) hover:bg-destaque",
          "disabled:border-dashed disabled:border-ink disabled:bg-mist-100 disabled:text-ink",
          "data-disabled:border-dashed data-disabled:border-ink data-disabled:bg-mist-100 data-disabled:text-ink",
          "disabled:hover:translate-y-0 aria-busy:hover:translate-y-0",
        ].join(" "),
        secundaria: [
          "rounded-full border border-ink bg-mist-100 text-ink",
          "hover:bg-mist-200 aria-expanded:bg-mist-200",
          "disabled:border-dashed disabled:hover:bg-mist-100 data-disabled:border-dashed",
        ].join(" "),
        segmentado: [
          "rounded-full border border-ink bg-mist-100 text-ink",
          "hover:bg-mist-200",
          "aria-checked:bg-mist-200 aria-checked:shadow-marcado",
          "aria-pressed:bg-mist-200 aria-pressed:shadow-marcado",
          "aria-expanded:bg-mist-200",
          "disabled:border-dashed disabled:hover:bg-mist-100 data-disabled:border-dashed",
        ].join(" "),
      },
      size: {
        padrao: "h-12 px-[19px]",
        compacto: "h-11 px-4",
        icone: "size-11 p-0",
      },
    },
    defaultVariants: {
      variant: "primaria",
      size: "padrao",
    },
  }
)

type VarianteBotao = "primaria" | "secundaria" | "segmentado"
type TamanhoBotao = "padrao" | "compacto" | "icone"

interface ButtonProps
  extends Omit<React.ComponentProps<"button">, "onClick">,
    Omit<VariantProps<typeof buttonVariants>, "variant" | "size"> {
  variant?: VarianteBotao
  size?: TamanhoBotao
  /** Renderiza o filho (ex.: <Link>) com a aparência do botão. */
  asChild?: boolean
  /** Estado de carregamento controlado por fora. */
  carregando?: boolean
  /** Se devolver uma Promise, o botão fica ocupado até ela terminar. */
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => unknown
}

/*
 * Filho vindo de um Server Component pode chegar como elemento "lazy" (o RSC
 * em dev adia o trecho). O Slot do radix 1.2.3 não reconhece lazy como
 * elemento válido e renderiza null no SSR (lista vazia + erro de hidratação
 * em /mundo). Mesmo conserto do @radix-ui/react-slot 1.2.4: desembrulhar
 * com React.use antes de entregar ao Slot.
 */
const TIPO_LAZY = Symbol.for("react.lazy")
function useFilhoResolvido(filho: React.ReactNode): React.ReactNode {
  const f = filho as { $$typeof?: symbol; _payload?: PromiseLike<React.ReactNode> } | null
  if (f && typeof f === "object" && f.$$typeof === TIPO_LAZY && f._payload && typeof f._payload.then === "function") {
    return React.use(f._payload as Promise<React.ReactNode>)
  }
  return filho
}

/*
 * Centro óptico (`centro-otico`, app/globals.css): o texto solto do rótulo
 * vai para um <span> filho direto, que apara a caixa no cap e na base
 * (text-box) e fica centrado pela flexbox. Textos e números seguidos viram
 * um span só; espaço em branco sozinho fica como está (a flexbox o ignora).
 */
function achatar(filhos: React.ReactNode): React.ReactNode[] {
  return React.Children.toArray(filhos).flatMap((f) =>
    React.isValidElement<{ children?: React.ReactNode }>(f) && f.type === React.Fragment
      ? achatar(f.props.children)
      : [f]
  )
}

function envolverRotulo(filhos: React.ReactNode): React.ReactNode {
  const lista = achatar(filhos)
  if (!lista.some((f) => typeof f === "string" || typeof f === "number")) return filhos
  const saida: React.ReactNode[] = []
  let texto: (string | number)[] = []
  const fechar = () => {
    if (texto.length === 0) return
    const junto = texto.join("")
    saida.push(
      junto.trim() ? (
        <span key={`rotulo-${saida.length}`} data-slot="button-label">
          {junto}
        </span>
      ) : (
        junto
      )
    )
    texto = []
  }
  for (const f of lista) {
    if (typeof f === "string" || typeof f === "number") texto.push(f)
    else {
      fechar()
      // Chaves de fragmentos achatados podem repetir: a posição vira a chave.
      saida.push(React.isValidElement(f) ? React.cloneElement(f, { key: `filho-${saida.length}` }) : f)
    }
  }
  fechar()
  return saida
}

function Button({
  className,
  variant,
  size,
  asChild = false,
  carregando,
  disabled,
  onClick,
  children,
  type,
  ...props
}: ButtonProps) {
  const [pendente, setPendente] = React.useState(false)
  const ocupado = Boolean(carregando || pendente)
  const varianteFinal = variant ?? "primaria"
  const tamanhoFinal = size ?? "padrao"
  const classes = cn(buttonVariants({ variant: varianteFinal, size: tamanhoFinal }), className)
  const filho = useFilhoResolvido(children)

  function handleClick(event: React.MouseEvent<HTMLButtonElement>) {
    // Ocupado, ou link (asChild) desabilitado: o clique não chega a ninguém.
    if (ocupado || (asChild && disabled)) {
      event.preventDefault()
      return
    }
    const resultado = onClick?.(event)
    if (resultado && typeof (resultado as Promise<unknown>).then === "function") {
      setPendente(true)
      ;(resultado as Promise<unknown>).finally(() => setPendente(false))
    }
  }

  if (asChild) {
    // O filho (ex.: <Link>) não tem `disabled` nem lugar para os pontos de
    // ocupado: o estado vai por aria-* e o clique é barrado em handleClick.
    const bloqueado = Boolean(disabled || ocupado)
    return (
      <Slot.Root
        data-slot="button"
        data-variant={varianteFinal}
        data-size={tamanhoFinal}
        className={classes}
        aria-busy={ocupado || undefined}
        aria-disabled={bloqueado || undefined}
        data-disabled={disabled ? "" : undefined}
        tabIndex={disabled ? -1 : undefined}
        onClick={handleClick as unknown as React.MouseEventHandler<HTMLElement>}
        {...(props as React.ComponentProps<"span">)}
      >
        {React.isValidElement<{ children?: React.ReactNode }>(filho)
          ? React.cloneElement(filho, undefined, envolverRotulo(filho.props.children))
          : filho}
      </Slot.Root>
    )
  }

  return (
    <button
      data-slot="button"
      data-variant={varianteFinal}
      data-size={tamanhoFinal}
      type={type ?? "button"}
      className={classes}
      disabled={disabled}
      aria-busy={ocupado || undefined}
      aria-disabled={ocupado || undefined}
      onClick={handleClick}
      {...props}
    >
      {ocupado && <Ocupado />}
      {/* Só ícone e ocupado: os pontos tomam o círculo de 44px; o filho
          continua no DOM (nome acessível em sr-only, se houver). */}
      {ocupado && tamanhoFinal === "icone" ? <span className="sr-only">{children}</span> : envolverRotulo(children)}
    </button>
  )
}

/** Indicador de ocupado: 3 pontos que piscam por opacidade (sem deslocamento). */
function Ocupado() {
  return (
    <span aria-hidden="true" className="inline-flex items-center gap-1">
      <span className="size-1.5 animate-pulse rounded-full bg-current" />
      <span className="size-1.5 animate-pulse rounded-full bg-current [animation-delay:150ms]" />
      <span className="size-1.5 animate-pulse rounded-full bg-current [animation-delay:300ms]" />
    </span>
  )
}

export { Button, buttonVariants }
