import { Wine } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { formatUsd } from '@/lib/money'

const PREVIEW_ITEMS = [
  { name: 'Cerveza Polar', paid: 6, dispatched: 4 },
  { name: 'Ron', paid: 1, dispatched: 1 },
] as const

const TOTAL_CENTS = 2400

export function BarTabPreviewCard() {
  const pendingCount = PREVIEW_ITEMS.reduce(
    (sum, item) => sum + Math.max(0, item.paid - item.dispatched),
    0,
  )

  return (
    <Card className="hidden lg:block max-w-md p-4 bg-white">
      <div className="flex items-center justify-between gap-3 border-b border-[#e3e8f2] pb-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#eef5ff] text-[#0066ff]">
            <Wine className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#4a5d80]">
              Cuenta de barra
            </p>
            <p className="text-sm font-bold text-[#0a1f4d]">Mesa 7 · Carlos</p>
          </div>
        </div>

        <Badge variant="info">Pendiente por servir: {pendingCount}</Badge>
      </div>

      <div className="mt-3 space-y-2 text-sm">
        {PREVIEW_ITEMS.map((item) => (
          <div key={item.name} className="flex items-center justify-between text-[#0a1f4d]">
            <span className="font-medium">{item.name}</span>
            <span className="text-xs font-medium text-[#4a5d80]">
              {item.paid} {item.paid === 1 ? 'pagada' : 'pagadas'} / {item.dispatched}{' '}
              {item.dispatched === 1 ? 'despachada' : 'despachadas'}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-[#e3e8f2] pt-2.5">
        <span className="text-xs font-medium text-[#4a5d80]">Total pagado</span>
        <span className="font-display text-base font-bold text-[#0a1f4d]">
          {formatUsd(TOTAL_CENTS)} USD
        </span>
      </div>
    </Card>
  )
}
