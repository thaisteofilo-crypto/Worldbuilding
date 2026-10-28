import { Imagem as Image } from "@/components/ui/imagem"
import { ImageSquareIcon } from "@phosphor-icons/react/dist/ssr/ImageSquare"

import type { ImagemObra } from "@/lib/contracts"
import { cn } from "@/lib/utils"
import { GrafismoDoppler } from "@/components/koru/grafismo-doppler"

/*
 * Espaço de imagem (IDV-06, emenda da autora de 2026-10-27): nada de
 * ilustração vetorial desenhada no código. Cada lugar que antes tinha uma
 * ilustração (hero da home, Mundo, estados vazios, 404, manutenção, entrar)
 * tem um slot com proporção fixa (sem CLS):
 * - com imagem enviada pela autora (Arquivo · Home do site, chave
 *   `slot-<nome>`): next/image com `sizes` e o `alt` do slot;
 * - sem imagem, na interface pública: o grafismo Doppler do slot
 *   (07-identidade-doppler, chave `slot-<nome>`), decorativo, sem texto
 *   (HEU-05: 0 placeholders visíveis; MUN-03);
 * - sem imagem, no admin (`admin`): placeholder neutro mist-100 com o
 *   marcador de slot (só o ícone Phosphor, sem texto), para a autora saber
 *   qual espaço falta preencher.
 * - sem imagem, com `espaco` (hero da home, Figma 21:153 / componente
 *   "Espaço para imagem" 33:1390): fio tracejado ink sobre mist-100, ícone
 *   e rótulo do slot, como no frame aprovado.
 * Sem hooks: funciona em Server e Client Components. No servidor, use
 * <IlustracaoSlot/> (ilustracao-slot.tsx), que busca a imagem do slot.
 * No máximo um slot de destaque por tela.
 */

export type NomeIlustracao =
  | "inicio"
  | "livro"
  | "contos"
  | "mundo"
  | "vazio"
  | "nao-encontrado"
  | "manutencao"
  | "entrar"

interface IlustracaoProps {
  nome: NomeIlustracao
  /** Texto alternativo da imagem enviada; vazio ("") quando ela é decorativa. */
  alt: string
  /** Proporção largura/altura (padrão 2.66). */
  proporcao?: number
  /** Carregar com prioridade (slot acima da dobra). */
  prioridade?: boolean
  /** Imagem enviada pela autora; null/ausente mostra o placeholder. */
  imagem?: ImagemObra | null
  /** Só no admin: sem imagem, mostra o marcador de slot (ícone). */
  admin?: boolean
  /** Sem imagem: mostra o "Espaço para imagem" do Figma (tracejado + rótulo) no lugar do grafismo. */
  espaco?: string
  className?: string
}

export function Ilustracao({
  nome,
  alt,
  proporcao = 2.66,
  prioridade = false,
  imagem,
  admin = false,
  espaco,
  className,
}: IlustracaoProps) {
  return (
    <div
      data-slot="ilustracao"
      data-nome={nome}
      data-vazio={imagem ? undefined : "true"}
      className={cn(
        "relative w-full max-w-[868px] overflow-hidden rounded-md bg-mist-100",
        // Grafismo e imagem ocupam a área inteira, sem moldura (emenda 2026-10-28);
        // o fio só marca o slot vazio no admin.
        !imagem && admin && "border border-ink",
        !imagem && espaco && "border border-dashed border-ink",
        className
      )}
      style={{ aspectRatio: String(proporcao) }}
      aria-hidden={imagem && (imagem.alt || alt) ? undefined : true}
    >
      {!imagem && !admin && espaco && (
        <span
          data-slot-espaco
          className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 px-4 text-center text-ink"
        >
          <ImageSquareIcon size={32} aria-hidden />
          <span className="text-[0.875rem] font-medium leading-tight">{espaco}</span>
          <span className="text-caption tracking-normal">troca pelo admin · alt obrigatório</span>
        </span>
      )}
      {!imagem && !admin && !espaco && <GrafismoDoppler chave={`slot-${nome}`} proporcao={proporcao} prioridade={prioridade} />}
      {!imagem && admin && (
        <span
          data-slot-marcador
          className="absolute inset-0 flex items-center justify-center text-ink"
        >
          <ImageSquareIcon size={24} aria-hidden />
        </span>
      )}
      {imagem && (
        <Image
          src={imagem.url}
          alt={imagem.alt || alt}
          fill
          sizes="(min-width: 900px) 868px, calc(100vw - 36px)"
          className="object-cover"
          priority={prioridade}
        />
      )}
    </div>
  )
}
