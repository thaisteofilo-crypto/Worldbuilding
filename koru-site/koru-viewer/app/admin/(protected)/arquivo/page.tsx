import { redirect } from "next/navigation"

/*
 * "Site" no menu do admin abre a primeira aba, Imagens (R6: PAR-04, HIE-03).
 * O menu leva à seção; a aba é a página. Assim os dois nunca apontam para o
 * mesmo endereço ao mesmo tempo e a aba Imagens abre no topo, com o título.
 */
export default function SitePage() {
  redirect("/admin/arquivo/imagens")
}
