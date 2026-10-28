/*
 * Fichas dos personagens (P3, MUN-02), conferidas com
 * content/biblia/parte-05-personagens.md.
 *
 * Vocabulário do corpo: Azuri, Onkweri e Temiku são quadrúpedes com chifres
 * (patas, cascos, flancos, pescoço, testa, focinho). Isilo-Ori só na testa e
 * nas bordas dos olhos. Oruku nunca aparece: a ficha dele não tem imagem.
 * A cor de cada personagem continua vindo de lib/characters.ts.
 *
 * Fonte única do texto dos personagens (P8): a ficha pública, a busca, o
 * admin e os templates sociais leem daqui. lib/characters.ts guarda só
 * slugs, ordem e cores.
 */

import type { CharacterSlug } from "@/lib/characters"

export interface Conexao {
  slug: CharacterSlug
  /** Uma linha: a natureza do vínculo. */
  tipo: string
}

export interface Ficha {
  slug: CharacterSlug
  nome: string
  /** Uma frase para a primeira dobra. */
  frase: string
  especie: string
  /** Corpo e postura. */
  corpo: string
  /** Marcas (Isilo-Ori) e luz própria; null quando não se aplica. */
  marcas: string | null
  /** Estado atual no mundo. */
  estado: string
  conexoes: Conexao[]
  /** Ficha sem imagem: só a cor e o rastro (Oruku). */
  semImagem?: boolean
}

