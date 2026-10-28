import type { Metadata, Viewport } from "next"

import "./globals.css"
import { fontVariables } from "@/lib/fonts"
import { HEX } from "@/lib/social/cores"
import { cn } from "@/lib/utils"
import { ToasterTardio } from "@/components/ui/toaster-tardio"

function siteUrl(): URL {
  if (process.env.NEXT_PUBLIC_SITE_URL) return new URL(process.env.NEXT_PUBLIC_SITE_URL)
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return new URL(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`)
  return new URL("http://localhost:3000")
}

export const metadata: Metadata = {
  metadataBase: siteUrl(),
  title: { default: "Korú", template: "%s · Korú" },
  description: "Um mundo cuja física é baseada em memória.",
  openGraph: {
    title: "Korú",
    description: "Um mundo cuja física é baseada em memória.",
    type: "website",
    locale: "pt_BR",
    siteName: "Korú",
  },
  twitter: {
    card: "summary_large_image",
    title: "Korú",
    description: "Um mundo cuja física é baseada em memória.",
  },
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
    <html lang="pt-BR" className={cn(fontVariables)}>
      <body className="bg-paper font-sans text-ink">
        {children}
        <ToasterTardio />
      </body>
    </html>
  )
}
