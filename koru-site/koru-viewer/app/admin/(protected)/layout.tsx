import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { AdminShell } from './_shell'
import { isOffline } from '@/lib/offline'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // KORU_OFFLINE=1 (só em dev): admin aberto para verificação local.
  if (isOffline()) return <AdminShell>{children}</AdminShell>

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
