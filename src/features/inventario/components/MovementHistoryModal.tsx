import { History } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { EmptyState } from '@/components/ui/empty-state'
import { Modal } from '@/components/ui/modal'
import { TableSkeleton } from '@/components/ui/skeleton'
import type {
  ProductRecord,
  StockMovementRecord,
} from '@/features/inventario/types/inventory.types'

interface MovementHistoryModalProps {
  product: ProductRecord | null
  onClose: () => void
  onLoadMovements: (productId: string) => Promise<StockMovementRecord[]>
}

const TYPE_LABELS = {
  entrada: { label: 'Entrada', variant: 'success' as const },
  salida: { label: 'Salida', variant: 'warning' as const },
  ajuste: { label: 'Ajuste', variant: 'info' as const },
}

export function MovementHistoryModal({
  product,
  onClose,
  onLoadMovements,
}: MovementHistoryModalProps) {
  const [movements, setMovements] = useState<StockMovementRecord[]>([])
  const [loadedProductId, setLoadedProductId] = useState<string | null>(null)

  useEffect(() => {
    if (!product) return
    let active = true
    const currentId = product.id
    onLoadMovements(currentId).then((list) => {
      if (!active) return
      setMovements(list)
      setLoadedProductId(currentId)
    })
    return () => {
      active = false
    }
  }, [product, onLoadMovements])

  const loading = Boolean(product && loadedProductId !== product.id)

  return (
    <Modal
      open={Boolean(product)}
      onClose={onClose}
      title="Historial de movimientos"
      description={product ? `${product.nombre} · Stock actual: ${product.stockActual}` : undefined}
      maxWidthClass="max-w-2xl"
    >
      {loading ? (
        <TableSkeleton rows={4} columns={4} />
      ) : movements.length === 0 ? (
        <EmptyState
          icon={History}
          title="Sin movimientos registrados"
          description="Todo cambio de stock aparecerá aquí con su motivo y fecha."
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#e3e8f2]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#e3e8f2] bg-[#f4f6fa] font-semibold uppercase tracking-wider text-[#4a5d80]">
              <tr>
                <th className="px-4 py-3">Fecha</th>
                <th className="px-4 py-3">Tipo</th>
                <th className="px-4 py-3">Cambio</th>
                <th className="px-4 py-3">Motivo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e3e8f2]">
              {movements.map((mov) => {
                const badgeInfo = TYPE_LABELS[mov.tipo]
                return (
                  <tr key={mov.id}>
                    <td className="px-4 py-3 text-[#4a5d80] whitespace-nowrap">
                      {new Date(mov.createdAt).toLocaleString('es-VE', {
                        dateStyle: 'short',
                        timeStyle: 'short',
                      })}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={badgeInfo.variant}>{badgeInfo.label}</Badge>
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#0a1f4d]">
                      {mov.stockAnterior} → {mov.stockNuevo}
                    </td>
                    <td className="px-4 py-3 text-[#4a5d80]">{mov.motivo}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </Modal>
  )
}
