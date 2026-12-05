export const STATES = ["neutral", "info", "success", "warning", "danger"] as const
export type PillState = (typeof STATES)[number]

/** Estados com fundo suave. `neutral` é definido por cada componente. */
export const SOFT_STATE_CLASSES = {
  info: "border-transparent bg-info-subtle text-info",
  success: "border-transparent bg-success-subtle text-success",
  warning: "border-transparent bg-warning-subtle text-warning",
  danger: "border-transparent bg-danger-subtle text-danger",
} as const

export const TONES = [
  "neutral",
  "red",
  "orange",
  "yellow",
  "green",
  "teal",
  "blue",
  "purple",
  "pink",
  "brown",
  "gold",
  "sky",
  "lime",
] as const
export type PillTone = (typeof TONES)[number]

/** Classes literais (o Tailwind só gera o que encontra escrito por inteiro). */
export const TONE_CLASSES: Record<PillTone, string> = {
  neutral: "border-transparent bg-tone-neutral-subtle text-tone-neutral",
  red: "border-transparent bg-tone-red-subtle text-tone-red",
  orange: "border-transparent bg-tone-orange-subtle text-tone-orange",
  yellow: "border-transparent bg-tone-yellow-subtle text-tone-yellow",
  green: "border-transparent bg-tone-green-subtle text-tone-green",
  teal: "border-transparent bg-tone-teal-subtle text-tone-teal",
  blue: "border-transparent bg-tone-blue-subtle text-tone-blue",
  purple: "border-transparent bg-tone-purple-subtle text-tone-purple",
  pink: "border-transparent bg-tone-pink-subtle text-tone-pink",
  brown: "border-transparent bg-tone-brown-subtle text-tone-brown",
  gold: "border-transparent bg-tone-gold-subtle text-tone-gold",
  sky: "border-transparent bg-tone-sky-subtle text-tone-sky",
  lime: "border-transparent bg-tone-lime-subtle text-tone-lime",
}
