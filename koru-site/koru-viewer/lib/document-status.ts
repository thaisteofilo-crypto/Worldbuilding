export type DocumentStatus = "rascunho" | "aprimorar" | "revisar" | "completo" | "arquivar"

export interface StatusDef {
  id: DocumentStatus
  label: string
  short: string
  description: string
  color: string
  dotColor: string
}

// Cores: tokens switch-lit de app/globals.css. Texto sempre em tinta (IDV-03);
// a cor fica só na bolinha, sempre acompanhada do rótulo (A11Y-07).
export const DOCUMENT_STATUSES: StatusDef[] = [
  {
    id: "rascunho",
    label: "Rascunho",
    short: "Rasc",
    description: "Primeira forma, ainda procurando estrutura.",
    color: "var(--color-ink)",
    dotColor: "var(--color-paper)",
  },
  {
    id: "aprimorar",
    label: "Aprimorar",
    short: "Aprim",
    description: "Tem forma, mas precisa de camada ou polimento.",
    color: "var(--color-ink)",
    dotColor: "var(--color-oru)",
  },
  {
    id: "revisar",
    label: "Revisar",
    short: "Rev",
    description: "Precisa de leitura crítica ou correção pontual.",
    color: "var(--color-ink)",
    dotColor: "var(--color-coral)",
  },
  {
    id: "completo",
    label: "Completo",
    short: "OK",
    description: "Fechado, consistente, pode publicar.",
    color: "var(--color-ink)",
    dotColor: "var(--color-pinho)",
  },
  {
    id: "arquivar",
    label: "Arquivar",
    short: "Arq",
    description: "Fora do fluxo ativo, guardado por referência.",
    color: "var(--color-ink)",
    dotColor: "var(--color-cinza)",
  },
]

const STATUS_BY_ID: Record<DocumentStatus, StatusDef> = Object.fromEntries(
  DOCUMENT_STATUSES.map((s) => [s.id, s])
) as Record<DocumentStatus, StatusDef>

export function getStatusDef(id: DocumentStatus | string | null | undefined): StatusDef | null {
  if (!id) return null
  return STATUS_BY_ID[id as DocumentStatus] ?? null
}

export function isValidStatus(value: unknown): value is DocumentStatus {
  return typeof value === "string" && value in STATUS_BY_ID
}

export const STATUS_KEY_PREFIX = "status."

export function statusKey(docPath: string): string {
  return STATUS_KEY_PREFIX + docPath
}

export function parseStatusKey(key: string): string | null {
  if (!key.startsWith(STATUS_KEY_PREFIX)) return null
  return key.slice(STATUS_KEY_PREFIX.length)
}
