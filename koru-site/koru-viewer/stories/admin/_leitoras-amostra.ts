import type { FunilObra, ResumoLeitoras } from "@/lib/contracts"

/* Amostra das stories de Leitoras (R6, ADM-13): igual ao exemplo offline de 7 dias. */
export const OBRAS_LEITORAS: FunilObra[] = [
  { slug: "biblia/manifesto", titulo: "Manifesto", personagem: null, abriram: 38, comecaram: 30, metade: 24, terminaram: 19, ouviram: 3 },
  { slug: "biblia/parte-01", titulo: "Física · A Natureza do Akwu", personagem: null, abriram: 17, comecaram: 13, metade: 7, terminaram: 4, ouviram: 0 },
  { slug: "contos/temiku", titulo: "Temiku · Conto de Origem", personagem: "temiku", abriram: 21, comecaram: 17, metade: 13, terminaram: 12, ouviram: 5 },
  { slug: "contos/amara", titulo: "Amara · Conto de Origem", personagem: "amara", abriram: 14, comecaram: 11, metade: 7, terminaram: 6, ouviram: 2 },
  { slug: "contos/oruku", titulo: "Oruku · Conto de Origem", personagem: "oruku", abriram: 6, comecaram: 4, metade: 1, terminaram: 0, ouviram: 0 },
  { slug: "contos/beku", titulo: "Beku · Conto de Contexto", personagem: "beku", abriram: 3, comecaram: 3, metade: 3, terminaram: 3, ouviram: 1 },
  { slug: "livro/01", titulo: "O que ela é", personagem: null, abriram: 30, comecaram: 22, metade: 13, terminaram: 9, ouviram: 4 },
]

export const RESUMO_LEITORAS: ResumoLeitoras = {
  periodo: "7d",
  entraram: 126,
  leram: 54,
  terminaram: 27,
  voltaram: 9,
  obras: OBRAS_LEITORAS,
  origens: [
    { origem: "Instagram", visitas: 53 },
    { origem: "Direto", visitas: 29 },
    { origem: "Substack", visitas: 20 },
    { origem: "Google", visitas: 13 },
    { origem: "Outros", visitas: 11 },
  ],
  atualizadoEm: "2026-11-24T12:00:00.000Z",
}
