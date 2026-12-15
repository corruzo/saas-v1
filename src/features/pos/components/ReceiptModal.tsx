import { CheckCircle2, Printer } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/modal'
import type { PaymentMethod } from '@/db/types'
import type { LocalBusinessProfile } from '@/features/auth/types/auth.types'
import type { OrderWithItems } from '@/features/pos/types/pos.types'
import { formatUsd } from '@/lib/money'

interface ReceiptModalProps {
  receipt: OrderWithItems | null
  business: LocalBusinessProfile | null
  onClose: () => void
}

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  efectivo_usd: 'Efectivo USD',
  zelle: 'Zelle',
  tarjeta: 'Tarjeta',
  mixto: 'Mixto USD',
}

export function ReceiptModal({ receipt, business, onClose }: ReceiptModalProps) {
  if (!receipt) return null

  const { order, items } = receipt

  return (
    <Modal
      open={Boolean(receipt)}
      onClose={onClose}
      title={`Recibo · Orden #${order.numeroOrden}`}
      description="Venta registrada correctamente en USD."
      maxWidthClass="max-w-md"
    >
      <div className="space-y-4">
        <div className="rounded-2xl border border-[#e3e8f2] bg-[#f4f6fa] p-4 space-y-3">
          <div className="flex items-start justify-between gap-2 border-b border-[#e3e8f2] pb-3">
            <div>
              <p className="font-display text-sm font-bold text-[#0a1f4d]">
                {business?.nombreNegocio ?? 'Brindo POS'}
              </p>
              {business?.rif && <p className="text-xs text-[#4a5d80]">RIF: {business.rif}</p>}
              <p className="text-xs text-[#4a5d80]">
                {new Date(order.createdAt).toLocaleString('es-VE', {
                  dateStyle: 'short',
                  timeStyle: 'short',
                })}
              </p>
            </div>
            <Badge variant={order.estadoDespacho === 'despachado' ? 'success' : 'warning'}>
              {order.estadoDespacho === 'despachado' ? 'Despachado' : 'Pendiente por servir'}
            </Badge>
          </div>

          <div className="text-xs text-[#4a5d80] space-y-0.5">
            <p>
              <strong className="text-[#0a1f4d]">Referencia:</strong>{' '}
              {order.mesaOReferencia ?? (order.canal === 'llevar' ? 'Para llevar' : 'Barra')}
            </p>
            {order.clienteNombre && (
              <p>
                <strong className="text-[#0a1f4d]">Cliente:</strong> {order.clienteNombre}
              </p>
            )}
            <p>
              <strong className="text-[#0a1f4d]">Pago:</strong> {PAYMENT_LABELS[order.metodoPago]}
            </p>
          </div>

          <div className="border-t border-[#e3e8f2] pt-2.5 space-y-1.5 text-xs">
            {items.map((item) => (
              <div key={item.id} className="flex items-center justify-between text-[#0a1f4d]">
                <span>
                  {item.cantidadPagada} x {item.nombreProducto}
                </span>
                <span className="font-semibold">{formatUsd(item.subtotalCents)}</span>
              </div>
            ))}
          </div>

          <div className="border-t border-[#e3e8f2] pt-2.5 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#4a5d80]">
              Total pagado
            </span>
            <span className="font-display text-lg font-extrabold text-[#0a1f4d]">
              {formatUsd(order.totalCents)} USD
            </span>
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-2.5">
          <Button type="button" variant="outline" size="sm" onClick={() => window.print()}>
            <Printer className="h-4 w-4" aria-hidden="true" />
            Imprimir
          </Button>
          <Button type="button" size="sm" onClick={onClose}>
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Nueva venta
          </Button>
        </div>
      </div>
    </Modal>
  )
}
