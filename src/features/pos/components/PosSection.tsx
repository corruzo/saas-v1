import { Minus, Package, Plus, Search, ShoppingBag, ShoppingCart, Trash2, Wine } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { TableSkeleton } from '@/components/ui/skeleton'
import type { OrderChannel, PaymentMethod } from '@/db/types'
import { AuthFeedbackBanner } from '@/features/auth/components/AuthFeedbackBanner'
import { useAuth } from '@/features/auth/context/useAuth'
import { ClientSearchCombobox } from '@/features/pos/components/ClientSearchCombobox'
import { ReceiptModal } from '@/features/pos/components/ReceiptModal'
import { usePos } from '@/features/pos/hooks/usePos'
import { formatUsd } from '@/lib/money'
import { cn } from '@/lib/utils'

const CHANNEL_CARDS: Array<{
  value: OrderChannel
  label: string
  hint: string
  icon: typeof Wine
}> = [
  {
    value: 'barra',
    label: 'En barra / tienda',
    hint: 'Se sirve luego desde Despachos',
    icon: Wine,
  },
  {
    value: 'llevar',
    label: 'Para llevar',
    hint: 'Entrega inmediata en caja',
    icon: ShoppingBag,
  },
]

const PAYMENT_OPTIONS: Array<{ value: PaymentMethod; label: string }> = [
  { value: 'efectivo_usd', label: 'Efectivo USD' },
  { value: 'zelle', label: 'Zelle' },
  { value: 'tarjeta', label: 'Tarjeta' },
  { value: 'mixto', label: 'Mixto' },
]

