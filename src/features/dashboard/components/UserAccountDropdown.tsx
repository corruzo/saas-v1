import { ChevronDown, LogOut, Store, User } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Badge } from '@/components/ui/badge'
import type { AuthSession } from '@/features/auth/types/auth.types'

interface UserAccountDropdownProps {
  session: AuthSession
  onOpenUserProfile: () => void
  onOpenBusinessProfile: () => void
  onLogout: () => void
}

export function UserAccountDropdown({
  session,
  onOpenUserProfile,
  onOpenBusinessProfile,
  onLogout,
}: UserAccountDropdownProps) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!open) return

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [open])

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Menú de cuenta y comercio"
        className="inline-flex h-10 items-center gap-2.5 rounded-full border border-[#e3e8f2] bg-white pl-2 pr-3 text-sm font-semibold text-[#0a1f4d] transition-colors hover:bg-[#f4f6fa] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0066ff]"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#eef5ff] text-[#0066ff]">
          <User className="h-4 w-4" strokeWidth={1.9} aria-hidden="true" />
        </span>
        <span className="hidden sm:inline max-w-[140px] truncate">{session.nombreUsuario}</span>
        <ChevronDown
          className={`h-4 w-4 text-[#4a5d80] transition-transform ${open ? 'rotate-180' : ''}`}
          strokeWidth={1.75}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-64 rounded-2xl border border-[#e3e8f2] bg-white p-1.5 shadow-[0_18px_45px_-18px_rgba(10,31,77,0.22)] z-40"
        >
          <div className="border-b border-[#e3e8f2] px-3 py-2.5 mb-1">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-sm font-bold text-[#0a1f4d]">{session.nombreUsuario}</p>
              <Badge variant="info" className="px-2 py-0.5 text-[11px]">
                {session.rol}
              </Badge>
            </div>
            <p className="truncate text-xs text-[#4a5d80] mt-0.5">{session.correo}</p>
          </div>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false)
              onOpenUserProfile()
            }}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-[#0a1f4d] hover:bg-[#f4f6fa] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0066ff]"
          >
            <User className="h-4 w-4 text-[#0066ff]" strokeWidth={1.75} aria-hidden="true" />
            Perfil de usuario
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false)
              onOpenBusinessProfile()
            }}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-[#0a1f4d] hover:bg-[#f4f6fa] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0066ff]"
          >
            <Store className="h-4 w-4 text-[#0066ff]" strokeWidth={1.75} aria-hidden="true" />
            Perfil del comercio
          </button>

          <div className="my-1 border-t border-[#e3e8f2]" />

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false)
              onLogout()
            }}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-red-600 hover:bg-red-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-red-600"
          >
            <LogOut className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            Cerrar sesión
          </button>
        </div>
      )}
    </div>
  )
}
