/*
 * Cliente Supabase falso para KORU_OFFLINE=1 (ver lib/offline.ts).
 *
 * Toda cadeia de query (`from().select().eq().order()...`) resolve para
 * `{ data: null, error }`; auth devolve sessão vazia; storage devolve listas
 * vazias. Assim as telas caem nos seus fallbacks locais sem rede.
 */

const OFFLINE_ERROR = { message: "Modo offline: Supabase desligado", code: "KORU_OFFLINE" }
const vazio = { data: null, error: OFFLINE_ERROR, count: null, status: 503, statusText: "offline" }

/** Proxy encadeável e "thenable": qualquer método devolve o próprio proxy. */
function cadeia(): unknown {
  const alvo = function () {} as unknown as object
  const handler: ProxyHandler<object> = {
    get(_t, prop) {
      if (prop === "then") {
        return (resolve: (v: unknown) => unknown) => resolve(vazio)
      }
      if (prop === "data") return null
      if (prop === "error") return OFFLINE_ERROR
      return proxy
    },
    apply() {
      return proxy
    },
  }
  const proxy: unknown = new Proxy(alvo, handler)
  return proxy
}

const auth = {
  getUser: async () => ({ data: { user: null }, error: null }),
  getSession: async () => ({ data: { session: null }, error: null }),
  getClaims: async () => ({ data: null, error: null }),
  signOut: async () => ({ error: null }),
  signInWithPassword: async () => ({ data: { user: null, session: null }, error: OFFLINE_ERROR }),
  signInWithOAuth: async () => ({ data: { url: null, provider: null }, error: OFFLINE_ERROR }),
  signUp: async () => ({ data: { user: null, session: null }, error: OFFLINE_ERROR }),
  exchangeCodeForSession: async () => ({ data: { user: null, session: null }, error: OFFLINE_ERROR }),
  onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
}

const bucket = {
  list: async () => ({ data: [], error: null }),
  upload: async () => ({ data: null, error: OFFLINE_ERROR }),
  remove: async () => ({ data: null, error: OFFLINE_ERROR }),
  download: async () => ({ data: null, error: OFFLINE_ERROR }),
  createSignedUrl: async () => ({ data: null, error: OFFLINE_ERROR }),
  createSignedUploadUrl: async () => ({ data: null, error: OFFLINE_ERROR }),
  getPublicUrl: () => ({ data: { publicUrl: "" } }),
}

/**
 * Cliente falso com a forma mínima usada pelo app. Tipado como `any` de
 * propósito: substitui o SupabaseClient real só em desenvolvimento.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function createOfflineClient(): any {
  return {
    from: () => cadeia(),
    rpc: () => cadeia(),
    schema: () => ({ from: () => cadeia(), rpc: () => cadeia() }),
    auth,
    storage: {
      from: () => bucket,
      listBuckets: async () => ({ data: [], error: null }),
      createBucket: async () => ({ data: null, error: OFFLINE_ERROR }),
    },
    channel: () => ({ on: () => ({ subscribe: () => ({}) }), subscribe: () => ({}) }),
    removeChannel: async () => "ok",
  }
}
