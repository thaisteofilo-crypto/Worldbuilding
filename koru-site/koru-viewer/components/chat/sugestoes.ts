/*
 * Sugestões de pergunta do chat global, por página (3 por tela).
 * Fiéis à bíblia e ao CLAUDE.md: Azuri e Onkweri são quadrúpedes (contato
 * pela testa ou pelo focinho), Oruku só como rastro, nada do enredo do livro
 * (e nada com "livro", "capítulo" ou "história de Temiku": a API devolve a
 * frase de "em breve" para esses termos).
 */

const GERAIS = ["O que é Korú?", "De onde vem a luz do Akwu?", "Quem são os Azuri e os Onkweri?"] as const

const POR_PERSONAGEM: Record<string, readonly string[]> = {
  temiku: ["De onde Temiku emergiu?", "Por que a luz de Temiku é azul-fria?", "O que a luz alta faz com o corpo de Temiku?"],
  amara: ["Por que o Bomi Veh ficou azul-frio onde Amara esteve?", "O que é o Rimba Ngozi?", "Como um Onkweri se dissolve?"],
  oruku: ["O que é uma passagem presa?", "O que é a Luz Limiar?", "Que rastro Oruku deixa no Akwu?"],
  beku: ["O que é um Orime de Orunjó?", "Por que Beku quer o Oru permanente?", "O que muda se o teto ficar sempre em Oru?"],
  obaru: ["O que guarda um Ima-Kwe?", "Por que os Onkweri se tocam pela testa?", "Por que Obaru demora a se abrir?"],
  kemdi: ["O que é uma Isilo-Ori?", "Onde fica a marca de Isilo-Ori?", "Como uma Isilo-Ori é eleita?"],
  temi: ["Como vivem os nômades do Bomi-Weh?", "O que são as planícies do Bomi-Weh?", "Como os Onkweri cuidam uns dos outros?"],
  orike: ["O que as Ariku lembram da Era I?", "Como as Ariku filtram a luz do teto?", "O que é o Rimba Ngozi?"],
  kairo: ["Como Kairo atravessou o teto do Akwu?", "O que abriu a Era VI?", "O que uma humana encontra no Akwu?"],
}

const POR_SECAO: Record<string, readonly string[]> = {
  mundo: ["Quais são os estados do Bomi Veh?", "O que muda entre Oru e Temu?", "O que fazem os Ariku?"],
  personagens: ["Quem são os Azuri e os Onkweri?", "De onde Temiku emergiu?", "O que é uma Isilo-Ori?"],
  "perguntas-ao-mundo": ["O que são os acordos com o mundo?", "O que é Jobi-Koro?", "Por que o Bomi Veh fica cinza?"],
  biblia: ["Quais são as eras de Korú?", "O que são as 13 regras?", "O que é o Bomi Veh?"],
  contos: ["Quem são as personagens dos contos?", "O que é o Rimba Ngozi?", "Quem é Orike?"],
  busca: ["O que é o Bomi Veh?", "De onde vem a luz do Akwu?", "O que são as 13 regras?"],
}

export function sugestoesPara(pathname: string | null): readonly string[] {
  const [secao, item] = (pathname ?? "/").split("/").filter(Boolean)
  if (secao === "personagens" && item && POR_PERSONAGEM[item]) return POR_PERSONAGEM[item]
  return (secao && POR_SECAO[secao]) || GERAIS
}
