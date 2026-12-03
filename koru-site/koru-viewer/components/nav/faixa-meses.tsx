/*
 * Faixa dos 12 meses no topo da página (paleta do calendário, 2026-11-24).
 * É o único lugar onde março, maio e agosto aparecem: nenhum dos três tem
 * contraste de leitura com texto claro ou escuro, então nunca ficam atrás
 * de texto. Decorativa (aria-hidden); rola com a página, o cabeçalho
 * sticky continua colado no topo.
 */
const MESES = [
  "bg-jan",
  "bg-fev",
  "bg-mar",
  "bg-abr",
  "bg-mai",
  "bg-jun",
  "bg-jul",
  "bg-ago",
  "bg-set",
  "bg-out",
  "bg-nov",
  "bg-dez",
] as const

export function FaixaMeses() {
  return (
    <div aria-hidden="true" className="flex h-1.5 w-full">
      {MESES.map((cor) => (
        <span key={cor} className={`h-full flex-1 ${cor}`} />
      ))}
    </div>
  )
}
