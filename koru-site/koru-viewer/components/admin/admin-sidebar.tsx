'use client'

/**
 * Navegação do admin (ADM-01 · ADM-06): Início e cinco portas, com nomes da
 * autora. Todas as outras telas ficam dentro de uma dessas portas.
 */
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect } from 'react'
import { cn } from '@/lib/utils'
import { HouseIcon as House } from '@phosphor-icons/react/dist/csr/House'
import { ArticleIcon as Article } from '@phosphor-icons/react/dist/csr/Article'
import { WaveformIcon as Waveform } from '@phosphor-icons/react/dist/csr/Waveform'
import { ImagesIcon as Images } from '@phosphor-icons/react/dist/csr/Images'
import { UsersIcon as Users } from '@phosphor-icons/react/dist/csr/Users'
import { GearSixIcon as GearSix } from '@phosphor-icons/react/dist/csr/GearSix'
import { XIcon as X } from '@phosphor-icons/react/dist/csr/X'
import { SignOutIcon as SignOut } from '@phosphor-icons/react/dist/csr/SignOut'

interface AdminSidebarProps {
  open?: boolean
  onClose?: () => void
}

/** Rotas antigas que moram dentro de cada porta (para marcar a porta ativa). */
export const PORTAS = [
  { href: '/admin', rotulo: 'Início', Icone: House, exato: true, inclui: [] as string[] },
  { href: '/admin/escrever', rotulo: 'Textos', Icone: Article, inclui: ['/admin/editor', '/admin/publicacao', '/admin/conteudo', '/admin/documents', '/admin/tasks'] },
  { href: '/admin/audios', rotulo: 'Áudios', Icone: Waveform, inclui: [] },
  { href: '/admin/imagens', rotulo: 'Imagens', Icone: Images, inclui: ['/admin/banners', '/admin/card-images', '/admin/characters', '/admin/gallery', '/admin/homepage'] },
  { href: '/admin/leitoras', rotulo: 'Quem lê', Icone: Users, inclui: ['/admin/leads', '/admin/conversas'] },
  { href: '/admin/configuracoes', rotulo: 'Configurações', Icone: GearSix, inclui: [] },
]

export function portaAtiva(pathname: string, p: (typeof PORTAS)[number]) {
  if (p.exato) return pathname === p.href
  return [p.href, ...p.inclui].some((h) => pathname === h || pathname.startsWith(h + '/'))
}

export function AdminSidebar({ open = false, onClose }: AdminSidebarProps) {
  const pathname = usePathname()

  useEffect(() => {
    onClose?.()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  useEffect(() => {
    if (open && typeof window !== 'undefined' && window.innerWidth < 1024) {
      const prev = document.body.style.overflow
      document.body.style.overflow = 'hidden'
      return () => { document.body.style.overflow = prev }
    }
  }, [open])

  return (
    <>
      <div
        aria-hidden={!open}
        onClick={onClose}
        className={cn(
          'fixed inset-0 z-40 bg-black/40 backdrop-blur-sm transition-opacity duration-200 lg:hidden',
          open ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
      />

      <aside
        aria-label="Navegação principal"
        className={cn(
          'flex w-64 flex-col bg-background border-r border-border',
          'fixed inset-y-0 left-0 z-50 transition-transform duration-200 lg:static lg:z-auto lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        )}
      >
        <div className="flex items-center justify-between px-5 pt-5 pb-6">
          <p className="font-serif text-2xl leading-none text-foreground">
            Korú <span className="text-muted-foreground text-base">· painel</span>
          </p>
          <button
            onClick={onClose}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md text-muted-foreground hover:text-foreground lg:hidden"
            aria-label="Fechar menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav aria-label="Menu" className="flex-1 overflow-y-auto px-3 pb-4">
          <ul className="space-y-0.5">
            {PORTAS.map((p) => {
              const ativa = portaAtiva(pathname, p)
              const { Icone } = p
              return (
                <li key={p.href}>
                  <Link
                    href={p.href}
                    aria-current={ativa ? 'page' : undefined}
                    className={cn(
                      'flex min-h-11 items-center gap-3 rounded-md px-3 text-[15px] transition-colors',
                      ativa ? 'bg-muted text-foreground font-medium' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                    )}
                  >
                    <Icone size={18} weight={ativa ? 'bold' : 'regular'} aria-hidden />
                    <span>{p.rotulo}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="px-5 pb-5 pt-2">
          <SairButton />
        </div>
      </aside>
    </>
  )
}

function SairButton() {
  async function sair() {
    await fetch('/api/auth/logout', { method: 'POST' })
    window.location.href = '/admin/login'
  }

  return (
    <button
      onClick={sair}
      className="flex min-h-11 items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
    >
      <SignOut size={16} aria-hidden="true" />
      Sair do painel
    </button>
  )
}
