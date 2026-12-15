import type { UserRole } from '@/db/types'

export function canUsePos(rol: UserRole): boolean {
  return rol === 'Propietario' || rol === 'Administrador' || rol === 'Cajero'
}

export function canViewDispatches(_rol: UserRole): boolean {
  return true
}

export function canDispatchItems(rol: UserRole): boolean {
  return (
    rol === 'Propietario' ||
    rol === 'Administrador' ||
    rol === 'Barman' ||
    rol === 'Cajero'
  )
}
