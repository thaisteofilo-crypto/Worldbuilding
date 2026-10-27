import { createClient } from '@supabase/supabase-js'
import { isOffline } from '@/lib/offline'
import { createOfflineClient } from './offline'

export function createAdminClient() {
  // KORU_OFFLINE=1 (só em dev): sem rede, dados vazios.
  if (isOffline()) return createOfflineClient() as ReturnType<typeof createClient>
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}
