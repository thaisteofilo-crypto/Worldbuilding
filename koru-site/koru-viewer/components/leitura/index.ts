/*
 * Contrato da leitura (P0 → dono P2). Importe daqui, não dos arquivos:
 * a P2 pode reorganizar o interior da pasta sem quebrar a P3.
 * Só para Server Components (a LeituraShell busca a faixa no servidor).
 */
export { LeituraShell } from "./leitura-shell"
export type { LeituraShellProps, ItemSumario } from "./leitura-shell"
export { Sumario } from "./sumario"
export type { SumarioProps } from "./sumario"
export { FimDeTexto } from "./fim-de-texto"
export type { FimDeTextoProps } from "./fim-de-texto"
export { mdxComponents } from "@/components/koru/mdx-components"
