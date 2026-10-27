/**
 * Parágrafos de um markdown, na ordem em que o leitor numera (p-1, p-2...):
 * blocos separados por linha em branco, sem títulos, fios, tabelas, listas,
 * citações e HTML. Texto limpo de marcação para a prévia.
 */
export function paragrafosDe(md: string): string[] {
  return md
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter((b) => b && !/^(#|---|\*\*\*|\||>|[-+]\s|\*\s|\d+\.\s|<)/.test(b))
    .map((b) => b.replace(/[*_`]/g, "").replace(/\s+/g, " "))
}
