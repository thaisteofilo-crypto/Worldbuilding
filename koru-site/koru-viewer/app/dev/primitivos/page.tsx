import { notFound } from "next/navigation"
import type { Metadata } from "next"

import { Primitivos } from "./primitivos"

/*
 * Vitrine dos primitivos da P0 (storybook mínimo). Só existe em
 * desenvolvimento; em produção devolve 404. Fotografada em 390 e 1440 por
 * tests/e2e/_helpers/primitivos.spec.ts.
 */

export const metadata: Metadata = { title: "Primitivos", robots: { index: false } }

export default function PrimitivosPage() {
  if (process.env.NODE_ENV === "production") notFound()
  return <Primitivos />
}
