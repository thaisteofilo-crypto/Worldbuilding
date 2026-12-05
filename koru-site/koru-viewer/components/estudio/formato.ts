/* Datas do estúdio sempre no fuso de São Paulo: servidor (UTC na Vercel) e
   navegador mostram o mesmo texto, sem erro de hidratação. */
const fmt = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "America/Sao_Paulo",
})
const fmtDia = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "America/Sao_Paulo" })

export function formatarData(iso: string) {
  return iso ? fmt.format(new Date(iso)) : ""
}

export function formatarDia(iso: string) {
  return iso ? fmtDia.format(new Date(iso)) : ""
}
