import "server-only"

/*
 * "Copiar para o Substack" (R6, ADM-14, FLX-02). O Substack não tem como
 * receber publicação automática de fora (não há API oficial de escrita),
 * então o caminho é colar: este arquivo transforma o markdown do texto em
 * HTML limpo (parágrafos, intertítulos, fios, negrito, itálico da autora)
 * e na versão em texto puro, sem marcação do site nem componentes.
 * O link marcado (utm_source=substack) é acrescentado no cliente, por
 * components/social/copiar-substack.tsx, para sair com o endereço certo.
 *
 * Uso por outras telas (ex.: passo "levar para o Substack" ao publicar):
 *   const s = textoParaSubstack(texto.corpo)
 *   <CopiarSubstack chave={obra.slug} href={obra.href} titulo={s.titulo ?? obra.titulo} html={s.html} texto={s.texto} />
 */

export interface TextoSubstack {
  /** Título do primeiro "# ..." do texto (vai no campo de título do Substack), se houver. */
  titulo: string | null
  /** Linha "*Korú, ...*" logo depois do título (campo de subtítulo), se houver. */
  subtitulo: string | null
  html: string
  texto: string
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")

/** Tira links, código e tags do site, mantendo o texto. */
function semSite(s: string): string {
  return s
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<\/?[A-Za-z][^>]*>/g, "")
    .replace(/`([^`]*)`/g, "$1")
}

function inlineHtml(s: string): string {
  return esc(semSite(s))
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/__([^_]+)__/g, "<strong>$1</strong>")
    .replace(/\*([^*\n]+)\*/g, "<em>$1</em>")
    .replace(/(^|[\s(])_([^_\n]+)_(?=[\s).,;:!?]|$)/g, "$1<em>$2</em>")
    .replace(/\s*\n\s*/g, " ")
}

function inlineTexto(s: string): string {
  return semSite(s)
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/\*([^*\n]+)\*/g, "$1")
    .replace(/(^|[\s(])_([^_\n]+)_(?=[\s).,;:!?]|$)/g, "$1$2")
    .replace(/\s*\n\s*/g, " ")
    .trim()
}

export function textoParaSubstack(markdown: string): TextoSubstack {
  const blocos = markdown
    .replace(/^﻿/, "")
    .replace(/^---\n[\s\S]*?\n---\n/, "")
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean)

  let titulo: string | null = null
  let subtitulo: string | null = null
  const html: string[] = []
  const texto: string[] = []

  for (let i = 0; i < blocos.length; i++) {
    const b = blocos[i]
    const h = /^(#{1,6})\s+(.+)$/.exec(b)
    if (h) {
      const nivel = h[1].length
      const t = inlineTexto(h[2])
      if (nivel === 1 && titulo === null && html.length === 0) {
        titulo = t
        const prox = blocos[i + 1]
        if (prox && /^\*[^*].*\*$/.test(prox)) {
          subtitulo = inlineTexto(prox)
          i++
        }
        continue
      }
      html.push(nivel <= 2 ? `<h2>${inlineHtml(h[2])}</h2>` : `<h3>${inlineHtml(h[2])}</h3>`)
      texto.push(t)
      continue
    }
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(b)) {
      // fio no começo do texto (antes de qualquer parágrafo) não vai
      if (html.length === 0) continue
      html.push("<hr>")
      texto.push("* * *")
      continue
    }
    if (/^>/.test(b)) {
      const c = b.replace(/^>\s?/gm, "")
      html.push(`<blockquote><p>${inlineHtml(c)}</p></blockquote>`)
      texto.push(inlineTexto(c))
      continue
    }
    if (/^([-*+]|\d+\.)\s/.test(b)) {
      const itens = b.split(/\n(?=([-*+]|\d+\.)\s)/).filter((x) => x && !/^([-*+]|\d+\.)$/.test(x))
      const limpos = itens.map((x) => x.replace(/^([-*+]|\d+\.)\s+/, ""))
      const tag = /^\d+\./.test(b) ? "ol" : "ul"
      html.push(`<${tag}>${limpos.map((x) => `<li>${inlineHtml(x)}</li>`).join("")}</${tag}>`)
      texto.push(limpos.map((x) => `• ${inlineTexto(x)}`).join("\n"))
      continue
    }
    if (/^\|/.test(b)) {
      // Tabela: cada linha vira um parágrafo "célula · célula" (o Substack não cola tabela).
      const linhas = b
        .split("\n")
        .filter((l) => !/^\|?\s*:?-{2,}/.test(l))
        .map((l) =>
          l
            .replace(/^\||\|$/g, "")
            .split("|")
            .map((c) => c.trim())
            .filter(Boolean)
            .join(" · ")
        )
        .filter(Boolean)
      for (const l of linhas) {
        html.push(`<p>${inlineHtml(l)}</p>`)
        texto.push(inlineTexto(l))
      }
      continue
    }
    if (/^<[^>]+>$/.test(b)) continue
    html.push(`<p>${inlineHtml(b)}</p>`)
    texto.push(inlineTexto(b))
  }

  // tira fio solto no fim
  while (html.at(-1) === "<hr>") {
    html.pop()
    texto.pop()
  }

  return { titulo, subtitulo, html: html.join("\n"), texto: texto.join("\n\n") }
}
