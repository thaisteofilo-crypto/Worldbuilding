import { AbasSite } from "@/components/admin/abas-site"
import { listarConversas } from "../../_lib/conversas"

/*
 * "Site" (R6, antigo Arquivo; ADM-12, HIE-03): um só lugar para o que a
 * leitora vê além dos textos. Título, uma frase e 4 abas, sempre no mesmo
 * lugar: Imagens (banners, capas e retratos), Textos, Perguntas (com o
 * contador das que esperam aprovação) e Contas (quem criou conta).
 */
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const conversas = await listarConversas().catch(() => [])
  const esperando = conversas.filter((c) => c.oculta).length
  return (
    <div className="flex flex-col gap-8 md:gap-12">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <h1 className="font-display text-title font-light md:text-title-lg">Site</h1>
          <p className="max-w-[56ch] text-ui">O que a leitora vê além dos textos: as imagens, as frases do site e as perguntas ao mundo. E quem criou conta.</p>
        </div>
        <AbasSite esperando={esperando} />
      </div>
      {children}
    </div>
  )
}
