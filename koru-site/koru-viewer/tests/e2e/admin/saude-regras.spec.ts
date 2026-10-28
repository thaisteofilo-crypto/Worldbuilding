import { expect, test } from "@playwright/test"

import { KEEPALIVE_MAX_H, diagnosticar } from "../../../lib/data/saude-regras"

/*
 * ADM-04: "0 falsos alarmes em 7 dias" provado por simulação, já que 7 dias
 * reais de preview não cabem num teste. O keep-alive roda 1x/dia (GitHub
 * Action, que pode atrasar); a linha é lida a cada 5 min durante 7 dias.
 */

const H = 3600_000
const saudavel = { falhas_audio: 0, falhas_ingestao: 0, violacoes_csp: 0, falhas_ia: 0, agendados_atrasados: 0 }

test.beforeEach(({}, info) => {
  test.skip(info.project.name !== "chromium-390", "regra pura: roda num projeto só")
})

test("7 dias saudáveis lidos a cada 5 min: 0 falsos alarmes, mesmo com atraso de até 2 h do agendador", () => {
  const inicio = Date.parse("2026-10-01T09:00:00Z")
  // Keep-alive diário às 09:00 UTC com atraso pseudoaleatório de 0 a 120 min.
  const execucoes = Array.from({ length: 9 }, (_, d) => inicio + (d - 1) * 24 * H + ((d * 37) % 121) * 60_000)
  let leituras = 0
  let alarmes = 0
  for (let t = inicio; t < inicio + 7 * 24 * H; t += 5 * 60_000) {
    const ultimo = Math.max(...execucoes.filter((e) => e <= t))
    const p = diagnosticar({ ...saudavel, ultimo_keepalive: new Date(ultimo).toISOString() }, t, true)
    leituras++
    if (p.length) alarmes++
  }
  console.log(`ADM-04 simulação 7 dias: ${leituras} leituras, ${alarmes} falsos alarmes (limite ${KEEPALIVE_MAX_H} h)`)
  expect(leituras).toBe(2016)
  expect(alarmes).toBe(0)
})

test("janela de tolerância: 25h59 não alerta; 26h01 alerta; keep-alive ausente alerta", () => {
  const agora = Date.parse("2026-10-28T12:00:00Z")
  const ha = (h: number) => new Date(agora - h * H).toISOString()
  expect(diagnosticar({ ...saudavel, ultimo_keepalive: ha(25 + 59 / 60) }, agora, true)).toEqual([])
  expect(diagnosticar({ ...saudavel, ultimo_keepalive: ha(26 + 1 / 60) }, agora, true)).toEqual(["keepalive_atrasado"])
  expect(diagnosticar({ ...saudavel, ultimo_keepalive: null }, agora, true)).toEqual(["keepalive_atrasado"])
})

test("cada falha real vira exatamente o seu problema (sem efeito colateral)", () => {
  const agora = Date.parse("2026-10-28T12:00:00Z")
  const ok = { ...saudavel, ultimo_keepalive: new Date(agora - H).toISOString() }
  expect(diagnosticar(ok, agora, true)).toEqual([])
  expect(diagnosticar({ ...ok, falhas_audio: 1 }, agora, true)).toEqual(["falha_audio"])
  expect(diagnosticar({ ...ok, agendados_atrasados: 1 }, agora, true)).toEqual(["agendamento_atrasado"])
  expect(diagnosticar({ ...ok, violacoes_csp: 2 }, agora, true)).toEqual(["violacao_csp"])
  expect(diagnosticar(ok, agora, false)).toEqual(["falha_ia"])
})
