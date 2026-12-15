import { ArrowLeft, Compass } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BrindoLogo } from '@/components/brand/BrindoLogo'
import { Card } from '@/components/ui/card'
import { useAuth } from '@/features/auth/context/useAuth'

export function NotFoundPage() {
  const { session } = useAuth()
  const exitPath = session ? '/app' : '/'

  return (
    <div className="min-h-screen bg-white text-[#0a1f4d] flex flex-col">
      <header className="w-full border-b border-[#e3e8f2] bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center px-4 sm:px-6 lg:px-8">
          <BrindoLogo size="sm" />
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-md p-8 text-center space-y-5">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#eef5ff] text-[#0066ff]">
            <Compass className="h-7 w-7" strokeWidth={1.75} aria-hidden="true" />
          </span>

          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-widest text-[#0066ff]">Error 404</p>
            <h1 className="font-display text-2xl font-extrabold text-[#0a1f4d]">
              Página no encontrada
            </h1>
            <p className="text-sm text-[#4a5d80]">
              La ruta que intentaste abrir no existe o fue movida dentro de Brindo POS.
            </p>
          </div>

          <Link
            to={exitPath}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-[11px] bg-[#0066ff] px-5 text-sm font-semibold text-white hover:bg-[#0052cc] focus-visible:outline-2 focus-visible:outline-[#0066ff]"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            {session ? 'Volver al inicio' : 'Ir a iniciar sesión'}
          </Link>
        </Card>
      </main>
    </div>
  )
}
