import { createHash } from "node:crypto"

import type { Page } from "@playwright/test"

/* Utilitários de PNG para os testes de SOC-01 (sem dependência nova). */

/** Largura e altura do cabeçalho IHDR. */
export function dimensoes(png: Buffer): { largura: number; altura: number } {
  if (png.readUInt32BE(0) !== 0x89504e47) throw new Error("não é PNG")
  return { largura: png.readUInt32BE(16), altura: png.readUInt32BE(20) }
}

export function sha(png: Buffer): string {
  return createHash("sha256").update(png).digest("hex")
}

/** Todas as chaves de peça: catálogo + personagens + Mundo + início. */
export const CHAVES = [
  ...["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12", "epilogo"].map((c) => `livro/${c}`),
  ...["amara", "oruku", "beku", "obaru", "kemdi", "temi", "orike", "temiku", "kairo"].map((c) => `contos/${c}`),
  ...[
    "manifesto",
    "parte-00",
    "parte-01",
    "parte-02",
    "parte-03",
    "parte-04",
    "parte-05",
    "parte-06",
    "parte-07",
    "parte-08",
    "glossario-de-koru",
    "glossario-de-lugares",
  ].map((c) => `biblia/${c}`),
  ...["temiku", "amara", "oruku", "beku", "obaru", "kemdi", "temi", "orike", "kairo"].map((c) => `personagens/${c}`),
  "mundo",
  "inicio",
]

export interface AnaliseCaixa {
  /** Razão de contraste entre o texto (mais claro) e o fundo da caixa. */
  contraste: number
  /** Há tinta (texto) na caixa? */
  temTinta: boolean
}

/**
 * Lê a caixa (x, y, w, h) do PNG num canvas do navegador e mede o contraste
 * do texto (pixel mais claro) contra o fundo (pixel mais escuro); o fundo
 * esperado é o preto liso do cartaz Doppler, e o texto é claro.
 */
export async function analisarCaixa(
  page: Page,
  png: Buffer,
  caixa: { x: number; y: number; w: number; h: number }
): Promise<AnaliseCaixa> {
  return page.evaluate(
    async ({ dataUrl, caixa }) => {
      const img = new Image()
      img.src = dataUrl
      await img.decode()
      const c = document.createElement("canvas")
      c.width = img.width
      c.height = img.height
      const ctx = c.getContext("2d")!
      ctx.drawImage(img, 0, 0)
      const { data } = ctx.getImageData(caixa.x, caixa.y, caixa.w, caixa.h)
      const lin = (v: number) => {
        const s = v / 255
        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
      }
      let maxL = 0
      let minFundo = 1
      for (let i = 0; i < data.length; i += 4) {
        const [r, g, b] = [data[i], data[i + 1], data[i + 2]]
        const L = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
        if (L > maxL) maxL = L
        if (L < minFundo) minFundo = L
      }
      return {
        contraste: (maxL + 0.05) / (minFundo + 0.05),
        temTinta: maxL > 0.3,
      }
    },
    { dataUrl: `data:image/png;base64,${png.toString("base64")}`, caixa }
  )
}

/**
 * Reduz o PNG pela escala dada (no canvas do navegador) e inverte as cores:
 * o cartaz é texto claro sobre preto, e o OCR lê melhor tinta escura sobre
 * claro. O OCR lê melhor letras de 20–50px.
 */
export async function reduzir(page: Page, png: Buffer, escala: number): Promise<Buffer> {
  const b64 = await page.evaluate(
    async ({ dataUrl, escala }) => {
      const img = new Image()
      img.src = dataUrl
      await img.decode()
      const c = document.createElement("canvas")
      c.width = Math.round(img.width * escala)
      c.height = Math.round(img.height * escala)
      const ctx = c.getContext("2d")!
      ctx.imageSmoothingQuality = "high"
      // peças em papel (SOC-01 r3): tinta escura já sobre claro, sem inverter
      ctx.filter = "grayscale(1) contrast(6)"
      ctx.drawImage(img, 0, 0, c.width, c.height)
      return c.toDataURL("image/png").split(",")[1]
    },
    { dataUrl: `data:image/png;base64,${png.toString("base64")}`, escala }
  )
  return Buffer.from(b64, "base64")
}
