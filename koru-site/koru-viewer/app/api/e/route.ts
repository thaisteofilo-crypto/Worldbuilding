import { createHash } from "node:crypto"
import { NextRequest, NextResponse } from "next/server"
import { isOffline } from "@/lib/offline"
import { createAdminDb, supabaseConfigurado } from "@/lib/supabase/admin"
import { getUserId } from "@/lib/supabase/server"

/*
 * Ingestão de eventos (ANL-01) e relatórios de CSP (SEG-03).
 * Valida, identifica a leitora (conta ou hash diário) e grava por RPC
 * ingest_events (deduplica por event_id, respeita o opt-out).
 * Nunca grava IP nem user agent: só país, tipo de aparelho e família do
 * navegador (ANL-02). IP e user agent entram só no hash diário, em memória.
 */

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const MAX_BYTES = 64 * 1024
const MAX_EVENTOS = 100

interface EventoRecebido {
  event_id?: unknown
  nome?: unknown
  slug?: unknown
  em?: unknown
  props?: unknown
}

function aparelho(ua: string): "mobile" | "tablet" | "desktop" {
  if (/iPad|Tablet|PlayBook|Silk|Android(?!.*Mobile)/i.test(ua)) return "tablet"
  if (/Mobi|iPhone|iPod|Android/i.test(ua)) return "mobile"
  return "desktop"
}

