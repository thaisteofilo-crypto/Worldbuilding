/*
 * Glossário de Korú: fonte única dos termos marcados no texto (LEI-08).
 * Cada entrada tem o nome, 1 frase e o destino "Ver no Mundo".
 * Conferido com a bíblia (content/biblia/glossario-de-koru.md e parte-05).
 * Puro e sem dependências: roda no servidor (remark) e no cliente (sheet).
 */

import type { CharacterSlug } from "./characters"

export type CategoriaGlossario = "fisica" | "criatura" | "personagem" | "lugar" | "fenomeno"

export type GlossaryEntry = {
  term: string
  aliases?: string[]
  /** Uma frase, em tom de referência. */
  definition: string
  category?: CategoriaGlossario
  /** Ficha do personagem, quando o termo é um personagem. */
  personagem?: CharacterSlug
  /** Não marca no texto (termo curto que colide com o português comum). */
  semMarcacao?: boolean
}

export const GLOSSARY: GlossaryEntry[] = [
  // Física
  { term: "Akwu", definition: "Câmara fechada que contém Korú. O teto interno emite a luz e regula os ciclos de memória.", category: "fisica" },
  { term: "Ngurui", definition: "Gravidade-pulso de Korú. Pulsa como um batimento lento, mais forte no Asa Temu.", category: "fisica" },
  { term: "Zoeji", definition: "Tempo espiral de Korú. O passado dobra sobre o presente; os ancestrais estão ao redor, em outra frequência.", category: "fenomeno" },
  { term: "Oru", definition: "Luz âmbar-dourada que desce do teto do Akwu. Tarde de verão.", category: "fisica" },
  { term: "Temu", definition: "Luz lilás-fria que desce do teto do Akwu. Tudo visível, nada aquecido.", category: "fisica" },
  { term: "Luz Limiar", definition: "Frequência emitida pelos Azuri. Não ilumina: altera a frequência do ar ao redor.", category: "fisica" },

  // Ecossistema
  { term: "Bomi Veh", definition: "Solo-memória de Korú, em seis estados: vivo, solidificado, preto, saturado sem rota, cinza permanente e azul-frio.", category: "fenomeno" },
  { term: "Asa", aliases: ["Asas"], definition: "Ciclos do teto do Akwu, que mudam luz, Ngurui e Zoeji ao mesmo tempo: Mwanga, Rimbi, Temu e Nkosi.", category: "fenomeno", semMarcacao: true },
  { term: "Mwanga", definition: "Asa da claridade e da expansão. Teto em Oru pleno, Ngurui leve; tempo dos encontros.", category: "fenomeno" },
  { term: "Rimbi", definition: "Asa da interioridade. Chuva densa, Bomi Veh em absorção máxima.", category: "fenomeno" },
  { term: "Nkosi", definition: "Asa da transição. Teto instável, Ngurui irregular, sementes de Ariku no ar.", category: "fenomeno" },
  { term: "Nguvu-Chi", definition: "Extração sustentável de frequência de superfície dos Ubomi-chi. Reversível.", category: "fenomeno" },
  { term: "Mwanga-ji", definition: "Extração corrompida que arranca a memória-núcleo dos Ubomi-chi. Irreversível: mata a colônia.", category: "fenomeno" },

  // Criaturas
  { term: "Onkweri", aliases: ["Onkweris"], definition: "Memória da terra com intenção de forma: Bomi Veh solidificado. Quadrúpedes com chifres.", category: "criatura" },
  { term: "Azuri", aliases: ["Azuris"], definition: "Tradutores de limiar. Quadrúpedes cervídeos com chifres que emitem Luz Limiar; o contato é pela testa ou pelo focinho.", category: "criatura" },
  { term: "Ariku", aliases: ["Arikus"], definition: "Colunas vegetais, arquivo vivo de memória. Filtram a luz do teto e a redistribuem para os lados.", category: "criatura" },
  { term: "Ubomi-chi", aliases: ["Ubomi-chis"], definition: "Rede nervosa da floresta. Organismo fúngico de memória distribuída, invisível à visão direta.", category: "criatura" },
  { term: "Nkosi-ha", aliases: ["Nkosi-has"], definition: "Grandes aves sem penas, de ossos translúcidos. A presença delas anuncia transição.", category: "criatura" },

  // Lugares
  { term: "Ikwe", definition: "Continente habitado de Korú. O nome nomeia o ato de habitar, não a massa de terra.", category: "lugar" },
  { term: "Rimba Ngozi", definition: "Floresta sagrada: dossel de Ariku entre o teto e o chão, filtro de luz e arquivo vivo.", category: "lugar" },
  { term: "Orunjó", aliases: ["Orunjo"], definition: "O maior Chi-Oa de Korú, atrás do Rimba Ngozi. O céu que dança.", category: "lugar" },
  { term: "Chi-Oa", definition: "Unidade de habitação: comunidade em mandala-espiral ao redor de um núcleo comum.", category: "lugar" },
  { term: "Bomi-Weh", definition: "Planícies abertas de Ikwe, sem dossel de Ariku. O teto do Akwu aparece direto.", category: "lugar" },
  { term: "Jobi-Ariku", definition: "As casas de Orunjó: pedra escura com colônias vivas de Ubomi-chi nas paredes.", category: "lugar" },
  { term: "Jobi-Koro", definition: "Ruínas da Era IV. Bomi Veh em cinza permanente, limiar sempre aberto; memórias em pé.", category: "lugar" },
  { term: "Ima-ri", definition: "Clareira junto às Ariku onde o conhecimento passa pelo contato da testa.", category: "lugar" },
  { term: "Njia-Kwe", definition: "Rotas invisíveis de frequência entre Chi-Oa. Encurtam a experiência da distância.", category: "lugar" },
  { term: "Círculo Azul-Frio", definition: "Ponto do Rimba Ngozi onde o Bomi Veh ficou azul-frio: a dissolução de Amara com a Luz Limiar de Oruku.", category: "lugar" },
  { term: "Nzu-Chi", definition: "Chi-Oa de conhecimento na borda leste do Rimba Ngozi.", category: "lugar" },
  { term: "Omi-Kwe", definition: "Chi-Oa de passagem nas planícies do Bomi-Weh, de muitos nômades.", category: "lugar" },

  // Cultura e instituições
  { term: "Isilo-Ori", definition: "Marca na testa e nas bordas dos olhos, deixada pelo toque de eleição de um Azuri.", category: "fenomeno" },
  { term: "Oa-Chi", definition: "Conselho que governa por escuta. Reúne Orime, Isilo-Ori e Ima-Kwe.", category: "fenomeno" },
  { term: "Orime", definition: "Representante eleito por cada Chi-Oa para o Oa-Chi. Porta-voz, não governante.", category: "fenomeno" },
  { term: "Ima-Kwe", definition: "Guardiões do conhecimento. Os únicos que entram nas Jobi-Koro com preparo.", category: "fenomeno" },
  { term: "Nyame-jo", definition: "Celebração coletiva do Asa Mwanga, com acordos e trocas nas planícies.", category: "fenomeno" },
  { term: "Kanda", definition: "Tubérculo cujo sabor muda com o estado de quem prepara.", category: "fenomeno" },

  // Personagens (o link leva à ficha)
  { term: "Temiku", personagem: "temiku", definition: "Híbrida Azuri e Onkweri, de origem de evento: o Bomi Veh saturado por Amara e Oruku.", category: "personagem" },
  { term: "Amara", personagem: "amara", definition: "Onkweri dissolvida. A dissolução dela, com a Luz Limiar de Oruku, originou Temiku.", category: "personagem" },
  { term: "Oruku", personagem: "oruku", definition: "Azuri em passagem presa: frequência sem receptor, fora do ciclo. Nunca aparece.", category: "personagem" },
  { term: "Beku", personagem: "beku", definition: "Onkweri mais velho do elenco, Orime de Orunjó. Lidera o Mwanga-ji.", category: "personagem" },
  { term: "Obaru", personagem: "obaru", definition: "Onkweri Ima-Kwe, aliado relutante. Denso, carvão-escuro, cabeça baixa.", category: "personagem" },
  { term: "Kemdi", personagem: "kemdi", definition: "Onkweri jovem, Isilo-Ori eleita. A única do elenco sem postura de defesa.", category: "personagem" },
  { term: "Temi", personagem: "temi", definition: "Onkweri nômade, de camadas de muitos lugares e passo fluido.", category: "personagem" },
  { term: "Orike", personagem: "orike", definition: "A Ariku mais antiga do Rimba Ngozi. Guarda memórias da Era I.", category: "personagem" },
  { term: "Kairo", personagem: "kairo", definition: "Humana. Atravessou o teto do Akwu no início da Era VI; o mundo não a lê.", category: "personagem" },
]

