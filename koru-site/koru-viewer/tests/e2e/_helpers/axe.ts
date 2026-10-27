import AxeBuilder from "@axe-core/playwright"
import { expect, type Page } from "@playwright/test"

/*
 * Varredura axe-core (A11Y-02, A11Y-06, A11Y-07, A11Y-09, A11Y-10).
 * Padrão: WCAG 2.0/2.1/2.2 A e AA. Use `regras` para rodar só algumas.
 */

export interface OpcoesAxe {
  /** Seletor a analisar (padrão: página inteira). */
  incluir?: string
  /** Seletores a ignorar (ex.: ilustração de terceiros). */
  excluir?: string[]
  /** Rodar só estas regras (ex.: ["color-contrast"]). */
  regras?: string[]
}

export async function varrerAxe(page: Page, opcoes: OpcoesAxe = {}) {
  let builder = new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
  if (opcoes.incluir) builder = builder.include(opcoes.incluir)
  for (const sel of opcoes.excluir ?? []) builder = builder.exclude(sel)
  if (opcoes.regras) builder = builder.withRules(opcoes.regras)
  const resultado = await builder.analyze()
  return resultado.violations
}

/** Falha o teste com um resumo legível se houver violação crítica ou séria. */
export async function esperarSemViolacoes(page: Page, opcoes: OpcoesAxe = {}) {
  const violacoes = await varrerAxe(page, opcoes)
  const graves = violacoes.filter((v) => v.impact === "critical" || v.impact === "serious")
  const resumo = graves.map((v) => `${v.id} (${v.impact}): ${v.nodes.length} nó(s) — ${v.help}`)
  expect(resumo, `Violações axe em ${page.url()}`).toEqual([])
  return violacoes
}
