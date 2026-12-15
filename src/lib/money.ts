import type { MoneyCents } from '@/types/common'

const usdFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/**
 * Formatea un monto entero en centavos a cadena legible en USD (ej. 2400 -> "$24.00").
 */
export function formatUsd(cents: MoneyCents): string {
  const safeCents = Number.isFinite(cents) ? Math.round(cents) : 0
  return usdFormatter.format(safeCents / 100)
}

/**
 * Convierte un monto en dólares decimales a centavos enteros.
 */
export function dollarsToCents(dollars: number): MoneyCents {
  if (!Number.isFinite(dollars)) return 0
  return Math.round(dollars * 100)
}

/**
 * Convierte centavos enteros a dólares decimales.
 */
export function centsToDollars(cents: MoneyCents): number {
  if (!Number.isFinite(cents)) return 0
  return Math.round(cents) / 100
}
