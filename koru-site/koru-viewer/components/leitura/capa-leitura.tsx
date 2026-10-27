/*
 * Capa da página de leitura (LEI-04, IDV-05): a CapaGranulada do slug,
 * sangrando a tela no mobile e contida (raio 6px) no desktop, sempre
 * limitada a 55svh. Baixa o bastante para o título e a primeira linha do
 * texto caberem na primeira tela (390×844 e 320×568). Decorativa.
 */

import type { Obra } from "@/lib/contracts"
import { coresDoPersonagem } from "@/lib/characters"
import { CapaGranulada } from "@/components/koru/capa-granulada"

export function CapaLeitura({ obra }: { obra: Obra }) {
  const dissolucao = obra.personagem ? Boolean(coresDoPersonagem(obra.personagem)?.dissolucao) : false
  return (
    <div className="lg:mx-auto lg:max-w-[1440px] lg:px-5 lg:pt-5">
      <div
        data-slot="capa-leitura"
        className="relative h-[28svh] max-h-[55svh] min-h-40 overflow-hidden lg:h-[40svh] lg:rounded-sm"
      >
        <CapaGranulada
          slug={obra.slug}
          a={obra.cores[0]}
          b={obra.cores[1]}
          variante={dissolucao ? "dissolucao" : "padrao"}
        />
      </div>
    </div>
  )
}
