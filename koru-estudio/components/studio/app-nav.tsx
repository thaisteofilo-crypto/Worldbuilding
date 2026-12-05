import { listAcervo, listPastas } from "@/lib/koru"
import { NavView } from "./nav"

export function AppNav() {
  return (
    <NavView
      pastas={listPastas().map(({ slug, numero, nome, arquivos }) => ({ slug, numero, nome, arquivos }))}
      acervo={listAcervo().map(({ slug, titulo }) => ({ slug, titulo }))}
    />
  )
}
