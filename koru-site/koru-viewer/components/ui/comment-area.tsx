"use client"

import * as React from "react"
import { ArrowUpIcon, PlusIcon, SmileyIcon, SparkleIcon, UploadSimpleIcon, XIcon } from "@phosphor-icons/react"

import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

/*
 * Área de comentário: texto, anexos, emoji, ajuda de IA e envio com
 * Ctrl/Cmd+Enter. Estrutura do @overlens/legacy-components/core/comment-area
 * (CommentArea controlado ou não, contador com maxLength, lista de arquivos
 * com remoção, menu "+" com upload e IA, `actions` para trocar a barra,
 * CommentAreaAction). Trocas para o Korú:
 * - campo de papel com fio de tinta e raio 12px; foco = fio interno de 1px
 *   (shadow-marcado), como os campos do Korú; erro não existe aqui;
 * - desabilitado: fio tracejado e fundo areia, sem opacity (IDV-03);
 * - botões de ação e de envio em círculo de 44px (o envio em tinta, hover
 *   fev, como o botão principal; sem texto, então leva aria-label);
 * - anexo = pílula areia com fio e botão de remover de 44px (o antigo `Tag`
 *   do legacy virou esta pílula local);
 * - o menu "+" é o DropdownMenu do Korú; contador em ink-muted com
 *   tabular-nums, sem mono;
 * - sem anel de foco do shadcn: o foco do teclado é o contorno da camada base.
 */

/** Metadados de um arquivo anexado. */
type CommentAreaFile = {
  id: string
  name: string
}

type CommentAreaProps = {
  placeholder?: string
  value?: string
  defaultValue?: string
  disabled?: boolean
  maxLength?: number
  files?: CommentAreaFile[]
  onValueChange?: (value: string) => void
  onSubmit?: (value: string) => void
  onUpload?: () => void
  onAIHelp?: () => void
  onFileRemove?: (id: string) => void
  actions?: React.ReactNode
  className?: string
}

/** Entrada de comentário com anexos, emoji, ajuda de IA e envio por Ctrl/Cmd+Enter. */
function CommentArea({
  placeholder = "Deixe seu comentário",
  value: controlledValue,
  defaultValue = "",
  disabled = false,
  maxLength,
  onValueChange,
  onSubmit,
  onUpload,
  onAIHelp,
  onFileRemove,
  files = [],
  actions,
  className,
}: CommentAreaProps) {
  const [internalValue, setInternalValue] = React.useState(defaultValue)
  const isControlled = controlledValue !== undefined
  const value = isControlled ? controlledValue : internalValue
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)

  function handleChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    const newValue = e.target.value
    if (!isControlled) {
      setInternalValue(newValue)
    }
    onValueChange?.(newValue)
  }

  function handleSubmit() {
    if (!value.trim() || disabled) return
    onSubmit?.(value)
    if (!isControlled) {
      setInternalValue("")
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      handleSubmit()
    }
  }

  const hasValue = value.length > 0

  return (
    <div
      data-slot="comment-area"
      data-disabled={disabled || undefined}
      data-filled={hasValue || undefined}
      className={cn(
        "group/comment relative flex w-full min-w-0 flex-col gap-1 overflow-hidden rounded-md border border-ink bg-paper px-3 pb-2 pt-4 font-sans text-ink sm:w-[420px]",
        "transition-[box-shadow,background-color] duration-fast ease-suave",
        "focus-within:shadow-marcado has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink",
        "data-[disabled]:cursor-not-allowed data-[disabled]:border-dashed data-[disabled]:bg-mist-100",
        className
      )}
    >
      {/* Texto */}
      <div className="pb-2 pl-1.5">
        <textarea
          ref={textareaRef}
          data-slot="comment-area-input"
          aria-label={placeholder}
          placeholder={placeholder}
          value={value}
          disabled={disabled}
          maxLength={maxLength}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          className={cn(
            "max-h-40 min-h-10 w-full resize-none overflow-y-auto bg-transparent font-sans text-ui leading-[1.6] text-ink [field-sizing:content]",
            "placeholder:text-ink-muted focus-visible:outline-none disabled:cursor-not-allowed"
          )}
        />
      </div>

      {/* Arquivos anexados */}
      {files.length > 0 && (
        <div data-slot="comment-area-files" className="flex flex-wrap gap-1.5 px-1 pb-2">
          {files.map((file) => (
            <span
              key={file.id}
              data-slot="comment-area-file"
              className="inline-flex h-11 max-w-[200px] items-center gap-1 rounded-full border border-ink bg-mist-100 pl-3 text-caption font-medium"
            >
              <span className="truncate">{file.name}</span>
              {!disabled && (
                <button
                  type="button"
                  aria-label={`Remover ${file.name}`}
                  onClick={() => onFileRemove?.(file.id)}
                  className="press -mr-px flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-mist-200"
                >
                  <XIcon aria-hidden="true" className="size-4" />
                </button>
              )}
            </span>
          ))}
        </div>
      )}

      {/* Barra de ferramentas */}
      <div data-slot="comment-area-toolbar" className="flex items-center justify-between">
        <div className="flex items-center gap-1">
          {actions ?? (
            <>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <CommentAreaAction aria-label="Mais opções" disabled={disabled}>
                    <PlusIcon aria-hidden="true" className="size-5" />
                  </CommentAreaAction>
                </DropdownMenuTrigger>
                <DropdownMenuContent side="top" align="start" alignOffset={-16} sideOffset={8}>
                  <DropdownMenuItem onSelect={onUpload}>
                    <UploadSimpleIcon aria-hidden="true" />
                    Fazer upload de arquivo
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={onAIHelp}>
                    <SparkleIcon aria-hidden="true" />
                    Pedir ajuda para IA
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <CommentAreaAction aria-label="Emoji" disabled={disabled}>
                <SmileyIcon aria-hidden="true" weight="fill" className="size-5" />
              </CommentAreaAction>
            </>
          )}
        </div>

        {/* Contador e envio */}
        <div className="flex items-center gap-2">
          {maxLength !== undefined && (
            <span className="text-caption tabular-nums text-ink-muted">
              ({value.length}/{maxLength})
            </span>
          )}
          <button
            type="button"
            data-slot="comment-area-submit"
            disabled={disabled || !hasValue}
            onClick={handleSubmit}
            aria-label="Enviar comentário"
            className={cn(
              "press flex size-11 shrink-0 items-center justify-center rounded-full border border-transparent bg-ink text-paper",
              "hover:bg-destaque",
              "disabled:cursor-not-allowed disabled:border-dashed disabled:border-ink disabled:bg-mist-100 disabled:text-ink"
            )}
          >
            <ArrowUpIcon aria-hidden="true" className="size-5" />
          </button>
        </div>
      </div>
    </div>
  )
}

/** Botão redondo de ícone da barra de ferramentas (44px). */
function CommentAreaAction({ className, children, ...props }: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      data-slot="comment-area-action"
      className={cn(
        "press flex size-11 shrink-0 items-center justify-center rounded-full border border-transparent text-ink-muted",
        "hover:bg-mist-100 hover:text-ink",
        "disabled:cursor-not-allowed disabled:border-dashed disabled:border-ink disabled:text-ink disabled:hover:bg-transparent",
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
}

export { CommentArea, CommentAreaAction, type CommentAreaFile }
