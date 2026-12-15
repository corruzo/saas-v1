import * as XLSX from 'xlsx'
import { excelRowSchema } from '@/features/inventario/schemas/inventory.schemas'
import type { ExcelImportPreviewRow } from '@/features/inventario/types/inventory.types'

function normalizeKey(key: string): string {
  return key
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '')
}

function pickField(record: Record<string, unknown>, aliases: string[]): string {
  for (const [key, val] of Object.entries(record)) {
    if (aliases.includes(normalizeKey(key))) {
      return val === null || val === undefined ? '' : String(val).trim()
    }
  }
  return ''
}

export function validateInventoryRows(
  rawRows: Array<Record<string, unknown>>,
): ExcelImportPreviewRow[] {
  return rawRows.map((raw, index) => {
    const nombre = pickField(raw, ['nombre', 'producto', 'descripcion'])
    const categoria = pickField(raw, ['categoria', 'rubro', 'tipo'])
    const codigoBarras = pickField(raw, ['codigobarras', 'codigo', 'barcode', 'ean'])
    const costoUsd = pickField(raw, ['costousd', 'costo', 'cost'])
    const precioUsd = pickField(raw, ['preciousd', 'precio', 'price', 'pvp'])
    const unidad = pickField(raw, ['unidad', 'unit', 'presentacion']) || 'Unidad'
    const stockInicial = pickField(raw, ['stockinicial', 'stock', 'cantidad', 'existencia']) || '0'
    const stockMinimo = pickField(raw, ['stockminimo', 'minimo', 'minstock']) || '0'

    const mapped = {
      nombre,
      categoria: categoria || undefined,
      codigoBarras: codigoBarras || undefined,
      costoUsd,
      precioUsd,
      unidad,
      stockInicial,
      stockMinimo,
    }

    const result = excelRowSchema.safeParse(mapped)
    if (result.success) {
      return {
        rowNumber: index + 2,
        raw: {
          nombre,
          categoria,
          codigoBarras,
          costoUsd,
          precioUsd,
          unidad,
          stockInicial,
          stockMinimo,
        },
        data: result.data,
        errors: [],
        isValid: true,
      }
    }

    return {
      rowNumber: index + 2,
      raw: {
        nombre,
        categoria,
        codigoBarras,
        costoUsd,
        precioUsd,
        unidad,
        stockInicial,
        stockMinimo,
      },
      errors: result.error.issues.map((i) => i.message),
      isValid: false,
    }
  })
}

export async function parseInventoryExcelFile(file: File): Promise<ExcelImportPreviewRow[]> {
  const buffer = await file.arrayBuffer()
  const workbook = XLSX.read(buffer, { type: 'array' })
  const firstSheetName = workbook.SheetNames[0]
  if (!firstSheetName) {
    throw new Error('El archivo no contiene hojas de cálculo.')
  }

  const sheet = workbook.Sheets[firstSheetName]
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' })
  if (rows.length === 0) {
    throw new Error('La hoja está vacía. Agrega al menos una fila de producto.')
  }

  return validateInventoryRows(rows)
}

export function downloadInventoryTemplate(): void {
  const sampleRows = [
    {
      Nombre: 'Cerveza Polar Pilsen 222ml',
      Categoria: 'Cervezas',
      CodigoBarras: '7591000100101',
      CostoUSD: 0.75,
      PrecioUSD: 1.5,
      Unidad: 'Botella',
      StockInicial: 48,
      StockMinimo: 12,
    },
    {
      Nombre: 'Ron Santa Teresa Gran Reserva',
      Categoria: 'Ron',
      CodigoBarras: '7591000200202',
      CostoUSD: 12.0,
      PrecioUSD: 20.0,
      Unidad: 'Botella',
      StockInicial: 10,
      StockMinimo: 3,
    },
  ]

  const worksheet = XLSX.utils.json_to_sheet(sampleRows)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Inventario')
  XLSX.writeFile(workbook, 'brindo-plantilla-inventario.xlsx')
}
