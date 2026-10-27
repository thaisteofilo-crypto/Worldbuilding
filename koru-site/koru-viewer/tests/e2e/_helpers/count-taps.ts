import type { Locator, Page } from "@playwright/test"

import { ehMobile } from "./viewports"

/*
 * Orçamento de toques (HEU-04, §4 da matriz). Toda interação de uma tarefa
 * passa pelo contador; digitação não conta como toque, mas conta como campo.
 *
 *   const { toques, campos } = await countTaps(page, async (t) => {
 *     await t.tocar(page.getByRole("link", { name: "Ler" }))
 *   })
 *   expect(toques).toBeLessThanOrEqual(1)
 */

export interface Contador {
  /** Toque/clique num alvo (tap no mobile, click no desktop). */
  tocar(alvo: Locator): Promise<void>
  /** Tecla (Enter, Escape...) conta como 1 toque. */
  tecla(page: Page, tecla: string): Promise<void>
  /** Preenche um campo: conta 1 campo e 0 toques extras além do foco. */
  preencher(alvo: Locator, valor: string): Promise<void>
  readonly toques: number
  readonly campos: number
}

/** `toque`: usa tap() (padrão: viewport < 768, projetos mobile têm hasTouch). */
export function criarContador(page: Page, opcoes: { toque?: boolean } = {}): Contador {
  let toques = 0
  let campos = 0
  const toque = opcoes.toque ?? ehMobile(page)
  return {
    async tocar(alvo) {
      toques++
      if (toque) await alvo.tap()
      else await alvo.click()
    },
    async tecla(p, tecla) {
      toques++
      await p.keyboard.press(tecla)
    },
    async preencher(alvo, valor) {
      campos++
      await alvo.fill(valor)
    },
    get toques() {
      return toques
    },
    get campos() {
      return campos
    },
  }
}

/** Executa a tarefa e devolve quantos toques e campos ela custou. */
export async function countTaps(
  page: Page,
  tarefa: (t: Contador) => Promise<void>,
  opcoes: { toque?: boolean } = {}
): Promise<{ toques: number; campos: number }> {
  const contador = criarContador(page, opcoes)
  await tarefa(contador)
  return { toques: contador.toques, campos: contador.campos }
}
