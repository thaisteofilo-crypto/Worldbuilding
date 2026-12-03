import { permanentRedirect } from "next/navigation"

/* Os textos da home ficam em Site → Textos do site (R6). */
export default function TextosHomeAntigo() {
  permanentRedirect("/admin/arquivo/configuracoes?abrir=abertura")
}
