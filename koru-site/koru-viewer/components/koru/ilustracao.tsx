import Image from "next/image"

import type { ImagemObra } from "@/lib/contracts"
import { cn } from "@/lib/utils"

/*
 * Espaço de imagem (IDV-06, emenda da autora de 2026-10-27): nada de
 * ilustração vetorial desenhada no código. Cada lugar que antes tinha uma
 * ilustração (hero da home, Mundo, estados vazios, 404, manutenção, entrar)
 * tem um slot com proporção fixa (sem CLS):
 * - com imagem enviada pela autora (Arquivo · Home do site, chave
 *   `slot-<nome>`): next/image com `sizes` e o `alt` do slot;
 * - sem imagem: placeholder neutro #EDF0E9 com fio preto, decorativo.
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
  className?: string
}

export function Ilustracao({ nome, alt, proporcao = 2.66, prioridade = false, imagem, className }: IlustracaoProps) {
  return (
    <div
      data-slot="ilustracao"
      data-nome={nome}
      data-vazio={imagem ? undefined : "true"}
      className={cn(
        "relative mx-auto w-full max-w-[868px] overflow-hidden rounded-md border border-ink bg-mist-100",
        className
      )}
      style={{ aspectRatio: String(proporcao) }}
      aria-hidden={imagem && alt ? undefined : true}
    >
      {imagem && (
        <Image
          src={imagem.url}
          alt={alt}
          fill
          sizes="(min-width: 900px) 868px, calc(100vw - 36px)"
          className="object-cover"
          priority={prioridade}
        />
      )}
    </div>
  )
}
