/*
 * Cabeçalho da leitura (R6, TIP-05, HIE-01): rótulo → h1 → no máximo 1
 * lede, na MESMA coluna do texto (`.coluna`) e dentro da mesma grade do
 * painel lateral (`GRADE_LEITURA`). Nada acima do rótulo: nem imagem, nem
 * dica. O h1 é o ponto focal; o rótulo diz onde a leitora está; o lede é
 * o único texto de apoio.
 * Server Component puro: usado pela LeituraShell e pela story de Diagramação.
 */

import type { Obra } from "@/lib/contracts"
import { RotuloObra } from "@/components/leitura/rotulo-capitulo"
import styles from "@/components/leitura/leitura.module.css"

/**
 * Grade da leitura: uma coluna só, centrada (R6: o painel lateral saiu; os
 * controles são a caixa flutuante da CromoLeitura). O cabeçalho, o corpo e
 * o fim usam a MESMA grade, então a coluna de texto começa no mesmo x nos
 * três blocos.
 */
export const GRADE_LEITURA = `site-container ${styles.grade}`

/**
 * `aEsquerda` (/mundo): o cabeçalho sai da coluna centrada e fica na margem
 * esquerda do site, no mesmo eixo dos carrosséis largos.
 */
export function CabecalhoLeitura({
  obra,
  titulo,
  lede,
  aEsquerda = false,
}: {
  obra: Obra
  titulo: string
  lede?: string | null
  aEsquerda?: boolean
}) {
  return (
    <div className={aEsquerda ? "site-container" : GRADE_LEITURA}>
      <header
        data-slot="leitura-cabecalho"
        className={`${styles.coluna} ${styles.cabecalho}${aEsquerda ? " ms-0!" : ""}`}
      >
        <RotuloObra obra={obra} />
        <h1 className={styles.titulo}>{titulo}</h1>
        {lede && (
          <p data-slot="lede" className={styles.lede}>
            {lede}
          </p>
        )}
      </header>
    </div>
  )
}
