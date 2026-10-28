import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { AdminShell } from './_shell'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Modo sem banco (KORU_OFFLINE=1): só em desenvolvimento, para testar o painel.
  if (process.env.KORU_OFFLINE === '1' && process.env.NODE_ENV !== 'production') {
    return <AdminShell>{children}</AdminShell>
  }

  const cookieStore = await cookies()
  const token = process.env.ADMIN_TOKEN
  if (!token) {
    redirect('/admin/login')
  }
  const adminCookie = cookieStore.get('koru-admin')

  if (adminCookie?.value !== token) {
    redirect('/admin/login')
  }

  return <AdminShell>{children}</AdminShell>
}
