import { KeyRound, MoreVertical, Pencil, Power, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { UserSummary } from '@/features/usuarios/types/users.types'

interface UserRowActionsDropdownProps {
  user: UserSummary
  editable: boolean
  allowPasswords: boolean
  toggleable: boolean
  deletable: boolean
  disabled: boolean
  onEdit: () => void
  onResetPassword: () => void
  onToggleActive: () => void
  onDelete: () => void
}

export function UserRowActionsDropdown({
  user,
  editable,
  allowPasswords,
  toggleable,
  deletable,
  disabled,
  onEdit,
  onResetPassword,
  onToggleActive,
  onDelete,
}: UserRowActionsDropdownProps) {
  const [open, setOpen] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [menuPos, setMenuPos] = useState<{ top: number; right: number } | null>(null)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const menuRef = useRef<HTMLDivElement | null>(null)

  const hasAnyAction = editable || allowPasswords || toggleable || deletable

  useEffect(() => {
    if (!open) return

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node
      if (
        menuRef.current &&
        !menuRef.current.contains(target) &&
        triggerRef.current &&
        !triggerRef.current.contains(target)
      ) {
        setOpen(false)
        setConfirmDelete(false)
      }
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        setConfirmDelete(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [open])

  if (!hasAnyAction) {
    return <span className="text-xs text-[#7f90ae]">—</span>
  }

  const handleToggleOpen = () => {
    if (open) {
      setOpen(false)
      setConfirmDelete(false)
      return
    }
    const rect = triggerRef.current?.getBoundingClientRect()
    if (rect && typeof window !== 'undefined') {
      setMenuPos({
        top: rect.bottom + 6,
        right: Math.max(12, window.innerWidth - rect.right),
      })
    }
    setConfirmDelete(false)
    setOpen(true)
  }

  return (
    <div className="relative inline-flex justify-end">
      <button
        ref={triggerRef}
        type="button"
        onClick={handleToggleOpen}
        disabled={disabled}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Acciones para ${user.nombre}`}
        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-transparent text-[#4a5d80] transition-colors hover:border-[#e3e8f2] hover:bg-[#f4f6fa] hover:text-[#0a1f4d] disabled:opacity-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0066ff]"
      >
        <MoreVertical className="h-4 w-4" strokeWidth={1.9} aria-hidden="true" />
      </button>

      {open && (
        <div
          ref={menuRef}
          role="menu"
          style={
            menuPos
              ? { position: 'fixed', top: `${menuPos.top}px`, right: `${menuPos.right}px` }
              : undefined
          }
          className="z-50 w-48 rounded-2xl border border-[#e3e8f2] bg-white p-1.5 shadow-[0_18px_45px_-18px_rgba(10,31,77,0.25)]"
        >
          {editable && (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false)
                onEdit()
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#0a1f4d] hover:bg-[#f4f6fa] cursor-pointer"
            >
              <Pencil className="h-3.5 w-3.5 text-[#0066ff]" aria-hidden="true" />
              Editar
            </button>
          )}

          {allowPasswords && (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false)
                onResetPassword()
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#0a1f4d] hover:bg-[#f4f6fa] cursor-pointer"
            >
              <KeyRound className="h-3.5 w-3.5 text-[#0066ff]" aria-hidden="true" />
              Cambiar clave
            </button>
          )}

          {toggleable && (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false)
                onToggleActive()
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#0a1f4d] hover:bg-[#f4f6fa] cursor-pointer"
            >
              <Power className="h-3.5 w-3.5 text-[#4a5d80]" aria-hidden="true" />
              {user.activo ? 'Inhabilitar acceso' : 'Habilitar acceso'}
            </button>
          )}

          {deletable && (
            <>
              <div className="my-1 border-t border-[#e3e8f2]" />
              {confirmDelete ? (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpen(false)
                    setConfirmDelete(false)
                    onDelete()
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl bg-red-50 px-3 py-2 text-left text-xs font-bold text-red-700 hover:bg-red-100 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Confirmar eliminar
                </button>
              ) : (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => setConfirmDelete(true)}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Eliminar
                </button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  )
}
