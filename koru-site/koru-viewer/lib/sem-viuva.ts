/** Sem viúva: as 2 últimas palavras ficam juntas (espaço inseparável). Serve a server e client. */
export function semViuva(texto: string): string {
  return texto.replace(/\s+(\S+)\s*$/, " $1")
}
