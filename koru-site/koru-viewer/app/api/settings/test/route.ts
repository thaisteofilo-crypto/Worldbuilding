import Anthropic from '@anthropic-ai/sdk'
import { NextResponse } from 'next/server'
import { exigirAdmin } from '@/lib/production-guard'
import { chaveIa } from '@/lib/ia/chave'

export async function POST() {
  const negado = await exigirAdmin()
  if (negado) return negado
  const key = chaveIa()
  if (!key) return NextResponse.json({ ok: false, error: 'A senha da IA não está configurada. Cole a senha em Configurações e teste de novo.' })

  try {
    const client = new Anthropic({ apiKey: key })
    await client.messages.create({
      model: 'claude-haiku-4-5-20250307',
      max_tokens: 1,
      messages: [{ role: 'user', content: 'ok' }],
    })
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ ok: false, error: 'A IA não respondeu. Confira a senha e teste de novo.' })
  }
}
