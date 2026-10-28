import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'
import { blockInProduction, erroHumano, exigirAdmin } from '@/lib/production-guard'
import { iaLigada } from '@/lib/ia/chave'

export const runtime = 'nodejs'

const ENV_FILE = path.resolve(process.cwd(), '.env.local')

// Cache the .env.local presence check. POST invalidates it on save.
const ENV_CHECK_TTL = 30 * 1000
let envCheckCache: { fileHasKey: boolean; timestamp: number } | null = null
// Linha anterior da chave, para o "Desfazer" do aviso (ADM-06). null = não havia.
let linhaAnterior: string | null | undefined

function checkEnvFileForKey(): boolean {
  const now = Date.now()
  if (envCheckCache && now - envCheckCache.timestamp < ENV_CHECK_TTL) {
    return envCheckCache.fileHasKey
  }
  let fileHasKey = false
  if (fs.existsSync(ENV_FILE)) {
    const content = fs.readFileSync(ENV_FILE, 'utf-8')
    fileHasKey = content.includes('ANTHROPIC_API_KEY=')
  }
  envCheckCache = { fileHasKey, timestamp: now }
  return fileHasKey
}

export async function GET() {
  const negado = await exigirAdmin()
  if (negado) return negado
  try {
    const hasKey = iaLigada()
    const fileHasKey = checkEnvFileForKey()
    return NextResponse.json(
      { configured: hasKey || fileHasKey },
      { headers: { 'Cache-Control': 'private, max-age=15' } },
    )
  } catch {
    return NextResponse.json({ configured: false })
  }
}

export async function POST(request: Request) {
  const negado = await exigirAdmin()
  if (negado) return negado
  const blocked = blockInProduction()
  if (blocked) return blocked
  try {
    const { apiKey, desfazer } = await request.json()

    if (desfazer === true) {
      if (linhaAnterior === undefined) return erroHumano('Não há troca para desfazer.')
      let atual = fs.existsSync(ENV_FILE) ? fs.readFileSync(ENV_FILE, 'utf-8') : ''
      atual = linhaAnterior === null
        ? atual.replace(/^ANTHROPIC_API_KEY=.*(\r?\n)?/m, '')
        : atual.replace(/ANTHROPIC_API_KEY=.*/g, linhaAnterior)
      fs.writeFileSync(ENV_FILE, atual, 'utf-8')
      linhaAnterior = undefined
      envCheckCache = null
      return NextResponse.json({ success: true, message: 'A chave anterior voltou.' })
    }

    if (!apiKey || typeof apiKey !== 'string') {
      return erroHumano('Cole a senha da IA.')
    }

    if (!apiKey.startsWith('sk-ant-')) {
      return erroHumano('A senha começa com sk-ant-. Confira e cole de novo.')
    }

    let existingContent = ''
    if (fs.existsSync(ENV_FILE)) {
      existingContent = fs.readFileSync(ENV_FILE, 'utf-8')
    }

    // Replace existing key or append
    const keyLine = `ANTHROPIC_API_KEY=${apiKey}`
    linhaAnterior = existingContent.match(/ANTHROPIC_API_KEY=.*/)?.[0] ?? null
    if (existingContent.includes('ANTHROPIC_API_KEY=')) {
      existingContent = existingContent.replace(/ANTHROPIC_API_KEY=.*/g, keyLine)
    } else {
      existingContent = existingContent.trim()
      existingContent = existingContent ? `${existingContent}\n${keyLine}\n` : `${keyLine}\n`
    }

    fs.writeFileSync(ENV_FILE, existingContent, 'utf-8')
    envCheckCache = null // invalidate cached presence check

    return NextResponse.json({ success: true, message: 'Chave salva. Reinicie o servidor para usar a nova.' })
  } catch {
    return erroHumano('Não deu para salvar a senha. Tente de novo.', 500)
  }
}
