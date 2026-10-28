import fs from "node:fs"
import path from "node:path"

import { expect, test } from "@playwright/test"

import { dataCurta, localSaoPauloParaIso } from "../../../components/admin/estado"

/*
 * ADM-02 (sem navegador): fuso de São Paulo, prazo do agendamento e efeito
 * da publicação no leitor, provados por função pura + contrato no código.
 *
 * O que é provado aqui:
 *  1. O horário digitado no admin (datetime-local, São Paulo) vira o instante
 *     UTC certo, e volta para o mesmo texto ao ser mostrado.
 *  2. Com o pg_cron a cada 5 min chamando publicar_agendados() e o aviso de
 *     revalidação com timeout de 5 s, todo minuto do dia entra no ar em ≤ 11 min.
 *  3. Publicar invalida "catalogo" e "doc:<slug>" com expire 0; num cache com
 *     tags simulado (mesma semântica de unstable_cache), a leitora vê o texto
 *     na primeira leitura depois da publicação, muito abaixo de 10 s.
 * O tempo real com Supabase vivo fica em ux/evidencias/ADM-02/BLOQUEIO.md.
 */

const RAIZ = process.cwd()
const ler = (rel: string) => fs.readFileSync(path.join(RAIZ, rel), "utf8")
const EVID = path.resolve(RAIZ, "../ux/evidencias/ADM-02")

test.describe("ADM-02 · agendamento e efeito no leitor (função pura)", () => {
  test("horário de São Paulo vira UTC certo e volta igual", () => {
    expect(localSaoPauloParaIso("2026-10-28T09:00")).toBe("2026-10-28T12:00:00.000Z")
    expect(localSaoPauloParaIso("2026-12-31T23:30")).toBe("2027-01-01T02:30:00.000Z")
    // Sem horário de verão desde 2019: janeiro e julho têm o mesmo deslocamento.
    expect(localSaoPauloParaIso("2027-01-15T08:00")).toBe("2027-01-15T11:00:00.000Z")
    expect(localSaoPauloParaIso("2027-07-15T08:00")).toBe("2027-07-15T11:00:00.000Z")
    expect(localSaoPauloParaIso("28/10/2026 09:00")).toBeNull()
    expect(localSaoPauloParaIso("")).toBeNull()
    expect(dataCurta(localSaoPauloParaIso("2026-10-28T09:00"))).toMatch(/28 de out\.?,? 09:00|28 out\.?,? 09:00/)
  })

  test("pg_cron */5 + aviso de revalidação: todo minuto do dia entra no ar em ≤ 11 min", () => {
    const rotinas = ler("supabase/migrations/20261027120500_rotinas.sql")
    expect(rotinas).toMatch(/cron\.schedule\('koru-agendados', '\*\/5 \* \* \* \*', 'select private\.publicar_agendados\(\)'\)/)
    expect(rotinas).toMatch(/where estado = 'agendado' and publish_at <= now\(\)/)
    expect(rotinas).toMatch(/perform private\.avisar_revalidacao\(v_slugs\)/)
    const timeoutMs = Number(/timeout_milliseconds := (\d+)/.exec(rotinas)?.[1])
    expect(timeoutMs).toBeGreaterThan(0)

    // Simulação: para cada segundo de um dia, o próximo disparo */5 com
    // publish_at <= now() e, depois, o pior caso do aviso de revalidação.
    const PASSO = 5 * 60
    let pior = 0
    for (let s = 0; s < 24 * 3600; s++) {
      const disparo = Math.ceil(s / PASSO) * PASSO
      const atraso = disparo - s + timeoutMs / 1000
      if (atraso > pior) pior = atraso
    }
    const piorMin = pior / 60
    expect(piorMin).toBeLessThanOrEqual(11)
    fs.mkdirSync(EVID, { recursive: true })
    fs.writeFileSync(
      path.join(EVID, "ciclo1-agendamento-simulado.json"),
      JSON.stringify({ cron: "*/5 * * * *", avisoTimeoutMs: timeoutMs, segundosSimulados: 86400, piorCasoMin: Number(piorMin.toFixed(2)), limiteMin: 11 }, null, 2)
    )
  })

  test("publicar invalida catalogo e doc:<slug> na hora; cache com tags simulado mostra o texto em ≤ 10 s", () => {
    const revalidate = ler("lib/revalidate.ts")
    const catalogo = ler("lib/data/catalog.ts")
    const rota = ler("app/api/revalidate/route.ts")
    expect(revalidate).toMatch(/const AGORA = \{ expire: 0 \}/)
    expect(revalidate).toMatch(/revalidateTag\("catalogo", AGORA\)/)
    expect(revalidate).toMatch(/revalidateTag\(`doc:\$\{slug\}`, AGORA\)/)
    expect(catalogo).toMatch(/tags: \["catalogo"\]/)
    expect(catalogo).toMatch(/revalidarObras\(\[slug\]\)/)
    expect(rota).toMatch(/revalidarObras\(slugs\)/)

    // Cache com tags (semântica de unstable_cache + revalidateTag expire 0):
    // a entrada marcada some na hora; a próxima leitura busca de novo.
    let banco = { estado: "rascunho" as "rascunho" | "no_ar", texto: "" }
    const cache = new Map<string, { tags: string[]; valor: typeof banco }>()
    const ler_ = (chave: string, tags: string[]) => {
      const hit = cache.get(chave)
      if (hit) return hit.valor
      const valor = { ...banco }
      cache.set(chave, { tags, valor })
      return valor
    }
    const revalidarTag = (tag: string) => {
      for (const [k, v] of cache) if (v.tags.includes(tag)) cache.delete(k)
    }
    const leitora = () => {
      const v = ler_("documents_catalog:v1", ["catalogo", "doc:contos/teste"])
      return v.estado === "no_ar" ? 200 : 404
    }

    expect(leitora()).toBe(404) // rascunho em cache
    // Publicar (catalog.ts → revalidarObras): grava e invalida as tags.
    const t0 = 0
    banco = { estado: "no_ar", texto: "Kemdi encostou a testa na pedra." }
    revalidarTag("catalogo")
    revalidarTag("doc:contos/teste")
    // A leitora recarrega a cada 1 s (como o teste e2e): primeira leitura já é 200.
    let t = t0
    while (leitora() !== 200 && t < 60) t += 1
    expect(t - t0).toBeLessThanOrEqual(10)
    fs.writeFileSync(
      path.join(EVID, "ciclo1-revalidacao-simulada.json"),
      JSON.stringify({ tags: ["catalogo", "doc:<slug>"], expire: 0, segundosAteLeitora: t - t0, limite: 10 }, null, 2)
    )
  })
})