const POR_NOME = new Map<string, GlossaryEntry>()
for (const e of GLOSSARY) {
  POR_NOME.set(e.term.toLowerCase(), e)
  for (const a of e.aliases ?? []) POR_NOME.set(a.toLowerCase(), e)
}

/** Entrada pelo termo ou por um alias (sem diferenciar maiúsculas). */
export function getGlossaryEntry(word: string): GlossaryEntry | undefined {
  return POR_NOME.get(word.toLowerCase())
}

/** Seção do Glossário de Korú (content/biblia/glossario-de-koru.md) pela inicial. */
function secaoDoGlossario(termo: string): string {
  const inicial = termo
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .charAt(0)
    .toLowerCase()
  if (inicial <= "c") return "a-c"
  if (inicial <= "k") return "d-k"
  if (inicial <= "n") return "l-n"
  return "o-z"
}

/** Destino do link "Ver no Mundo": a ficha (personagem) ou o glossário da bíblia. */
export function hrefNoMundo(entrada: GlossaryEntry): string {
  if (entrada.personagem) return `/personagens/${entrada.personagem}`
  return `/biblia/glossario-de-koru#${secaoDoGlossario(entrada.term)}`
}

/* ─── Marcação no texto ─────────────────────────────────────────────── */

const LETRA = "\\p{L}\\p{N}"

