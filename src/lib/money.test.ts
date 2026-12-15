import { describe, expect, it } from 'vitest'
import { centsToDollars, dollarsToCents, formatUsd } from '@/lib/money'

describe('money utilities', () => {
  it('formats integer cents to USD currency string', () => {
    expect(formatUsd(0)).toBe('$0.00')
    expect(formatUsd(2400)).toBe('$24.00')
    expect(formatUsd(1575)).toBe('$15.75')
  })

  it('converts dollars to integer cents without floating-point drift', () => {
    expect(dollarsToCents(19.99)).toBe(1999)
    expect(dollarsToCents(0.1 + 0.2)).toBe(30)
  })

  it('converts integer cents back to dollars', () => {
    expect(centsToDollars(2450)).toBe(24.5)
  })
})
