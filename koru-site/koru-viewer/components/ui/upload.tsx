"use client"

import * as React from "react"
import { Collapsible as CollapsiblePrimitive } from "radix-ui"
import { cva, type VariantProps } from "class-variance-authority"
import { FileTextIcon, FolderOpenIcon, UploadSimpleIcon, WarningIcon, XIcon } from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/*
 * Envio de arquivos. Estrutura do legacy (base/upload.tsx): Upload,
 * UploadTrigger, UploadMessage (error|warning), UploadFile, UploadSummary,
 * UploadFileList. O legacy usa InputGroup e Collapsible próprios (não
 * existem aqui): o gatilho agora é o Button secundário do Korú (pílula, 48px,
 * ícone + texto) que abre o seletor do sistema; o <input type="file"> fica
 * fora da tela e do Tab, o Button é o controle. O resumo usa o Collapsible
 * do radix-ui. Lista em painel areia (mist-100) com fio suave; o botão de
 * remover é círculo de 44px de alvo. Mensagem de erro em text-destaque com
 * role="alert" (como FieldErrorMessage); aviso em text-ink. Sem opacidade.
 */
function Upload({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="upload" className={cn("flex flex-col gap-2", className)} {...props} />
}

function UploadTrigger({
  className,
  accept,
  multiple,
  disabled,
  onChange,
  children,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "onChange" | "children" | "variant" | "size" | "asChild"> & {
  accept?: string
  multiple?: boolean
  onChange?: (files: FileList | null) => void
  children?: React.ReactNode
}) {
  const inputRef = React.useRef<HTMLInputElement>(null)

  return (
    <>
      <Button
        data-slot="upload-trigger"
        variant="secundaria"
        disabled={disabled}
        className={cn("w-full", className)}
        onClick={() => inputRef.current?.click()}
        {...props}
      >
        <UploadSimpleIcon aria-hidden="true" />
        <span>{children ?? "Carregar arquivos"}</span>
      </Button>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        aria-hidden="true"
        tabIndex={-1}
        className="sr-only"
        onChange={(e) => {
          onChange?.(e.target.files)
          // Permite escolher o mesmo arquivo de novo depois de removê-lo.
          e.target.value = ""
        }}
      />
    </>
  )
}

const uploadMessageVariants = cva("flex items-center gap-2 pl-2 text-ui font-medium", {
  variants: {
    variant: {
      error: "text-destaque",
      warning: "text-ink",
    },
  },
  defaultVariants: { variant: "error" },
})

function UploadMessage({
  className,
  variant,
  children,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof uploadMessageVariants>) {
  return (
    <div
      data-slot="upload-message"
      role={variant === "warning" ? "status" : "alert"}
      className={cn(uploadMessageVariants({ variant }), className)}
      {...props}
    >
      <span data-slot="upload-message-icon" className="shrink-0">
        {variant === "warning" ? (
          <WarningIcon aria-hidden="true" weight="fill" className="size-5" />
        ) : (
          <XIcon aria-hidden="true" weight="fill" className="size-5" />
        )}
      </span>
      <span>{children}</span>
    </div>
  )
}

function UploadFile({
  className,
  name,
  onRemove,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  name: string
  onRemove?: () => void
}) {
  return (
    <div
      data-slot="upload-file"
      className={cn("flex min-h-11 items-center gap-2 py-1 font-sans text-ui text-ink", className)}
      {...props}
    >
      <FileTextIcon aria-hidden="true" weight="fill" className="size-6 shrink-0 text-ink-muted" />
      <span className="min-w-0 flex-1 truncate">{name}</span>
      {onRemove && (
        <button
          type="button"
          aria-label={`Remover ${name}`}
          onClick={onRemove}
          className="press inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-ink-muted hover:bg-mist-200 hover:text-ink"
        >
          <XIcon aria-hidden="true" weight="bold" className="size-5" />
        </button>
      )}
    </div>
  )
}

function UploadSummary({
  className,
  count,
  defaultOpen = false,
  children,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  count: number
  defaultOpen?: boolean
  children?: React.ReactNode
}) {
  return (
    <CollapsiblePrimitive.Root
      data-slot="upload-summary"
      defaultOpen={defaultOpen}
      className={cn("flex flex-col gap-2", className)}
      {...props}
    >
      <CollapsiblePrimitive.Trigger className="press centro-otico inline-flex min-h-11 w-fit cursor-pointer items-center gap-2 rounded-full px-3 font-sans text-ui font-medium text-ink-muted transition-colors duration-fast ease-suave hover:bg-mist-50 hover:text-ink">
        <FolderOpenIcon aria-hidden="true" className="size-5 shrink-0" />
        <span>Ver todos (+{count})</span>
      </CollapsiblePrimitive.Trigger>
      <CollapsiblePrimitive.Content>
        <UploadFileList>{children}</UploadFileList>
      </CollapsiblePrimitive.Content>
    </CollapsiblePrimitive.Root>
  )
}

function UploadFileList({ className, children, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="upload-file-list"
      className={cn("flex flex-col rounded-md border border-mist-200 bg-mist-100 px-4 py-3", className)}
      {...props}
    >
      <span className="pb-1 font-sans text-caption font-medium uppercase tracking-wide text-ink-muted">
        Arquivos carregados
      </span>
      <div className="flex max-h-48 flex-col divide-y divide-mist-200 overflow-y-auto">{children}</div>
    </div>
  )
}

export { Upload, UploadFile, UploadFileList, UploadMessage, uploadMessageVariants, UploadSummary, UploadTrigger }
