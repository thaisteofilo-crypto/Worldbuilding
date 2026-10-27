/*
 * Formas da busca (P4), compartilhadas entre app/api/search e o cliente.
 * Só tipos: nada de runtime aqui.
 */

/** Grupos fixos de resultado (MUN-06): Livro, Contos e Mundo. */
export type IdGrupoBusca = "livro" | "contos" | "mundo"

/** Pedaço do trecho; `marcado` = coincide com a busca. */
export interface SegmentoBusca {
  texto: string
  marcado: boolean
}

export interface ItemBusca {
  href: string
  titulo: string
  /** Rótulo curto do tipo dentro de Mundo ("Personagem", "Bíblia", "Termo"). */
  tipo: string | null
  /** Cor da bolinha (token `var(--color-*)`). */
  cor: string
  /** Trecho de ~1 linha com as ocorrências marcadas. */
  trecho: SegmentoBusca[]
}

export interface GrupoBusca {
  id: IdGrupoBusca
  rotulo: string
  itens: ItemBusca[]
}

export interface RespostaBusca {
  consulta: string
  grupos: GrupoBusca[]
}
