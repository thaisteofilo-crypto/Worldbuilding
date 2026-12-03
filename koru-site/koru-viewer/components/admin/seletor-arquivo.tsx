"use client"

import * as React from "react"

/*
 * Seletor de arquivo do admin (R6, UI-02). Exceção comentada (1 de ≤ 3):
 * é o ÚNICO <input type="file"> cru fora de components/ui. O campo fica
 * escondido (sr-only ou hidden) e quem abre é um Button ou um <label> que
 * mostra a imagem; o sistema não tem um componente visual de arquivo.
 * Imagens, banners, capas, áudio e o editor de texto usam este.
 */
export function SeletorArquivo(props: Omit<React.ComponentProps<"input">, "type">) {
  return <input type="file" data-slot="seletor-arquivo" {...props} />
}
