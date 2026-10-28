/*
 * Abertura da página de leitura (LEI-04, IDV-05, pacote A): faixa preta
 * com o grafismo Doppler da obra, sangrando a tela no mobile e contida
 * (raio 6px) no desktop, sempre limitada a 55svh. Baixa o bastante para o título e a primeira linha do
 * texto caberem na primeira tela (390×844 e 320×568). Decorativa.
 */

import { Imagem as Image } from "@/components/ui/imagem"

import type { ImagemObra, Obra } from "@/lib/contracts"
import { GrafismoDoppler } from "@/components/koru/grafismo-doppler"

/*
 * Na abertura do Livro (/livro/01) e dos Contos (/contos/amara) a faixa é o
 * espaço de imagem `slot-livro` / `slot-contos` (IDV-06): com imagem enviada
 * em Arquivo · Home do site ela ocupa a mesma caixa (sem CLS); sem imagem,
 * fica o grafismo Doppler da obra.
 */
export function CapaLeitura({
  obra,
  slot,
  imagem,
}: {
  obra: Obra
  slot?: "livro" | "contos"
  imagem?: ImagemObra | null
}) {
  return (
    <div className="lg:mx-auto lg:max-w-[1440px] lg:px-5 lg:pt-5">
      <div
        data-slot="capa-leitura"
        data-nome={slot}
        className="relative h-[28svh] max-h-[55svh] min-h-40 overflow-hidden bg-mist-100 [--grafismo-margem:var(--gutter)] lg:h-[40svh] lg:rounded-sm lg:[--grafismo-margem:1rem]"
      >
        {imagem ? (
          <Image src={imagem.url} alt={imagem.alt} fill sizes="(min-width: 1024px) 1400px, 100vw" className="object-cover" priority />
        ) : (
          <GrafismoDoppler chave={obra.slug} proporcao={{ base: 1.75, lg: 3.6 }} prioridade />
        )}
      </div>
    </div>
  )
}
