import { redirect } from 'next/navigation'

// "Documentos" virou "Textos" (ADM-06).
export default function DocumentoAntigo() {
  redirect('/admin/escrever')
}