export const FICHAS: Record<CharacterSlug, Ficha> = {
  temiku: {
    slug: "temiku",
    nome: "Temiku",
    frase: "Não nasceu: emergiu do Bomi Veh saturado ao mesmo tempo pela dissolução de Amara e pela Luz Limiar de Oruku.",
    especie: "Híbrida, Azuri e Onkweri. Única de seu tipo, com origem de evento, não de lugar.",
    corpo:
      "Quadrúpede de estrutura Onkweri: compacta, densa, perto do chão, alta para um Onkweri e menor que um Azuri adulto. Flancos marrom-carvão de terra estratificada. Veias azul-gelo correm sob a pele do pescoço e dos flancos e acendem com a emoção. Chifres pequenos, ainda crescendo.",
    marcas:
      "Sem Isilo-Ori: não foi eleita. A luz azul-fria das veias é a frequência de Oruku, herança física, não sentimental.",
    estado:
      "Equilíbrio instável. Com luz baixa, a parte Onkweri endurece; com luz alta, a dissolução acelera e leva memórias, as mais recentes primeiro. A contenção dela é sobrevivência.",
    conexoes: [
      { slug: "amara", tipo: "Origem: a dissolução que a formou" },
      { slug: "oruku", tipo: "Frequência: a Luz Limiar nas veias" },
      { slug: "temi", tipo: "Cuidado sem exigência" },
      { slug: "kairo", tipo: "Contraponto: excesso e ausência de memória" },
    ],
  },
  amara: {
    slug: "amara",
    nome: "Amara",
    frase: "Onkweri que se dissolveu no Rimba Ngozi; o círculo azul-frio do Bomi Veh guarda onde ela esteve.",
    especie: "Onkweri. Dissolvida.",
    corpo:
      "Quadrúpede de chifres médios e densos, sem curvatura extrema. Corpo marrom-terra de textura densa, com verde-musgo nas bordas dos flancos, de tanto tempo junto às Ariku. Sempre levemente inclinada para a frente, o focinho baixo, como quem escuta.",
    marcas: "Sem luz própria: uma superfície que absorve.",
    estado: "Dissolvida. Aparece só em lembranças, nunca no tempo da narrativa.",
    conexoes: [
      { slug: "temiku", tipo: "Origem: a dissolução dela formou Temiku" },
      { slug: "oruku", tipo: "Presença que permaneceu durante a dissolução" },
    ],
  },
  oruku: {
    slug: "oruku",
    nome: "Oruku",
    frase: "Azuri em passagem presa. Não aparece: o que fica é o rastro azul-frio onde ele esteve.",
    especie: "Azuri, fora do ciclo.",
    corpo:
      "Nunca aparece. O rastro dele é o azul-frio do círculo no Bomi Veh, onde Amara se dissolveu, e a frequência nas veias de Temiku.",
    marcas: null,
    estado:
      "Frequência sem receptor, expulso do limiar por ter escolhido um lado. As Ariku mais velhas sentem a frequência dele, mas não conseguem localizá-la.",
    conexoes: [
      { slug: "amara", tipo: "Permaneceu durante a dissolução dela" },
      { slug: "temiku", tipo: "A frequência dele corre nas veias dela" },
      { slug: "orike", tipo: "Ela o sente sem localizá-lo" },
    ],
    semImagem: true,
  },
  beku: {
    slug: "beku",
    nome: "Beku",
    frase: "Onkweri mais velho do elenco, Orime de Orunjó. Quer forçar o teto do Akwu ao Oru permanente.",
    especie: "Onkweri. Orime de Orunjó.",
    corpo:
      "Quadrúpede de densidade máxima, o maior do elenco. Chifres monumentais, largos, com peso visível. Postura fechada e arquitetônica, como estrutura feita para não ceder. Flancos carvão-denso, sem variação de cor.",
    marcas: "Sem luz própria.",
    estado:
      "Antagonista político: lidera o Mwanga-ji. Não é vilão por natureza; é a forma política de querer conter o custo do ciclo.",
    conexoes: [{ slug: "obaru", tipo: "História entrelaçada" }],
  },
  obaru: {
    slug: "obaru",
    nome: "Obaru",
    frase: "Onkweri Ima-Kwe, guardião do conhecimento. Aliado relutante, que analisa antes de se abrir.",
    especie: "Onkweri. Ima-Kwe.",
    corpo:
      "Quadrúpede grande, denso e pesado; a memória se acumula em camadas visíveis, como geologia. Chifres largos e pesados, curvados pelo peso, que já não crescem. Cabeça baixa, sem submissão. Carvão-escuro, sem variação.",
    marcas: "Sem luz própria. A densidade é a caracterização.",
    estado: "Meia vida, muito acumulado.",
    conexoes: [
      { slug: "beku", tipo: "História entrelaçada" },
      { slug: "kemdi", tipo: "Aliados" },
    ],
  },
  kemdi: {
    slug: "kemdi",
    nome: "Kemdi",
    frase: "Onkweri jovem, Isilo-Ori eleita. A única do elenco sem postura de defesa.",
    especie: "Onkweri. Isilo-Ori.",
    corpo:
      "Quadrúpede jovem, de dezesseis ciclos, com poucas camadas acumuladas. Marrom-jovem, menos densa que um Onkweri adulto. Chifres finos, em crescimento, mais eretos que curvados.",
    marcas:
      "Luz lilás-fria na testa e nas bordas dos olhos: o registro do toque de eleição, fronte a fronte.",
    estado: "Aliada.",
    conexoes: [{ slug: "obaru", tipo: "Aliados" }],
  },
  temi: {
    slug: "temi",
    nome: "Temi",
    frase: "Onkweri nômade das planícies do Bomi-Weh. Oferece cuidado sem exigência.",
    especie: "Onkweri. Nômade.",
    corpo:
      "Quadrúpede de substância mais dispersa: cada lugar por onde passou deixou frequência nas camadas do corpo. Chifres menores e mais flexíveis que a média. Passo fluido, leve para um Onkweri. Marrom-terra claro, tons de campo aberto.",
    marcas: null,
    estado: "Em trânsito pelo Bomi-Weh.",
    conexoes: [{ slug: "temiku", tipo: "Cuidado sem exigência" }],
  },
  orike: {
    slug: "orike",
    nome: "Orike",
    frase: "A Ariku mais antiga do Rimba Ngozi. Carrega memórias da Era I.",
    especie: "Ariku.",
    corpo:
      "Coluna vegetal, a maior do Rimba Ngozi. Tronco carvão quase negro, rachaduras com vermelho intenso por dentro, raízes que formam um labirinto no chão. Nunca cabe inteira no quadro: é lugar habitado, não personagem.",
    marcas: null,
    estado: "Presente. Sente a frequência de Oruku sem conseguir localizá-la.",
    conexoes: [
      { slug: "temiku", tipo: "Temiku encosta a testa numa das raízes" },
      { slug: "oruku", tipo: "Sente a frequência dele" },
    ],
  },
  kairo: {
    slug: "kairo",
    nome: "Kairo",
    frase: "Humana. Atravessou o teto do Akwu pela fratura que abriu a Era VI.",
    especie: "Humana. A primeira documentada em Korú.",
    corpo:
      "Bípede e ereta, de pele lisa, sem chifres nem cascos. A fronte não tem frequência para contato pela testa. Sem luz própria.",
    marcas: "Nenhuma possível: a fronte lisa não recebe Isilo-Ori.",
    estado:
      "Viva, vagueia pelo Rimba Ngozi. O sistema não a lê: o Bomi Veh não guarda as pegadas dela, e ela esquece.",
    conexoes: [{ slug: "temiku", tipo: "Contraponto: ausência e excesso de memória" }],
  },
}

/** Espécie em poucas palavras, para créditos e rótulos ("Onkweri", "Azuri, fora do ciclo"). */
export function especieCurta(slug: CharacterSlug): string {
  return FICHAS[slug].especie.split(".")[0]
}
