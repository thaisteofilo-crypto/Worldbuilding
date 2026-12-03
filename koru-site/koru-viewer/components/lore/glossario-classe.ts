/**
 * Classe do termo marcado: só o sublinhado tracejado preto, sem mudar a cor.
 * Alvo de toque ≥ 44px (IDV-04, A11Y-01): o próprio botão ganha 9px de padding
 * vertical compensado por -9px de margem (inline-block), então a caixa medida
 * tem ≥ 44px e a altura da linha não muda. O fundo de hover fica só no
 * conteúdo (bg-clip-content) para não invadir as linhas vizinhas.
 * Módulo leve à parte (PERF-03): o termo usa a classe sem puxar o painel.
 */
export const CLASSE_TERMO = [
  "relative inline-block min-h-11 cursor-help appearance-none border-0 bg-transparent bg-clip-content px-2 -mx-2 py-[9px] -my-[9px] text-left align-baseline",
  "font-[inherit] text-[length:inherit] leading-[inherit] tracking-[inherit] text-ink",
  "underline decoration-ink decoration-dashed decoration-1 underline-offset-[5px]",
  "rounded-full transition-colors duration-150 ease-suave hover:bg-mist-50 aria-expanded:bg-mist-100",
].join(" ")
