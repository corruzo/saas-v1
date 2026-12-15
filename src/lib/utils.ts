import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Combina clases de Tailwind CSS resolviendo conflictos de especificidad.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}
