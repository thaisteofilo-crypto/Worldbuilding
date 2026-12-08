/*
 * Vocabulário visual comum ao campo de conversa da hero (components/home/
 * campo-conversa-hero.tsx) e ao painel do chat (chat-leitura.tsx), para as
 * duas peças serem da mesma família: cartão claro e elevado, fio fino entre
 * a área de digitar e a linha de baixo, pílulas claras e o enviar em pílula
 * de tinta com brilho lilás/azul-frio. Só strings de classe (sem "use client"),
 * seguro em qualquer lado.
 */

/** Cartão do campo: claro, cantos bem arredondados, sombra suave; o foco no campo acende um fio de tinta por dentro. */
export const CARTAO_CAMPO =
  "flex flex-col rounded-[24px] bg-cartao text-ink has-[input:focus-visible]:outline-2 has-[input:focus-visible]:-outline-offset-2 has-[input:focus-visible]:outline-ink"

/** Área de digitar. */
export const ENTRADA =
  "min-w-0 w-full bg-transparent font-sans text-ui text-ink placeholder:text-ink-muted focus-visible:outline-none disabled:cursor-default"

/** Linha de baixo do cartão, separada da área de digitar por um fio fino. */
export const LINHA_DE_BAIXO = "flex items-center gap-2 border-t border-mist-200/70"

/** Pílula de sugestão: alvo de 44px, clara, com fio suave. */
export const PILULA =
  "press inline-flex min-h-11 cursor-pointer items-center rounded-full border border-mist-200 bg-cartao px-4 py-2 text-left font-sans text-ui leading-snug text-ink transition-colors hover:border-ink/40 hover:bg-mist-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-default disabled:opacity-60"

/** Enviar: pílula de tinta, 44px de alto, com brilho lilás/azul-frio. */
export const ENVIAR =
  "press inline-flex h-11 w-14 shrink-0 cursor-pointer items-center justify-center rounded-full bg-ink text-paper shadow-enviar transition-[background-color,box-shadow,color] hover:bg-destaque focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-default disabled:bg-ink/25 disabled:shadow-none disabled:hover:bg-ink/25"
