import { describe, expect, it } from 'vitest'
import { validateInventoryRows } from '@/features/inventario/services/excelImportService'

describe('excelImportService', () => {
  it('validates inventory rows row-by-row with clear Spanish errors', () => {
    const preview = validateInventoryRows([
      {
        Nombre: 'Cerveza Polar',
        Categoria: 'Cervezas',
        CostoUSD: 0.8,
        PrecioUSD: 1.5,
        Unidad: 'Botella',
        StockInicial: 24,
        StockMinimo: 6,
      },
      {
        Nombre: 'A',
        CostoUSD: -5,
        PrecioUSD: 2,
        Unidad: 'Invalida',
        StockInicial: 1,
        StockMinimo: 1,
      },
    ])

    expect(preview).toHaveLength(2)
    expect(preview[0].isValid).toBe(true)
    expect(preview[0].data?.nombre).toBe('Cerveza Polar')

    expect(preview[1].isValid).toBe(false)
    expect(preview[1].errors.length).toBeGreaterThanOrEqual(2)
  })
})
