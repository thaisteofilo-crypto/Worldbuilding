import { GrafismoDoppler } from "./grafismo-doppler"

/*
 * Compatibilidade (pacote A): a capa granulada de faixas foi substituída
 * pelo grafismo Doppler (07-identidade-doppler.md). Este nome só continua
 * existindo porque app/admin e components/admin (fora do escopo do pacote
 * A) ainda o importam; ele desenha o GrafismoDoppler da mesma chave.
 * As cores `a`/`b` e a `variante` são ignoradas: a cor da obra agora vem
 * do mapa Doppler (lib/grafismo/mapa.ts). Código novo usa GrafismoDoppler.
 */
export function CapaGranulada({
  slug,
  className,
}: {
  slug: string
  a?: string
  b?: string
  variante?: "padrao" | "dissolucao"
  alt?: string
  className?: string
}) {
  return <GrafismoDoppler chave={slug} className={className} />
}
