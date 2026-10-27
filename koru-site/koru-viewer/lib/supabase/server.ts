import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { isOffline } from '@/lib/offline'
import { createOfflineClient } from './offline'

export async function createClient() {
  // KORU_OFFLINE=1 (só em dev): sem rede, sessão vazia.
  if (isOffline()) return createOfflineClient() as ReturnType<typeof createServerClient>
  const cookieStore = await cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {}
        },
      },
    }
  )
}
