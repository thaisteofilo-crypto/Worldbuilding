import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"
import { COOKIE_ACESSO, ROTA_ACESSO, hashDaSenha, senhaDoSite, senhaUnica } from "@/lib/acesso"
import { isOffline } from "@/lib/offline"
import type { Database } from "@/lib/supabase/database.types"

/*
 * Proxy (SEG-02):
 * - Leitoras não passam por portão: todo texto publicado abre sem conta.
 * - /admin exige conta com profiles.role = 'admin' (decisão por getClaims(),
 *   nunca getSession()). A autora entra uma vez só, em /entrar.
 * - Quem tem sessão tem o token renovado aqui; a resposta que leva
 *   Set-Cookie nunca é cacheada em CDN.
 * - KORU_MANUTENCAO=1 (ou o banco fora) manda as leitoras para /manutencao,
 *   menos os textos em cache (LEITURA_CACHE), que seguem legíveis.
 * As rotas de API decidem acesso no próprio handler (requireAdmin()).
 */

const ROTA_MANUTENCAO = "/manutencao"

/*
 * HEU-02: os textos (livro, contos, bíblia, personagens) são estáticos/ISR e
 * saem do cache sem tocar o banco. Em manutenção, ou com o banco fora, eles
 * continuam abertos; o resto da leitura vai para /manutencao.
 */
const LEITURA_CACHE = /^\/(livro|contos|biblia|personagens)(\/|$)/

function bancoFora(error: unknown): boolean {
  if (!error || typeof error !== "object") return false
  const e = error as { name?: string; status?: number }
  return e.name === "AuthRetryableFetchError" || (typeof e.status === "number" && (e.status === 0 || e.status >= 500))
}

/*
 * Sonda do banco para a leitora sem sessão (que não passa pelo getClaims):
 * só em navegação de página fora dos textos em cache, com resultado guardado
 * por 30 s na instância para não somar uma ida ao banco por clique.
 */
let sonda: { ok: boolean; em: number } | null = null

async function bancoRespondendo(url: string, anon: string): Promise<boolean> {
  if (sonda && Date.now() - sonda.em < 30_000) return sonda.ok
  let ok = false
  try {
    const r = await fetch(`${url}/auth/v1/health`, { headers: { apikey: anon }, signal: AbortSignal.timeout(1500) })
    ok = r.status < 500
  } catch {
    ok = false
  }
  sonda = { ok, em: Date.now() }
  return ok
}

/*
 * Defesa em profundidade para a API: além do requireAdmin() de cada handler,
 * o proxy já barra quem não é admin em toda rota que muda dados ou chama IA
 * e nas leituras de dados do admin. Exceções públicas (justificadas em
 * scripts/test-authz.ts): chat público com limite e revalidação por segredo.
 * /api/e e /api/auth/* nem passam pelo proxy (matcher).
 */
const METODOS_MUTANTES = new Set(["POST", "PUT", "PATCH", "DELETE"])
const API_PUBLICA_MUTANTE = /^\/api\/(koru-chat|revalidate)\/?$/
const API_LEITURA_ADMIN = /^\/api\/(admin|analytics|documents|editor|projects|settings|tasks)(\/|$)/

function apiExigeAdmin(request: NextRequest): boolean {
  const { pathname } = request.nextUrl
  if (!pathname.startsWith("/api/")) return false
  if (METODOS_MUTANTES.has(request.method)) return !API_PUBLICA_MUTANTE.test(pathname)
  return API_LEITURA_ADMIN.test(pathname)
}

function negarApi(status: 401 | 403): NextResponse {
  const mensagem = status === 401 ? "Entre com a sua conta para continuar." : "Você não tem acesso a esta área."
  return semCache(NextResponse.json({ error: mensagem }, { status }))
}

function temCookieDeSessao(request: NextRequest): boolean {
  return request.cookies.getAll().some((c) => c.name.startsWith("sb-") && c.name.includes("-auth-token"))
}

function semCache(response: NextResponse): NextResponse {
  response.headers.set("Cache-Control", "private, no-store")
  return response
}

/*
 * Portão de senha (lib/acesso.ts): com KORU_SENHA_SITE definida, toda página
 * e toda API pedem o cookie de acesso; sem ele, página vai para /acesso e API
 * recebe 401. Roda antes de tudo, inclusive do modo offline. Exceção:
 * /api/revalidate, que o banco chama e que confere o próprio segredo.
 */
