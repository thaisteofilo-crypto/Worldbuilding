"use client"

/*
 * Campo de conversa com Korú (dez/26, ref. da autora): um cartão claro só,
 * sem fio divisório. A área de digitar em cima e, embaixo, as sugestões
 * discretas (texto pequeno, sem caixa) à esquerda e o enviar redondo e
 * pequeno à direita. Enter envia; Shift+Enter quebra a linha.
 *
 * `destaque` (hero da home, dez/26): a mesma peça mais presente.
 *
 * Usado na hero da home (components/home/campo-conversa-hero.tsx) e na
 * página /conversar (pagina-conversa.tsx). Controlado: quem monta guarda o
 * texto (a página devolve a pergunta ao campo quando a resposta falha).
 *
 * Ditado (dez/26): o microfone ao lado do enviar (botao-ditado.tsx, lógica
 * em use-ditado.ts) transcreve a fala no campo. Enviar ou digitar para de
 * ouvir. Sem suporte no navegador, o botão não aparece.
 */

import * as React from "react"
import { ArrowUpIcon } from "@phosphor-icons/react"

import { BotaoDitado } from "@/components/conversa/botao-ditado"
import { useDitado } from "@/components/conversa/use-ditado"
import { semViuva } from "@/lib/sem-viuva"
import { cn } from "@/lib/utils"

export interface CampoConversaProps extends Omit<React.ComponentProps<"form">, "onSubmit" | "children"> {
  texto: string
  aoMudarTexto: (texto: string) => void
  /** Enviar (botão, Enter ou sugestão). O texto chega sem aparar. */
  aoEnviar: (texto: string) => void
  /** Perguntas prontas na linha de baixo; tocar envia. */
  sugestoes?: readonly string[]
  /** Enquanto a resposta chega: o enviar fica inativo (o campo continua editável). */
  ocupado?: boolean
  campoRef?: React.Ref<HTMLTextAreaElement>
  placeholder?: string
  /** Altura mínima da área de digitar (classe). */
  alturaCampo?: string
  /** id da mensagem de erro ligada ao campo. */
  erroId?: string
  /**
   * Versão de destaque (hero da home): letra maior, contorno em degradê
   * girando (.contorno-vivo, globals.css),
   * sugestões em pílulas com contorno e enviar cheio, em tinta.
   */
  destaque?: boolean
}

export function CampoConversa({
  texto,
  aoMudarTexto,
  aoEnviar,
  sugestoes = [],
  ocupado = false,
  campoRef,
  placeholder = "Pergunte sobre Korú…",
  alturaCampo = "min-h-20",
  erroId,
  destaque = false,
  className,
  ...props
}: CampoConversaProps) {
  const id = React.useId()
  const idAvisoDitado = React.useId()
  const ditado = useDitado({ texto, aoMudarTexto })

  function enviarAgora(t: string) {
    if (ocupado) return
    ditado.cancelar()
    aoEnviar(t)
  }

  return (
    <form
      data-slot="campo-conversa"
      aria-label="Conversar com Korú"
      {...props}
      onSubmit={(e) => {
        e.preventDefault()
        enviarAgora(texto)
      }}
      className={cn(
        "flex flex-col rounded-[20px] text-ink",
        destaque
          ? "contorno-vivo rounded-[24px]"
          : "border border-mist-200 bg-cartao has-[textarea:focus-visible]:border-ink",
        className,
      )}
    >
      <label htmlFor={id} className="sr-only">
        Sua pergunta sobre Korú
      </label>
      {ditado.erro && (
        <p
          role="alert"
          id={idAvisoDitado}
          className={cn(
            "mx-2 mt-2 rounded-[14px] bg-mist-50 px-3 py-2 font-sans text-sm text-ink text-pretty",
            destaque && "mx-3 mt-3"
          )}
        >
          {semViuva(ditado.erro)}
        </p>
      )}
      <textarea
        ref={campoRef}
        id={id}
        rows={2}
        value={texto}
        onChange={(e) => {
          // Digitar por cima para o ditado (o que foi ouvido fica).
          if (ditado.ouvindo) ditado.cancelar()
          if (ditado.erro) ditado.limparErro()
          aoMudarTexto(e.target.value)
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault()
            enviarAgora(texto)
          }
        }}
        placeholder={placeholder}
        autoComplete="off"
        enterKeyHint="send"
        maxLength={500}
        aria-describedby={[erroId, ditado.erro ? idAvisoDitado : undefined].filter(Boolean).join(" ") || undefined}
        className={cn(
          "w-full resize-none bg-transparent px-4 pt-4 font-sans text-ui text-ink placeholder:text-ink-muted focus-visible:outline-none md:px-5",
          destaque && "pt-5 text-read md:px-6 md:pt-6",
          alturaCampo,
        )}
      />
      <div className={cn("flex items-center gap-1 px-2 pb-2", destaque && "gap-2 px-3 pb-3 md:px-4 md:pb-4")}>
        {/* Rola na horizontal quando não cabe (celular); o fade avisa que há mais. */}
        <ul
          aria-label="Sugestões de pergunta"
          className={cn(
            "flex min-w-0 flex-1 gap-1 overflow-x-auto [mask-image:linear-gradient(to_right,#000_calc(100%-24px),transparent)]",
            destaque && "gap-2",
          )}
        >
          {sugestoes.map((s) => (
            <li key={s} className="shrink-0">
              <button
                type="button"
                disabled={ocupado}
                onClick={() => enviarAgora(s)}
                className={cn(
                  "inline-flex min-h-11 cursor-pointer items-center whitespace-nowrap rounded-full px-3 font-sans text-sm text-ink-muted transition-colors hover:bg-mist-100 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ink disabled:cursor-default disabled:opacity-60",
                  destaque && "border border-mist-200 px-4 text-ui text-ink hover:border-ink/40",
                )}
              >
                {s}
              </button>
            </li>
          ))}
        </ul>
        <BotaoDitado ditado={ditado} destaque={destaque} />
        <button
          type="submit"
          aria-label="Enviar pergunta"
          aria-disabled={ocupado || undefined}
          className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ink aria-disabled:cursor-default [&:not([aria-disabled])>span]:hover:bg-ink"
        >
          <span
            className={cn(
              "inline-flex size-8 items-center justify-center rounded-full text-paper transition-colors",
              destaque && "size-10",
              ocupado ? "bg-ink/25" : destaque ? "bg-ink" : "bg-ink/60",
            )}
          >
            <ArrowUpIcon aria-hidden="true" weight="bold" className="size-4" />
          </span>
        </button>
      </div>
    </form>
  )
}
