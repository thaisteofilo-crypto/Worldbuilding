import type { Metadata, Viewport } from "next"

import "./globals.css"
import { lerConfigSite } from "@/lib/config-site"
import { familiaNewsreader, fontVariables, serifInicial } from "@/lib/fonts"
import { HEX } from "@/lib/social/cores"
import { cn } from "@/lib/utils"
import { ToasterTardio } from "@/components/ui/toaster-tardio"
import { FonteLeituraTardia } from "@/components/ui/fonte-leitura-tardia"
import { CHAVE_FONTE_LEITURA } from "@/components/ui/fonte-leitura-chave"

// IDV-06: quem já baixou a Newsreader (marca gravada por FonteLeituraTardia)
// pinta com ela desde o primeiro quadro; a face é "optional", então nunca troca.
const SCRIPT_FONTE = `try{if(localStorage.getItem(${JSON.stringify(CHAVE_FONTE_LEITURA)}))document.documentElement.style.setProperty("--font-newsreader","var(--font-newsreader-arquivo)")}catch(e){}`

function siteUrl(): URL {
  if (process.env.NEXT_PUBLIC_SITE_URL) return new URL(process.env.NEXT_PUBLIC_SITE_URL)
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return new URL(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`)
  return new URL("http://localhost:3000")
}

// ADM-06: o título do site vem de Arquivo → Configurações (lib/config-site, com cache por etiqueta).
export async function generateMetadata(): Promise<Metadata> {
  const { titulo } = await lerConfigSite()
  return {
    metadataBase: siteUrl(),
    title: { default: titulo, template: `%s · ${titulo}` },
    description: "Um mundo cuja física é baseada em memória.",
    openGraph: {
      title: titulo,
      description: "Um mundo cuja física é baseada em memória.",
      type: "website",
      locale: "pt_BR",
      siteName: titulo,
    },
    twitter: {
      card: "summary_large_image",
      title: titulo,
      description: "Um mundo cuja física é baseada em memória.",
    },
  }
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  // Exceção comentada de IDV-01: a meta theme-color não aceita var(); é o
  // mesmo valor de --color-paper em app/globals.css.
  themeColor: HEX.paper, // meta não lê var(); HEX espelha --color-paper
  colorScheme: "light",
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="pt-BR"
      className={cn(fontVariables)}
      // PERF-02: Newsreader só depois do load (lib/fonts.ts, FonteLeituraTardia).
      style={{ "--font-newsreader": serifInicial } as React.CSSProperties}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_FONTE }} />
      </head>
      <body className="bg-paper font-sans text-ink">
        <noscript>
          <style>{":root{--font-newsreader:var(--font-newsreader-arquivo)!important}"}</style>
        </noscript>
        {children}
        <ToasterTardio />
        <FonteLeituraTardia familia={familiaNewsreader} fallback={serifInicial} />
      </body>
    </html>
  )
}
