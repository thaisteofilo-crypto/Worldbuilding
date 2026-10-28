import { expect, test } from "@playwright/test"

import { ROTAS_ADMIN, ROTAS_LEITOR } from "./_rotas"

/*
 * HEU-05 · Linguagem humana em português do Brasil.
 * Varre o innerText de cada rota contra:
 *  - jargão em inglês e estados editoriais crus;
 *  - placeholders ("Lorem", "Em construção", marcador de proporção "2,66:1");
 *  - código e stack visíveis (undefined, [object Object], "Error:", HTTP 5xx);
 *  - rótulos sem acento (lista curta no lugar do hunspell, que não roda
 *    no CI do Windows: as palavras que já saíram erradas no projeto).
 */

const PROIBIDOS: [string, RegExp][] = [
  ["jargão em inglês", /\b(draft|published|scheduled|archived|upload|dashboard|leads?|submit|loading|settings)\b/i],
  ["placeholder", /\b(lorem|ipsum|em construção|placeholder)\b/i],
  // Maiúsculas: "todo" é palavra do português.
  ["placeholder", /\b(TODO|FIXME)\b/],
  ["marcador de proporção", /\b\d+(,\d+)?:1\b/],
  ["código visível", /\bundefined\b|\[object Object\]|\bNaN\b|\bError:|\bat [\w.]+ \(|\b(HTTP|status|erro) ?5\d\d\b/],
  [
    "acentuação",
    /\b(Especie|Conexoes|Configuracoes|Publicacao|Conteudo|Audio|Musica|Historia|Nao|Voce|Pagina|Inicio|Titulo|Memoria|Sessao)\b/,
  ],
]

async function varrer(page: import("@playwright/test").Page, rota: string) {
  await page.goto(rota, { waitUntil: "domcontentloaded" })
  await page.waitForLoadState("networkidle").catch(() => {})
  const texto = await page.locator("body").innerText()
  const achados = PROIBIDOS.flatMap(([nome, re]) => {
    const m = texto.match(re)
    return m ? [`${nome}: "${m[0]}"`] : []
  })
  expect(achados, `${rota}`).toEqual([])
}

test.describe("HEU-05 · varredura de termos", () => {
  for (const rota of ROTAS_LEITOR) {
    test(`leitor ${rota}`, async ({ page }) => varrer(page, rota))
  }
  for (const rota of ROTAS_ADMIN) {
    test(`admin ${rota}`, async ({ page }) => {
      await page.goto("/admin")
      test.skip(new URL(page.url()).pathname === "/entrar", "admin exige login neste servidor")
      await varrer(page, rota)
    })
  }
})
