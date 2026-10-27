import { createBrowserClient } from '@supabase/ssr'
import { createOfflineClient } from './offline'

export function createClient() {
  // No navegador KORU_OFFLINE não é visível; em dev sem chaves (modo offline)
  // devolve o cliente vazio em vez de quebrar a tela.
  if (process.env.NODE_ENV !== 'production' && !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return createOfflineClient() as ReturnType<typeof createBrowserClient>
  }
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
