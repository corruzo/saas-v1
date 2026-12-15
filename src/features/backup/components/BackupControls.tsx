import { Download, Upload } from 'lucide-react'
import { type ChangeEvent, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/features/auth/context/useAuth'
import {
  downloadTextFile,
  exportLocalBackup,
  importLocalBackup,
} from '@/features/backup/services/backupService'

export function BackupControls() {
  const { refreshAuthState } = useAuth()
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const [isBusy, setIsBusy] = useState(false)

  const handleExport = async () => {
    setStatus(null)
    setIsBusy(true)
    try {
      const payload = await exportLocalBackup()
      const dateStr = new Date().toISOString().slice(0, 10)
      downloadTextFile(
        `brindo-respaldo-${dateStr}.json`,
        JSON.stringify(payload, null, 2),
        'application/json;charset=utf-8',
      )
      setStatus({
        type: 'success',
        message: `Respaldo exportado (${payload.data.empresas.length} local, ${payload.data.usuarios.length} usuarios).`,
      })
    } catch (err) {
      setStatus({
        type: 'error',
        message: err instanceof Error ? err.message : 'No se pudo exportar el respaldo.',
      })
    } finally {
      setIsBusy(false)
    }
  }

  const handleImportChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setStatus(null)
    setIsBusy(true)
    try {
      const raw = await file.text()
      const stats = await importLocalBackup(raw)
      await refreshAuthState()
      setStatus({
        type: 'success',
        message: `Respaldo importado (${stats.empresasCount} local, ${stats.usuariosCount} usuarios).`,
      })
    } catch (err) {
      setStatus({
        type: 'error',
        message: err instanceof Error ? err.message : 'No se pudo importar el respaldo.',
      })
    } finally {
      setIsBusy(false)
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-3">
        <Button type="button" variant="primary" size="sm" onClick={handleExport} isLoading={isBusy}>
          <Download className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          Exportar respaldo (JSON)
        </Button>

        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          onChange={handleImportChange}
          className="hidden"
          aria-label="Seleccionar archivo JSON de respaldo"
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => fileInputRef.current?.click()}
          disabled={isBusy}
        >
          <Upload className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          Importar respaldo (JSON)
        </Button>
      </div>

      {status && (
        <p
          role={status.type === 'error' ? 'alert' : 'status'}
          className={
            status.type === 'error'
              ? 'text-xs font-semibold text-red-600'
              : 'text-xs font-semibold text-emerald-700'
          }
        >
          {status.message}
        </p>
      )}
    </div>
  )
}
