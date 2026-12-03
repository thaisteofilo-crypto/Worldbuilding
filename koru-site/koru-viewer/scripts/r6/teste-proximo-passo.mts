/*
 * R6 · FLX-01 (E1, rodada 2): o fim do texto nunca aponta para obra fora do ar.
 * Cenários de lançamento da autora (Bíblia → contos → livro):
 *   1. só a Bíblia no ar;  2. Bíblia + parte dos contos;  3. Bíblia + todos os
 *   contos;  4. tudo no ar, com o livro saindo aos poucos;  5. tudo no ar.
 * Para cada obra no ar, o próximo passo (proximoPasso) só pode levar a uma obra
 * que também está no ar (ou ao Mundo, página fixa), e segue a ordem.
 * Também confere proximoDe (lib/navigation.ts), usado pelo áudio.
 *
 *   npx jiti scripts/r6/teste-proximo-passo.mts
 * Sai com código 1 se algum caso falhar.
 */
import { proximoPasso, hrefDoPasso } from "../../components/leitura/proximo-passo"
import { CATALOGO, MUNDO, proximoDe } from "../../lib/navigation"
import type { Obra } from "../../lib/contracts"

const biblia = CATALOGO.biblia.map((o) => o.slug)
const contos = CATALOGO.contos.map((o) => o.slug)
const livro = CATALOGO.livro.map((o) => o.slug)

const CENARIOS: Record<string, string[]> = {
  "só a Bíblia": [...biblia],
  "Bíblia + 3 contos": [...biblia, ...contos.slice(0, 3)],
  "Bíblia + todos os contos": [...biblia, ...contos],
  "livro em andamento (cap. 1–3)": [...biblia, ...contos, ...livro.slice(0, 3)],
  "Bíblia com buraco (sem parte-03)": biblia.filter((s) => s !== "biblia/parte-03"),
  "tudo no ar": [...biblia, ...contos, ...livro],
}

const todas: Obra[] = [...CATALOGO.biblia, ...CATALOGO.contos, ...CATALOGO.livro, MUNDO]
const ordem = (o: Obra) => (o.tipo === "mundo" ? 0 : o.tipo === "biblia" ? 1 : o.tipo === "conto" ? 2 : 3)
let falhas = 0
let casos = 0
const falhar = (msg: string) => {
  falhas++
  console.error("FALHA", msg)
}

for (const [nome, lista] of Object.entries(CENARIOS)) {
  const publicados = new Set([...lista, MUNDO.slug])
  const noAr = todas.filter((o) => publicados.has(o.slug))
  const linhas: string[] = []
  for (const obra of noAr) {
    casos++
    const passo = proximoPasso(obra, publicados)
    const href = hrefDoPasso(passo)
    linhas.push(`  ${obra.slug.padEnd(28)} → ${passo.tipo === "obra" ? passo.obra.slug : `(${passo.tipo}) ${"aviso" in passo ? passo.aviso : ""}`}`)
    // 1. Nunca um link para obra fora do ar (seria 404).
    if (passo.tipo === "obra" && !publicados.has(passo.obra.slug)) falhar(`${nome}: ${obra.slug} aponta para ${passo.obra.slug}, fora do ar (${href})`)
    // 2. A ordem Bíblia → contos → livro: nunca volta (exceto o epílogo, que volta ao mundo).
    if (passo.tipo === "obra" && obra.tipo !== "epilogo" && ordem(passo.obra) < ordem(obra)) falhar(`${nome}: ${obra.slug} volta para ${passo.obra.slug}`)
    // 3. Dentro do mesmo tipo, sempre para a frente.
    if (passo.tipo === "obra" && passo.obra.tipo === obra.tipo && passo.obra.ordem <= obra.ordem) falhar(`${nome}: ${obra.slug} não anda para a frente`)
    // 4. O epílogo nunca termina sem próximo passo (HEU-13).
    if (obra.tipo === "epilogo" && passo.tipo !== "obra") falhar(`${nome}: epílogo sem próximo passo`)
    // 5. proximoDe (áudio) também nunca devolve obra fora do ar.
    const prox = proximoDe(obra.slug, publicados)
    if (prox && !publicados.has(prox.slug)) falhar(`${nome}: proximoDe(${obra.slug}) = ${prox.slug}, fora do ar`)
  }
  console.log(`\n# ${nome} (${noAr.length} obras no ar)\n${linhas.join("\n")}`)
}

// Expectativas pontuais da ordem de lançamento.
const esperar = (cond: boolean, msg: string) => {
  casos++
  if (!cond) falhar(msg)
}
const so = new Set([...biblia, MUNDO.slug])
const ultimaParte = CATALOGO.biblia[CATALOGO.biblia.length - 1]
esperar(proximoPasso(MUNDO, so).tipo === "obra", "Mundo → 1ª parte da Bíblia")
esperar(proximoPasso(ultimaParte, so).tipo === "em-breve", "fim da Bíblia sem contos → 'em breve', sem link")
const comContos = new Set([...biblia, ...contos, MUNDO.slug])
const ultimoConto = CATALOGO.contos[CATALOGO.contos.length - 1]
const p1 = proximoPasso(ultimaParte, comContos)
esperar(p1.tipo === "obra" && p1.obra.tipo === "conto", "fim da Bíblia → 1º conto")
esperar(proximoPasso(ultimoConto, comContos).tipo === "em-breve", "último conto sem livro → 'em breve' (o livro começa depois)")
const comLivro = new Set([...comContos, livro[0]])
const p2 = proximoPasso(ultimoConto, comLivro)
esperar(p2.tipo === "obra" && p2.obra.slug === livro[0], "último conto com cap. 1 no ar → livro/01")

console.log(`\n${casos} casos, ${falhas} falha(s)`)
process.exit(falhas ? 1 : 0)