function navegador(ua: string): string {
  if (/Edg\//.test(ua)) return "edge"
  if (/SamsungBrowser/.test(ua)) return "samsung"
  if (/Firefox|FxiOS/.test(ua)) return "firefox"
  if (/Chrome|CriOS|Chromium/.test(ua)) return "chrome"
  if (/Safari/.test(ua)) return "safari"
  return "outro"
}

const texto = (v: unknown, max: number) => (typeof v === "string" && v ? v.slice(0, max) : null)

/* ─── Modo offline (dev): guarda em memória para os testes e2e ─────── */
const memoria = {
  ids: new Set<string>(),
  contagem: {} as Record<string, number>,
  // Por sessão: testes paralelos no mesmo servidor não se misturam.
  porSessao: new Map<string, Record<string, number>>(),
  csp: 0,
}

function registrarOffline(eventos: EventoRecebido[], sessao?: string): number {
  let n = 0
  for (const e of eventos) {
    const id = String(e.event_id)
    if (memoria.ids.has(id)) continue
    memoria.ids.add(id)
    const nome = String(e.nome)
    memoria.contagem[nome] = (memoria.contagem[nome] ?? 0) + 1
    if (sessao) {
      const c = memoria.porSessao.get(sessao) ?? {}
      c[nome] = (c[nome] ?? 0) + 1
      const porSlug = `${nome}@${String(e.slug ?? "")}`
      c[porSlug] = (c[porSlug] ?? 0) + 1
      memoria.porSessao.set(sessao, c)
    }
    n++
  }
  return n
}

/** Só em dev offline: contagens recebidas, para os testes de ANL-01. */
export async function GET(req: NextRequest) {
  if (!isOffline()) return new NextResponse(null, { status: 404 })
  const sessao = req.nextUrl.searchParams.get("sessao")
  if (sessao) return NextResponse.json(memoria.porSessao.get(sessao) ?? {})
  return NextResponse.json({ ...memoria.contagem, _csp: memoria.csp, _total: memoria.ids.size })
}

/** Só em dev offline: zera a memória entre testes. */
export async function DELETE() {
  if (!isOffline()) return new NextResponse(null, { status: 404 })
  memoria.ids.clear()
  memoria.contagem = {}
  memoria.porSessao.clear()
  memoria.csp = 0
  return new NextResponse(null, { status: 204 })
}

async function relatorioCsp(req: NextRequest, bruto: string) {
  let detalhe = "violação de CSP"
  try {
    const json = JSON.parse(bruto)
    const r = Array.isArray(json) ? json[0]?.body : json["csp-report"] ?? json
    const diretiva = r?.effectiveDirective ?? r?.["effective-directive"] ?? r?.["violated-directive"] ?? "?"
    const bloqueado = r?.blockedURL ?? r?.["blocked-uri"] ?? "?"
    let host = String(bloqueado)
    try {
      host = new URL(host).host || host
    } catch {}
    detalhe = `${diretiva} bloqueou ${host} em ${new URL(req.url).host}`
  } catch {}
  if (isOffline()) {
    memoria.csp++
    console.warn("[csp]", detalhe)
    return new NextResponse(null, { status: 204 })
  }
  try {
    const db = createAdminDb()
    const chave = "csp:" + createHash("sha256").update(req.headers.get("x-forwarded-for") ?? "").digest("hex").slice(0, 16)
    const { data: cabe } = await db.rpc("consumir_limite", { p_chave: chave, p_max: 30, p_janela_segundos: 3600 })
    if (cabe) await db.rpc("registrar_falha", { p_tipo: "csp", p_detalhe: detalhe })
  } catch {}
  return new NextResponse(null, { status: 204 })
}

export async function POST(req: NextRequest) {
  const tamanho = Number(req.headers.get("content-length") ?? 0)
  if (tamanho > MAX_BYTES) return NextResponse.json({ error: "lote grande demais" }, { status: 413 })

  const bruto = await req.text()
  if (bruto.length > MAX_BYTES) return NextResponse.json({ error: "lote grande demais" }, { status: 413 })

  const tipo = req.headers.get("content-type") ?? ""
  if (req.nextUrl.searchParams.has("csp") || tipo.includes("csp-report") || tipo.includes("reports+json")) {
    return relatorioCsp(req, bruto)
  }

  let corpo: { sessao?: unknown; eventos?: unknown }
  try {
    corpo = JSON.parse(bruto)
  } catch {
    return NextResponse.json({ error: "formato inválido" }, { status: 400 })
  }

  const sessao = typeof corpo.sessao === "string" && UUID.test(corpo.sessao) ? corpo.sessao : null
  const eventos = Array.isArray(corpo.eventos) ? (corpo.eventos as EventoRecebido[]) : null
  if (!sessao || !eventos || eventos.length === 0) {
    return NextResponse.json({ error: "formato inválido" }, { status: 400 })
  }
  if (eventos.length > MAX_EVENTOS) return NextResponse.json({ error: "lote grande demais" }, { status: 413 })

  const validos = eventos.filter((e) => typeof e?.event_id === "string" && UUID.test(e.event_id) && typeof e.nome === "string")

  if (isOffline()) {
    return NextResponse.json({ aceitos: registrarOffline(validos, sessao) }, { status: 202 })
  }
  // Sem banco configurado (preview, CI): aceita e descarta, sem erro para a leitora.
  if (!supabaseConfigurado()) return new NextResponse(null, { status: 204 })

  const ua = req.headers.get("user-agent") ?? ""
  const userId = await getUserId()

  // Visitante sem conta: hash diário (salt do dia + rede + navegador + host).
  let visitante: string | null = null
  const db = createAdminDb()
  if (!userId) {
    const { data: salt } = await db.rpc("salt_do_dia")
    const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim()
    visitante = createHash("sha256")
      .update(`${salt ?? ""}|${req.nextUrl.host}|${ip}|${ua}`)
      .digest("hex")
  }

  // Origem da sessão: a page_viewed que abriu a visita.
  const entrada = validos.find((e) => e.nome === "page_viewed")
  const p = (entrada?.props ?? {}) as Record<string, unknown>

  const { data, error } = await db.rpc("ingest_events", {
    p_sessao: {
      id: sessao,
      user_id: userId ?? "",
      visitante: visitante ?? "",
      entrada: texto(p.path, 300),
      referrer_host: texto(p.referrerHost, 200),
      utm_source: texto(p.utmSource, 100),
      utm_medium: texto(p.utmMedium, 100),
      utm_campaign: texto(p.utmCampaign, 100),
      pais: (req.headers.get("x-vercel-ip-country") ?? "").toUpperCase().slice(0, 2) || null,
      aparelho: aparelho(ua),
      navegador: navegador(ua),
    },
    p_eventos: validos.map((e) => ({
      event_id: e.event_id as string,
      nome: e.nome as string,
      slug: texto(e.slug, 120),
      em: typeof e.em === "string" && !Number.isNaN(Date.parse(e.em)) ? e.em.slice(0, 40) : null,
      props: e.props && typeof e.props === "object" ? (e.props as Record<string, string | number | boolean | null>) : {},
    })),
  })

  if (error) {
    await db.rpc("registrar_falha", { p_tipo: "ingestao", p_detalhe: error.message }).then(
      () => undefined,
      () => undefined
    )
    // 503: o cliente guarda o lote e reenvia depois.
    return NextResponse.json({ error: "indisponível" }, { status: 503 })
  }
  return NextResponse.json({ aceitos: data ?? 0 }, { status: 202 })
}
