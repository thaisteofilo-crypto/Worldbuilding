import { NextResponse, type NextRequest } from "next/server"

import { BUCKET, LIMITE_ALT, PASTA_ARQUIVO, altsOffline, baseArquivo, ehUso, nomeAlt } from "@/app/admin/_lib/imagens"
import { chaveImagem, memoria } from "@/app/admin/_lib/memoria"
import type { UsoImagem } from "@/lib/contracts"
import { guardarImagemOffline, restaurarImagemOffline, tirarImagemOffline } from "@/lib/data/imagens-offline"
import { isOffline } from "@/lib/offline"
import { erroHumano, exigirAdmin } from "@/lib/production-guard"
import { revalidatePublicSite } from "@/lib/revalidate"
import { createAdminDb } from "@/lib/supabase/admin"

/*
 * Trocar, tirar e restaurar imagens (ADM-03, HEU-03). Só admin (SEG-02).
 * Nada é apagado: a imagem anterior vai para `.arquivo/` e volta com
 * "Desfazer". POST troca, DELETE tira (arquiva), PATCH restaura.
 */

const TIPOS = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"])
const LIMITE_MB = 10
const SEM_BANCO = "As imagens ainda não estão ligadas no servidor. Tente de novo mais tarde."

function chaveSegura(chave: unknown): chave is string {
  return typeof chave === "string" && /^[a-z0-9][a-z0-9-]{0,80}$/.test(chave)
}

async function atual(uso: UsoImagem, chave: string) {
  const admin = createAdminDb()
  const { data } = await admin.storage.from(BUCKET[uso]).list("", { limit: 1000 })
  const base = baseArquivo(uso, chave)
  return data?.find((f) => f.id && f.name.replace(/\.[^.]+$/, "") === base)?.name ?? null
}

async function arquivar(uso: UsoImagem, nome: string) {
  const admin = createAdminDb()
  const destino = `${PASTA_ARQUIVO}/${Date.now()}-${nome}`
  const { error } = await admin.storage.from(BUCKET[uso]).move(nome, destino)
  return error ? null : destino
}

