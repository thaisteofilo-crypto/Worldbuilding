import "server-only"

/*
 * SEG-01: único ponto que lê ANTHROPIC_API_KEY. "server-only" faz o build
 * falhar se algum componente de cliente importar este módulo.
 */
export function chaveIa(): string | undefined {
  return process.env.ANTHROPIC_API_KEY || undefined
}

export function iaLigada(): boolean {
  return Boolean(chaveIa())
}
