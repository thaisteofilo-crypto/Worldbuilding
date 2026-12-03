import { cn } from "@/lib/utils"

import styles from "./reticencias.module.css"

/*
 * Reticências de espera (IDV-03): três pontos em onda por transform. Ficam
 * no lugar do "…" de uma frase de estado ("Procurando a resposta") ou
 * sozinhas num botão redondo. Decorativas: quem anuncia é o texto ou o
 * aria-busy/aria-label de quem as contém.
 */
export function Reticencias({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" data-slot="reticencias" className={cn(styles.reticencias, className)}>
      <span className={styles.ponto} />
      <span className={styles.ponto} />
      <span className={styles.ponto} />
    </span>
  )
}
