/**
 * Sem viúva nem órfã (M8-UI-02): junta as palavras do fim com espaço
 * inseparável até a última linha ter pelo menos 10 caracteres (no mínimo
 * as 2 últimas; 3 ou mais quando elas são curtas, ex.: "Seis Eras" →
 * "As Seis Eras"). O bloco não passa de 24 caracteres, para não estourar
 * a coluna. Espaços inseparáveis que já existam no texto são mantidos.
 * Serve a server e client.
 */
const MINIMO = 10
const MAXIMO = 24

export function semViuva(texto: string): string {
  const partes = texto.replace(/[ \t\r\n]+$/, "").split(/[ \t\r\n]+/)
  if (partes.length < 2) return partes.join(" ")
  const cauda = (n: number) => partes.slice(-n).join(" ")
  let k = 2
  while (k < partes.length && cauda(k).length < MINIMO && cauda(k + 1).length <= MAXIMO) k++
  return [...partes.slice(0, -k), cauda(k)].join(" ")
}
