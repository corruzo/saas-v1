import { AlertCircle, CheckCircle2, Download, FileSpreadsheet, Upload } from 'lucide-react'
import { type ChangeEvent, useRef, useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/modal'
import {
  downloadInventoryTemplate,
  parseInventoryExcelFile,
} from '@/features/inventario/services/excelImportService'
import type {
  ExcelImportPreviewRow,
  ExcelImportRowData,
} from '@/features/inventario/types/inventory.types'

interface ExcelImportModalProps {
  open: boolean
  isSubmitting: boolean
  onClose: () => void
  onImport: (rows: ExcelImportRowData[]) => Promise<{ ok: boolean }>
}

export function ExcelImportModal({
  open,
  isSubmitting,
  onClose,
  onImport,
}: ExcelImportModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [rows, setRows] = useState<ExcelImportPreviewRow[]>([])
  const [parseError, setParseError] = useState<string | null>(null)
  const [isParsing, setIsParsing] = useState(false)

  const validRows = rows.filter((r) => r.isValid && r.data).map((r) => r.data!)
  const invalidCount = rows.length - validRows.length

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setParseError(null)
    setIsParsing(true)
    try {
      const preview = await parseInventoryExcelFile(file)
      setRows(preview)
    } catch (err) {
      setRows([])
      setParseError(err instanceof Error ? err.message : 'No se pudo leer el archivo.')
    } finally {
      setIsParsing(false)
    }
  }

  const handleConfirmImport = async () => {
    if (validRows.length === 0) return
    const res = await onImport(validRows)
    if (res.ok) {
      setRows([])
      setParseError(null)
      onClose()
    }
  }

  const handleClose = () => {
    setRows([])
    setParseError(null)
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Importar productos desde Excel"
      description="Carga un archivo .xlsx o .csv, revisa la validación fila por fila y confirma."
      maxWidthClass="max-w-3xl"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e3e8f2] bg-[#f4f6fa] p-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eef5ff] text-[#0066ff]">
              <FileSpreadsheet className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <div className="text-xs text-[#4a5d80]">
              <p className="font-bold text-[#0a1f4d] text-sm">Plantilla de columnas</p>
              <p>Nombre, Categoria, CodigoBarras, CostoUSD, PrecioUSD, Unidad, StockInicial, StockMinimo</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" size="sm" onClick={downloadInventoryTemplate}>
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Plantilla (.xlsx)
            </Button>

            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleFileChange}
              className="hidden"
              aria-label="Seleccionar archivo Excel o CSV"
            />
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              isLoading={isParsing}
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              Seleccionar archivo
            </Button>
          </div>
        </div>

        {parseError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <span>{parseError}</span>
          </div>
        )}

        {rows.length > 0 && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <Badge variant="success">{validRows.length} válidas</Badge>
              {invalidCount > 0 && <Badge variant="warning">{invalidCount} con errores</Badge>}
            </div>

            <div className="max-h-72 overflow-auto rounded-2xl border border-[#e3e8f2]">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 border-b border-[#e3e8f2] bg-[#f4f6fa] font-semibold uppercase text-[#4a5d80]">
                  <tr>
                    <th className="px-3 py-2.5">Fila</th>
                    <th className="px-3 py-2.5">Producto</th>
                    <th className="px-3 py-2.5">Precio USD</th>
                    <th className="px-3 py-2.5">Stock</th>
                    <th className="px-3 py-2.5">Validación</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e3e8f2]">
                  {rows.map((row) => (
                    <tr key={row.rowNumber} className={row.isValid ? 'bg-white' : 'bg-red-50/50'}>
                      <td className="px-3 py-2.5 font-mono text-[#4a5d80]">#{row.rowNumber}</td>
                      <td className="px-3 py-2.5 font-semibold text-[#0a1f4d]">
                        {row.raw.nombre || '—'}
                      </td>
                      <td className="px-3 py-2.5 text-[#4a5d80]">{row.raw.precioUsd || '—'}</td>
                      <td className="px-3 py-2.5 text-[#4a5d80]">{row.raw.stockInicial || '0'}</td>
                      <td className="px-3 py-2.5">
                        {row.isValid ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Lista
                          </span>
                        ) : (
                          <span className="font-medium text-red-700">{row.errors.join(' ')}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="flex justify-end gap-2.5 pt-2">
          <Button type="button" variant="outline" size="sm" onClick={handleClose}>
            Cancelar
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={validRows.length === 0}
            isLoading={isSubmitting}
            onClick={() => void handleConfirmImport()}
          >
            {isSubmitting
              ? 'Importando...'
              : `Importar ${validRows.length} producto${validRows.length === 1 ? '' : 's'}`}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
