import type { UserRole } from '@/db/types'

export const ALL_USER_ROLES: readonly UserRole[] = [
  'Propietario',
  'Administrador',
  'Cajero',
  'Barman',
  'Solo lectura',
] as const

export function canViewUsersModule(rol: UserRole): boolean {
  return rol === 'Propietario' || rol === 'Administrador'
}

export function canCreateUsers(rol: UserRole): boolean {
  return rol === 'Propietario' || rol === 'Administrador'
}

export function canEditUser(actorRol: UserRole, targetRol: UserRole): boolean {
  if (actorRol === 'Propietario') return true
  if (actorRol === 'Administrador') return targetRol !== 'Propietario'
  return false
}

export function canToggleUserStatus(
  actorRol: UserRole,
  actorId: string,
  targetId: string,
  targetRol: UserRole,
): boolean {
  if (actorId === targetId) return false
  if (actorRol === 'Propietario') return true
  if (actorRol === 'Administrador') return targetRol !== 'Propietario'
  return false
}

export function canDeleteUsers(actorRol: UserRole): boolean {
  return actorRol === 'Propietario' || actorRol === 'Administrador'
}

export function canManageUserPasswords(actorRol: UserRole): boolean {
  return actorRol === 'Propietario'
}

export function getAssignableRoles(actorRol: UserRole): UserRole[] {
  if (actorRol === 'Propietario') {
    return [...ALL_USER_ROLES]
  }
  if (actorRol === 'Administrador') {
    return ['Administrador', 'Cajero', 'Barman', 'Solo lectura']
  }
  return []
}