export async function POST(req: NextRequest) {
  const negado = await exigirAdmin()
  if (negado) return negado

  const form = await req.formData().catch(() => null)
  const uso = String(form?.get("uso") ?? "")
  const chave = form?.get("chave")
  const arquivo = form?.get("arquivo")
  if (!ehUso(uso) || !chaveSegura(chave)) return erroHumano("Não reconheci esta imagem. Volte e escolha de novo.")
  if (!(arquivo instanceof File)) return erroHumano("Escolha uma imagem para enviar.")
  if (!TIPOS.has(arquivo.type)) return erroHumano("Use uma imagem JPG, PNG ou WebP.")
  if (arquivo.size > LIMITE_MB * 1024 * 1024) {
    return erroHumano(`A imagem passa de ${LIMITE_MB} MB. Diminua o tamanho e escolha de novo.`)
  }

  if (isOffline()) {
    const k = chaveImagem(uso, chave)
    const anterior = memoria().imagens.get(k)
    memoria().imagens.set(k, { nome: arquivo.name, arquivada: false, em: new Date().toISOString() })
    // Os bytes ficam na memória do servidor e o leitor os mostra (IDV-06, ponta a ponta sem banco).
    guardarImagemOffline(uso, chave, { tipo: arquivo.type, bytes: new Uint8Array(await arquivo.arrayBuffer()) })
    return NextResponse.json({ ok: true, arquivada: anterior && !anterior.arquivada ? `teste:${anterior.nome}` : null })
  }

  try {
    const anterior = await atual(uso, chave)
    const arquivada = anterior ? await arquivar(uso, anterior) : null
    const ext = (arquivo.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "")
    const nome = `${baseArquivo(uso, chave)}.${ext}`
    const admin = createAdminDb()
    const { error } = await admin.storage
      .from(BUCKET[uso])
      .upload(nome, new Uint8Array(await arquivo.arrayBuffer()), { contentType: arquivo.type, upsert: true })
    if (error) return erroHumano("Não deu para enviar a imagem. Tente de novo.", 502)
    if (uso === "personagem") {
      const url = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${BUCKET[uso]}/${nome}`
      await admin.from("characters").update({ image_url: url }).eq("slug", chave)
    }
    revalidatePublicSite()
    return NextResponse.json({ ok: true, arquivada })
  } catch {
    return erroHumano(SEM_BANCO, 503)
  }
}

export async function DELETE(req: NextRequest) {
  const negado = await exigirAdmin()
  if (negado) return negado
  const { uso, chave } = await req.json().catch(() => ({}))
  if (!ehUso(String(uso)) || !chaveSegura(chave)) return erroHumano("Não reconheci esta imagem. Volte e escolha de novo.")

  if (isOffline()) {
    const k = chaveImagem(uso, chave)
    const m = memoria().imagens.get(k)
    if (m) memoria().imagens.set(k, { ...m, arquivada: true })
    tirarImagemOffline(uso, chave)
    return NextResponse.json({ ok: true, arquivada: m ? `teste:${m.nome}` : null })
  }

  try {
    const nome = await atual(uso, chave)
    if (!nome) return NextResponse.json({ ok: true, arquivada: null })
    const arquivada = await arquivar(uso, nome)
    if (!arquivada) return erroHumano("Não deu para tirar a imagem. Tente de novo.", 502)
    revalidatePublicSite()
    return NextResponse.json({ ok: true, arquivada })
  } catch {
    return erroHumano(SEM_BANCO, 503)
  }
}

/** Desfazer: a imagem arquivada volta para o lugar (a atual, se houver, é arquivada). */
export async function PATCH(req: NextRequest) {
  const negado = await exigirAdmin()
  if (negado) return negado
  const { uso, chave, arquivada } = await req.json().catch(() => ({}))
  if (!ehUso(String(uso)) || !chaveSegura(chave)) return erroHumano("Não reconheci esta imagem. Volte e escolha de novo.")

  if (isOffline()) {
    const k = chaveImagem(uso, chave)
    if (typeof arquivada === "string" && arquivada.startsWith("teste:")) {
      memoria().imagens.set(k, { nome: arquivada.slice(6), arquivada: false, em: new Date().toISOString() })
    } else {
      memoria().imagens.delete(k)
    }
    restaurarImagemOffline(uso, chave)
    return NextResponse.json({ ok: true })
  }

  try {
    const agora = await atual(uso, chave)
    if (agora) await arquivar(uso, agora)
    if (typeof arquivada === "string" && arquivada.startsWith(`${PASTA_ARQUIVO}/`)) {
      const original = arquivada.slice(PASTA_ARQUIVO.length + 1).replace(/^\d+-/, "")
      const { error } = await createAdminDb().storage.from(BUCKET[uso as UsoImagem]).move(arquivada, original)
      if (error) return erroHumano("Não deu para desfazer. Tente de novo.", 502)
    }
    revalidatePublicSite()
    return NextResponse.json({ ok: true })
  } catch {
    return erroHumano(SEM_BANCO, 503)
  }
}

/** Texto alternativo de um espaço de imagem `slot-*` (IDV-06). */
export async function PUT(req: NextRequest) {
  const negado = await exigirAdmin()
  if (negado) return negado
  const { uso, chave, alt } = await req.json().catch(() => ({}))
  if (uso !== "home" || !chaveSegura(chave) || !chave.startsWith("slot-")) {
    return erroHumano("Não reconheci este espaço de imagem. Volte e escolha de novo.")
  }
  const texto = typeof alt === "string" ? alt.replace(/\s+/g, " ").trim() : ""
  if (texto.length > LIMITE_ALT) return erroHumano(`Use até ${LIMITE_ALT} caracteres na descrição.`)

  if (isOffline()) {
    altsOffline().set(chave, texto)
    return NextResponse.json({ ok: true, alt: texto })
  }
  try {
    const { error } = await createAdminDb()
      .storage.from(BUCKET.home)
      .upload(nomeAlt(chave), new TextEncoder().encode(texto), { contentType: "text/plain; charset=utf-8", upsert: true })
    if (error) return erroHumano("Não deu para salvar a descrição. Tente de novo.", 502)
    revalidatePublicSite()
    return NextResponse.json({ ok: true, alt: texto })
  } catch {
    return erroHumano(SEM_BANCO, 503)
  }
}
