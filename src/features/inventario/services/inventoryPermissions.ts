import type { UserRole } from '@/db/types'

export function canViewInventoryModule(_rol: UserRole): boolean {
  return true
}

export function canManageProductsAndCategories(rol: UserRole): boolean {
  return rol === 'Propietario' || rol === 'Administrador'
}

export function canRegisterStockMovement(rol: UserRole): boolean {
  return rol === 'Propietario' || rol === 'Administrador' || rol === 'Barman'
}

export function canImportInventory(rol: UserRole): boolean {
  return rol === 'Propietario' || rol === 'Administrador'
}
