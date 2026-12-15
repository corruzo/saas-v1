import { HardDrive, LogOut, ShieldCheck, Store } from 'lucide-react'
import { BrindoLogo } from '@/components/brand/BrindoLogo'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useAuth } from '@/features/auth/context/useAuth'
import { BackupControls } from '@/features/backup/components/BackupControls'

export function WorkspacePage() {
  const { session, logout } = useAuth()

  if (!session) return null

  return (
    <div className="min-h-screen bg-white text-[#0a1f4d] flex flex-col">
      <header className="w-full border-b border-[#e3e8f2] bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <BrindoLogo size="sm" />
            <span className="hidden sm:inline-block h-4 w-px bg-[#e3e8f2]" aria-hidden="true" />
            <span className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-[#0a1f4d]">
              <Store className="h-4 w-4 text-[#0066ff]" strokeWidth={1.75} aria-hidden="true" />
              {session.nombreNegocio}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Badge variant="info">{session.rol}</Badge>
            <Button type="button" variant="outline" size="sm" onClick={() => void logout()}>
              <LogOut className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              Cerrar sesión
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#0a1f4d]">
            Hola, {session.nombreUsuario}
          </h1>
          <p className="text-base text-[#4a5d80]">
            Sesión local activa en <strong className="text-[#0a1f4d]">{session.nombreNegocio}</strong>{' '}
            ({session.tipoNegocio}).
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Card className="p-6 space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eef5ff] text-[#0066ff]">
                <ShieldCheck className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <h2 className="font-display text-lg font-bold text-[#0a1f4d]">
                Sesión protegida
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-[#4a5d80]">
              Tu cuenta (<span className="font-semibold text-[#0a1f4d]">{session.correo}</span>) está
              autenticada localmente con PBKDF2 y persistida en IndexedDB.
            </p>
            <p className="text-xs text-[#4a5d80]">
              En la siguiente fase construiremos el layout principal con sidebar, barra superior y
              navegación por rol.
            </p>
          </Card>

          <Card className="p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eef5ff] text-[#0066ff]">
                <HardDrive className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <h2 className="font-display text-lg font-bold text-[#0a1f4d]">
                Respaldo local (JSON)
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-[#4a5d80]">
              Como tus datos viven en este navegador, descarga respaldos periódicos para no perder
              tu información si limpias el sitio o cambias de equipo.
            </p>
            <BackupControls />
          </Card>
        </div>
      </main>
    </div>
  )
}
