import type { UserRole } from '@/db/types'

export function canViewContactsModule(rol: UserRole): boolean {
  return (
    rol === 'Propietario' ||
    rol === 'Administrador' ||
    rol === 'Cajero' ||
    rol === 'Solo lectura'
  )
}

export function canCreateOrEditContacts(rol: UserRole): boolean {
  return rol === 'Propietario' || rol === 'Administrador' || rol === 'Cajero'
}

export function canDeleteContacts(rol: UserRole): boolean {
  return rol === 'Propietario' || rol === 'Administrador'
}
