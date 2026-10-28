import { SiteHeader } from "@/components/nav/site-header"
import { SkeletonEntrar } from "@/components/ui/skeletons"

/* /entrar não tem layout próprio: o cabeçalho entra aqui para não saltar (HEU-02). */
export default function Carregando() {
  return (
    <>
      <SiteHeader modo="padrao" />
      <main id="conteudo" tabIndex={-1}>
        <SkeletonEntrar />
      </main>
    </>
  )
}