async function portaoDeSenha(request: NextRequest): Promise<NextResponse | null> {
  const senha = senhaDoSite()
  if (!senha) return null
  const { pathname, search } = request.nextUrl
  if (pathname === ROTA_ACESSO) return null
  // O banco (pg_net) chama /api/revalidate com o próprio segredo; a rota confere.
  if (pathname === "/api/revalidate") return null
  if (request.cookies.get(COOKIE_ACESSO)?.value === (await hashDaSenha(senha))) return null
  if (pathname.startsWith("/api/")) {
    return semCache(NextResponse.json({ error: "Acesso fechado." }, { status: 401 }))
  }
  const destino = new URL(ROTA_ACESSO, request.url)
  if (pathname !== "/") destino.searchParams.set("next", pathname + search)
  const resposta = semCache(NextResponse.redirect(destino))
  resposta.headers.set("X-Robots-Tag", "noindex, nofollow")
  return resposta
}

export async function proxy(request: NextRequest) {
  const barrado = await portaoDeSenha(request)
  if (barrado) return barrado

  // KORU_OFFLINE=1 (só em dev, nunca em produção): sem Supabase, libera
  // leitor e admin para verificar o conteúdo local. Ver lib/offline.ts.
  if (isOffline()) return NextResponse.next()

  const { pathname } = request.nextUrl
  const ehAdmin = pathname === "/admin" || pathname.startsWith("/admin/")
  const ehApi = pathname.startsWith("/api/")
  const apiAdmin = apiExigeAdmin(request)

  const ehLeituraCache = LEITURA_CACHE.test(pathname)

  if (process.env.KORU_MANUTENCAO === "1" && !ehAdmin && !ehApi && !ehLeituraCache && pathname !== ROTA_MANUTENCAO) {
    return NextResponse.redirect(new URL(ROTA_MANUTENCAO, request.url))
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !anon) {
    // Senha única: o portão acima já conferiu a senha, que vale também para o admin.
    if (senhaUnica()) return NextResponse.next()
    // Sem Supabase configurado: leitura segue; admin e escrita ficam fechados.
    if (apiAdmin) return negarApi(401)
    return ehAdmin ? NextResponse.redirect(new URL("/entrar", request.url)) : NextResponse.next()
  }

  const navegacaoLeitora =
    !ehAdmin && !ehApi && !ehLeituraCache && pathname !== ROTA_MANUTENCAO && request.method === "GET" &&
    (request.headers.get("accept") ?? "").includes("text/html")
  if (navegacaoLeitora && !temCookieDeSessao(request) && !(await bancoRespondendo(url, anon))) {
    return semCache(NextResponse.redirect(new URL(ROTA_MANUTENCAO, request.url)))
  }

  // Sem sessão: leitora segue; quem tenta área de admin para aqui.
  if (!temCookieDeSessao(request)) {
    if (apiAdmin) return negarApi(401)
    if (!ehAdmin) return NextResponse.next()
  }

  let response = NextResponse.next({ request })
  let cookiesMudaram = false

  const supabase = createServerClient<Database>(url, anon, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet) {
        cookiesMudaram = true
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
        response = NextResponse.next({ request })
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
      },
    },
  })

  let data: Awaited<ReturnType<typeof supabase.auth.getClaims>>["data"] = null
  let error: unknown = null
  try {
    ;({ data, error } = await supabase.auth.getClaims())
  } catch (falha) {
    error = falha
  }
  const sub = data?.claims?.sub

  // Banco fora: leitora fora dos textos em cache vai para /manutencao.
  if (bancoFora(error) && !ehAdmin && !ehApi && !ehLeituraCache && pathname !== ROTA_MANUTENCAO) {
    return semCache(NextResponse.redirect(new URL(ROTA_MANUTENCAO, request.url)))
  }

  if (apiAdmin) {
    if (error || typeof sub !== "string") return negarApi(401)
    const { data: perfil } = await supabase.from("profiles").select("role").eq("id", sub).maybeSingle()
    if (perfil?.role !== "admin") return negarApi(403)
    return cookiesMudaram ? semCache(response) : response
  }

  if (ehAdmin) {
    if (error || typeof sub !== "string") {
      const entrar = new URL("/entrar", request.url)
      entrar.searchParams.set("next", pathname)
      return semCache(NextResponse.redirect(entrar))
    }
    const { data: perfil, error: erroBanco } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", sub)
      .maybeSingle()
    if (erroBanco) return semCache(NextResponse.redirect(new URL(ROTA_MANUTENCAO, request.url)))
    if (perfil?.role !== "admin") return semCache(NextResponse.redirect(new URL("/", request.url)))
    return semCache(response)
  }

  return cookiesMudaram ? semCache(response) : response
}

export const config = {
  matcher: [
    // Fora do proxy: ingestão de eventos (lê o cookie sozinha), callback e
    // rotas de login, estáticos, áudio, mídia e arquivos do PWA.
    "/((?!api/e$|api/auth/|auth/callback|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|sw.js|manifest.webmanifest|.*\\.(?:png|jpg|jpeg|gif|svg|webp|avif|ico|mp4|webm|mp3|m4a|aac|ogg|opus|wav|vtt|json|txt|xml|woff|woff2|ttf|otf)$).*)",
  ],
}