export function PosSection() {
  const { business } = useAuth()
  const {
    products,
    allProductsCount,
    categories,
    clients,
    searchQuery,
    setSearchQuery,
    categoryFilter,
    setCategoryFilter,
    cart,
    canal,
    setCanal,
    mesaOReferencia,
    setMesaOReferencia,
    clienteId,
    setClienteId,
    metodoPago,
    setMetodoPago,
    despacharDeInmediato,
    totalCents,
    isLoading,
    isCharging,
    feedback,
    lastReceipt,
    closeReceipt,
    addToCart,
    addBagToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    checkout,
  } = usePos()

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eef5ff] text-[#0066ff]">
          <ShoppingCart className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
        </span>
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#0a1f4d]">
            Punto de venta (POS)
          </h1>
          <p className="text-sm text-[#4a5d80]">
            Selecciona productos en USD, elige si es para barra/tienda o para llevar y cobra.
          </p>
        </div>
      </div>

      <AuthFeedbackBanner feedback={feedback} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Catálogo de productos */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7f90ae]"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar producto o código de barras..."
                className="pl-10 h-10"
                aria-label="Buscar en catálogo"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filtrar catálogo por categoría"
              className="h-10 rounded-[11px] border border-[#e3e8f2] bg-white px-3 text-xs font-semibold text-[#0a1f4d]"
            >
              <option value="todas">Todas las categorías</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </div>

          <Card className="p-4">
            {isLoading ? (
              <TableSkeleton rows={4} columns={3} />
            ) : products.length === 0 ? (
              <EmptyState
                icon={Package}
                title={
                  allProductsCount === 0
                    ? 'Aún no hay productos en tu inventario'
                    : 'No hay productos con ese filtro'
                }
                description={
                  allProductsCount === 0
                    ? 'Agrega productos en el módulo de Inventario para comenzar a vender.'
                    : 'Prueba buscando otro nombre o cambiando la categoría.'
                }
              />
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {products.map((product) => {
                  const outOfStock = product.stockActual <= 0
                  return (
                    <button
                      key={product.id}
                      type="button"
                      disabled={outOfStock}
                      onClick={() => addToCart(product)}
                      className={cn(
                        'flex flex-col justify-between rounded-2xl border p-4 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0066ff]',
                        outOfStock
                          ? 'border-[#e3e8f2] bg-[#f4f6fa] opacity-60 cursor-not-allowed'
                          : 'border-[#e3e8f2] bg-white hover:border-[#0066ff]/50 hover:bg-[#eef5ff]/30',
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-display text-sm font-bold text-[#0a1f4d]">
                            {product.nombre}
                          </p>
                          <p className="text-xs text-[#4a5d80]">{product.unidad}</p>
                        </div>
                        <Badge variant={outOfStock ? 'warning' : 'neutral'}>
                          {outOfStock ? 'Agotado' : `${product.stockActual} disp.`}
                        </Badge>
                      </div>

                      <p className="mt-3 font-display text-base font-extrabold text-[#0066ff]">
                        {formatUsd(product.precioCents)}
                      </p>
                    </button>
                  )
                })}
              </div>
            )}
          </Card>
        </div>

        {/* Ticket / Carrito */}
        <Card className="lg:col-span-5 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-[#e3e8f2] pb-3">
            <h2 className="font-display text-lg font-bold text-[#0a1f4d]">Ticket actual</h2>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={addBagToCart}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#0066ff]/30 bg-[#eef5ff] px-3 py-1 text-xs font-semibold text-[#0066ff] hover:bg-[#dfeaff] transition-colors cursor-pointer"
              >
                <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                + Agregar bolsa
              </button>
              {cart.length > 0 && (
                <button
                  type="button"
                  onClick={clearCart}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Vaciar
                </button>
              )}
            </div>
          </div>

          {/* Selector rápido de tipo de ticket */}
          <div className="space-y-1.5">
            <Label className="text-xs">Tipo de ticket</Label>
            <div className="grid grid-cols-2 gap-2.5">
              {CHANNEL_CARDS.map((opt) => {
                const Icon = opt.icon
                const active = canal === opt.value
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setCanal(opt.value)}
                    aria-pressed={active}
                    className={cn(
                      'flex flex-col items-start gap-1 rounded-2xl border p-3 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0066ff]',
                      active
                        ? 'border-[#0066ff] bg-[#eef5ff] text-[#0a1f4d]'
                        : 'border-[#e3e8f2] bg-white text-[#4a5d80] hover:bg-[#f4f6fa]',
                    )}
                  >
                    <div className="flex items-center gap-1.5 font-display text-xs font-bold">
                      <Icon
                        className={cn('h-3.5 w-3.5', active ? 'text-[#0066ff]' : 'text-[#7f90ae]')}
                        aria-hidden="true"
                      />
                      {opt.label}
                    </div>
                    <span className="text-[11px] leading-tight text-[#4a5d80]">{opt.hint}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label htmlFor="pos-mesa" className="text-xs">
                {canal === 'barra' ? 'Mesa / Referencia' : 'Referencia'}
              </Label>
              <Input
                id="pos-mesa"
                value={mesaOReferencia}
                onChange={(e) => setMesaOReferencia(e.target.value)}
                placeholder={canal === 'barra' ? 'Mesa 7 · Carlos' : 'Para llevar'}
                className="h-9 text-xs"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="pos-cliente" className="text-xs">
                Cliente (opcional)
              </Label>
              <ClientSearchCombobox
                clients={clients}
                selectedClientId={clienteId}
                onSelectClient={setClienteId}
              />
            </div>
          </div>

          {cart.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#e3e8f2] bg-[#f4f6fa]/60 p-6 text-center text-xs text-[#4a5d80]">
              Toca cualquier producto del catálogo para agregarlo al ticket.
            </div>
          ) : (
            <ul className="divide-y divide-[#e3e8f2] max-h-56 overflow-y-auto">
              {cart.map((item) => (
                <li key={item.productoId} className="flex items-center justify-between gap-2 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#0a1f4d]">{item.nombre}</p>
                    <p className="text-xs text-[#4a5d80]">
                      {formatUsd(item.precioUnitarioCents)} c/u
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => updateCartQuantity(item.productoId, -1)}
                      aria-label={`Restar ${item.nombre}`}
                      className="flex h-7 w-7 items-center justify-center rounded-full border border-[#e3e8f2] text-[#0a1f4d] hover:bg-[#f4f6fa] cursor-pointer"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-6 text-center text-xs font-bold text-[#0a1f4d]">
                      {item.cantidad}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateCartQuantity(item.productoId, 1)}
                      aria-label={`Sumar ${item.nombre}`}
                      className="flex h-7 w-7 items-center justify-center rounded-full border border-[#e3e8f2] text-[#0a1f4d] hover:bg-[#f4f6fa] cursor-pointer"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.productoId)}
                      aria-label={`Eliminar ${item.nombre}`}
                      className="flex h-7 w-7 items-center justify-center rounded-full text-[#7f90ae] hover:bg-red-50 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="space-y-2 border-t border-[#e3e8f2] pt-3">
            <Label className="text-xs">Método de pago (USD)</Label>
            <div className="grid grid-cols-2 gap-2">
              {PAYMENT_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setMetodoPago(opt.value)}
                  className={cn(
                    'rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                    metodoPago === opt.value
                      ? 'border-[#0066ff] bg-[#eef5ff] text-[#0066ff]'
                      : 'border-[#e3e8f2] bg-white text-[#4a5d80] hover:bg-[#f4f6fa]',
                  )}
                  aria-pressed={metodoPago === opt.value}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-[#e3e8f2] pt-3 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#4a5d80]">
                {despacharDeInmediato
                  ? 'Descuenta inventario al cobrar'
                  : 'Queda pendiente en Despachos'}
              </span>
              <span className="font-display text-2xl font-extrabold text-[#0a1f4d]">
                {formatUsd(totalCents)}
              </span>
            </div>

            <Button
              type="button"
              className="w-full"
              disabled={cart.length === 0}
              isLoading={isCharging}
              onClick={() => void checkout()}
            >
              {isCharging ? 'Procesando cobro...' : `Cobrar ${formatUsd(totalCents)} USD`}
            </Button>
          </div>
        </Card>
      </div>

      <ReceiptModal receipt={lastReceipt} business={business} onClose={closeReceipt} />
    </div>
  )
}
