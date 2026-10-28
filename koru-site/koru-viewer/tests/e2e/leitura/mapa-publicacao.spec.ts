import fs from "node:fs"
import path from "node:path"
import matter from "gray-matter"
import { test, expect } from "@playwright/test"

import { CATALOGO } from "../../../lib/navigation"
import { prepararTexto } from "../../../components/koru/content-utils"
import { paragrafosDe } from "../../../components/admin/paragrafos"
import { mapaParaPublicar, problemaNoMapa } from "../../../lib/audio/mapa-publicacao"
import type { IdParagrafo, MapaParagrafos } from "../../../lib/contracts"

/*
 * AUD-05 · nenhuma faixa vai ao ar sem mapa p-N válido.
 * Mesma regra de lib/data/audio.ts → publicarFaixa (mapaDaObra): o mapa do
 * admin passa se estiver certo; vazio ou errado é trocado pelo automático.
 * Roda sem navegador, sobre o texto de TODAS as obras (livro, contos, bíblia).
 */

const CONTEUDO = path.join(__dirname, "../../../content")

function ler(caminho: string): string {
  let arq = path.join(CONTEUDO, caminho)
  if (!fs.existsSync(arq)) {
    const dir = path.dirname(arq)
    const base = path.basename(caminho, ".md")
    const achado = fs.readdirSync(dir).find((f) => f.startsWith(base) && f.endsWith(".md"))
    arq = path.join(dir, achado!)
  }
  return matter(fs.readFileSync(arq, "utf8")).content
}

const OBRAS = [...CATALOGO.livro, ...CATALOGO.contos, ...CATALOGO.biblia].filter((o) => o.caminho)

test.describe("AUD-05 · mapa p-N garantido na publicação", () => {
  test("todas as obras: sem mapa ou com mapa errado, a publicação gera um mapa válido", async ({}, info) => {
    test.skip(info.project.name !== "chromium-390", "teste de servidor; roda em 1 projeto")
    const linhas: string[] = []
    for (const obra of OBRAS) {
      const paragrafos = paragrafosDe(prepararTexto(ler(obra.caminho!)).corpo)
      const duracao = Math.max(60, paragrafos.length * 9.3)
      const semMapa = mapaParaPublicar(null, paragrafos, duracao)
      expect(semMapa, obra.slug).not.toBeNull()
      expect(problemaNoMapa(semMapa, paragrafos.length, duracao), obra.slug).toBeNull()
      expect(semMapa!.at(-1)!.fim).toBeCloseTo(duracao, 1)
      // Mapa curto (faltando o último parágrafo) é trocado pelo automático.
      const curto = mapaParaPublicar(semMapa!.slice(0, -1), paragrafos, duracao)
      expect(curto!.length, obra.slug).toBe(paragrafos.length)
      linhas.push(`${obra.slug}\t${paragrafos.length} parágrafos\tp-1..p-${semMapa!.length}\tok`)
    }
    const dir = path.join(__dirname, "../../../../ux/evidencias/AUD-05")
    fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(path.join(dir, "mapa-publicacao.txt"), `AUD-05 · mapa p-N na publicação · ${new Date().toISOString()}\n${linhas.join("\n")}\n${OBRAS.length}/${OBRAS.length} obras com mapa válido\n`)
  })

  test("mapa marcado à mão e válido é publicado como veio", async ({}, info) => {
    test.skip(info.project.name !== "chromium-390")
    const paragrafos = ["um", "dois dois", "três três três"]
    const mapa: MapaParagrafos = [
      { paragrafo: "p-1" as IdParagrafo, inicio: 0, fim: 4 },
      { paragrafo: "p-2" as IdParagrafo, inicio: 4, fim: 11 },
      { paragrafo: "p-3" as IdParagrafo, inicio: 11, fim: 20 },
    ]
    expect(mapaParaPublicar(mapa, paragrafos, 20)).toBe(mapa)
    const foraDeOrdem = [mapa[1], mapa[0], mapa[2]]
    expect(problemaNoMapa(foraDeOrdem, 3, 20)).toMatch(/fora de ordem/)
    expect(problemaNoMapa(mapa, 3, 10)).toMatch(/passa do fim/)
    expect(mapaParaPublicar(foraDeOrdem, paragrafos, 20)).not.toBe(foraDeOrdem)
    expect(mapaParaPublicar(null, [], 20)).toBeNull()
  })
})
