/*
 * Abertura da página de leitura (LEI-04, IDV-05, pacote A): faixa preta
 * com o grafismo Doppler da obra, sangrando a tela no mobile e contida
 * (raio 6px) no desktop, sempre limitada a 55svh. Baixa o bastante para o título e a primeira linha do
 * texto caberem na primeira tela (390×844 e 320×568). Decorativa.
 */

import type { Obra } from "@/lib/contracts"
import { GrafismoDoppler } from "@/components/koru/grafismo-doppler"

export function CapaLeitura({ obra }: { obra: Obra }) {
  return (
    <div className="lg:mx-auto lg:max-w-[1440px] lg:px-5 lg:pt-5">
      <div
        data-slot="capa-leitura"
        className="relative h-[28svh] max-h-[55svh] min-h-40 overflow-hidden bg-dp-fundo lg:h-[40svh] lg:rounded-sm"
      >
        <GrafismoDoppler chave={obra.slug} prioridade />
      </div>
    </div>
  )
}
