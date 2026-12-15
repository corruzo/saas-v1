import { CheckCheck, Plus, Wine } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { TableSkeleton } from '@/components/ui/skeleton'
import { AuthFeedbackBanner } from '@/features/auth/components/AuthFeedbackBanner'
import { useAuth } from '@/features/auth/context/useAuth'
import {
  type DispatchFilter,
  useDispatches,
} from '@/features/despachos/hooks/useDispatches'
import { canDispatchItems } from '@/features/pos/services/posPermissions'
import { formatUsd } from '@/lib/money'
import { cn } from '@/lib/utils'

const FILTER_OPTIONS: Array<{ value: DispatchFilter; label: string }> = [
  { value: 'pendientes', label: 'Pendientes' },
  { value: 'despachados', label: 'Despachados' },
  { value: 'todas', label: 'Todas' },
]

export function DispatchesSection() {
  const { session } = useAuth()
  const {
    orders,
    pendingOrdersCount,
    filter,
    setFilter,
    isLoading,
    isMutating,
    feedback,
    dispatchOne,
    dispatchAll,
  } = useDispatches()

  if (!session) return null

  const allowDispatch = canDispatchItems(session.rol)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eef5ff] text-[#0066ff]">
            <Wine className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#0a1f4d]">
              Despachos en barra
            </h1>
            <p className="text-sm text-[#4a5d80]">
              Controla cuánto pagó cada cliente vs cuánto se le ha servido en barra.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrar despachos">
          {FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setFilter(opt.value)}
              className={cn(
                'rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                filter === opt.value
                  ? 'border-[#0066ff] bg-[#eef5ff] text-[#0066ff]'
                  : 'border-[#e3e8f2] bg-white text-[#4a5d80] hover:bg-[#f4f6fa]',
              )}
              aria-pressed={filter === opt.value}
            >
              {opt.value === 'pendientes' ? `${opt.label} (${pendingOrdersCount})` : opt.label}
            </button>
          ))}
        </div>
      </div>

      <AuthFeedbackBanner feedback={feedback} />

      {isLoading ? (
        <Card className="overflow-hidden">
          <TableSkeleton rows={4} columns={4} />
        </Card>
      ) : orders.length === 0 ? (
        <Card>
          <EmptyState
            icon={Wine}
            title={
              filter === 'pendientes'
                ? 'No hay entregas pendientes en barra'
                : 'Aún no hay órdenes registradas'
            }
            description="Cuando cobres una cuenta en el POS sin despacho inmediato, aparecerá aquí lista para servir."
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {orders.map(({ order, items }) => {
            const totalPending = items.reduce(
              (sum, i) => sum + Math.max(0, i.cantidadPagada - i.cantidadDespachada),
              0,
            )

            return (
              <Card key={order.id} className="p-5 flex flex-col justify-between gap-4">
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3 border-b border-[#e3e8f2] pb-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#4a5d80]">
                        Orden #{order.numeroOrden} ·{' '}
                        {new Date(order.createdAt).toLocaleTimeString('es-VE', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                      <h2 className="font-display text-base font-bold text-[#0a1f4d]">
                        {order.mesaOReferencia ?? 'Barra'}
                      </h2>
                      {order.clienteNombre && (
                        <p className="text-xs text-[#4a5d80]">{order.clienteNombre}</p>
                      )}
                    </div>

                    <Badge variant={totalPending === 0 ? 'success' : 'info'}>
                      {totalPending === 0
                        ? 'Despachado'
                        : `Pendiente por servir: ${totalPending}`}
                    </Badge>
                  </div>

                  <ul className="space-y-2.5">
                    {items.map((item) => {
                      const itemPending = Math.max(
                        0,
                        item.cantidadPagada - item.cantidadDespachada,
                      )
                      return (
                        <li
                          key={item.id}
                          className="flex items-center justify-between gap-3 text-sm"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-[#0a1f4d]">
                              {item.nombreProducto}
                            </p>
                            <p className="text-xs text-[#4a5d80]">
                              {item.cantidadPagada} pagadas / {item.cantidadDespachada} despachadas
                            </p>
                          </div>

                          {allowDispatch && itemPending > 0 && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-8 px-3 text-xs shrink-0"
                              disabled={isMutating}
                              onClick={() => void dispatchOne(order.id, item.id)}
                            >
                              <Plus className="h-3.5 w-3.5 text-[#0066ff]" aria-hidden="true" />1
                              Servir
                            </Button>
                          )}
                        </li>
                      )
                    })}
                  </ul>
                </div>

                <div className="flex items-center justify-between border-t border-[#e3e8f2] pt-3">
                  <div>
                    <span className="text-xs text-[#4a5d80]">Total pagado</span>
                    <p className="font-display text-base font-extrabold text-[#0a1f4d]">
                      {formatUsd(order.totalCents)} USD
                    </p>
                  </div>

                  {allowDispatch && totalPending > 0 && (
                    <Button
                      type="button"
                      size="sm"
                      className="h-9 px-3.5 text-xs"
                      disabled={isMutating}
                      onClick={() => void dispatchAll(order.id)}
                    >
                      <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      Servir todo
                    </Button>
                  )}
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
