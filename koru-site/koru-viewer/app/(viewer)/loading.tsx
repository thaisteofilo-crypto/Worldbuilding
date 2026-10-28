import { SkeletonLeitura } from "@/components/ui/skeletons"

/* Fallback do leitor (HEU-02): rotas sem loading próprio. */
export default function Carregando() {
  return <SkeletonLeitura rotulo="Carregando" />
}
