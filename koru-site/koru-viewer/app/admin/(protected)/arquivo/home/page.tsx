import { permanentRedirect } from "next/navigation"

/* Os textos da home passaram para Configurações (ADM-01: uma tela para a home; ADM-06: configurações numa página). */
export default function TextosHomeAntigo() {
  permanentRedirect("/admin/arquivo/configuracoes?abrir=abertura")
}