function escapar(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

/**
 * Regex global com todos os termos marcáveis, do mais longo para o mais curto
 * ("Nkosi-ha" antes de "Nkosi"). Diferencia maiúsculas: "oru" no meio de uma
 * palavra portuguesa nunca casa. Limites respeitam acentos e hífen.
 */
export function regexDosTermos(): RegExp {
  const formas = GLOSSARY.filter((e) => !e.semMarcacao)
    .flatMap((e) => [e.term, ...(e.aliases ?? [])])
    .sort((a, b) => b.length - a.length)
    .map(escapar)
  return new RegExp(`(?<![${LETRA}-])(?:${formas.join("|")})(?![${LETRA}-])`, "gu")
}

/* ─── Personagens citados (painel "Neste conto") ───────────────────── */

const PERSONAGENS = GLOSSARY.filter((e): e is GlossaryEntry & { personagem: CharacterSlug } => Boolean(e.personagem))

/**
 * Personagens citados num texto markdown, na ordem da primeira aparição.
 * Usado pelas páginas de leitura para alimentar <NesteConto personagens=…/>.
 * @param excluir slug a deixar de fora (ex.: o dono do conto).
 */
export function personagensCitados(markdown: string, excluir?: CharacterSlug): CharacterSlug[] {
  const achados: { slug: CharacterSlug; pos: number }[] = []
  for (const e of PERSONAGENS) {
    if (e.personagem === excluir) continue
    const m = new RegExp(`(?<![${LETRA}-])${escapar(e.term)}(?![${LETRA}-])`, "u").exec(markdown)
    if (m) achados.push({ slug: e.personagem, pos: m.index })
  }
  return achados.sort((a, b) => a.pos - b.pos).map((a) => a.slug)
}

// Helpers antigos mantidos para o admin e o leitor antigo (a P8 poda).
export function getTermsByCategory(category: GlossaryEntry["category"]): GlossaryEntry[] {
  return GLOSSARY.filter((t) => t.category === category)
}

export function findTerm(term: string): GlossaryEntry | undefined {
  return getGlossaryEntry(term)
}
