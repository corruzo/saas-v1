import { cn } from '@/lib/utils'

interface SkeletonProps {
  className?: string
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'rounded-lg bg-[#e3e8f2]/70 motion-safe:animate-pulse',
        className,
      )}
    />
  )
}

interface TableSkeletonProps {
  rows?: number
  columns?: number
}

export function TableSkeleton({ rows = 4, columns = 5 }: TableSkeletonProps) {
  return (
    <div className="divide-y divide-[#e3e8f2]" aria-busy="true" aria-label="Cargando datos">
      {Array.from({ length: rows }).map((_, rowIdx) => (
        <div key={rowIdx} className="flex items-center justify-between gap-4 px-5 py-4">
          {Array.from({ length: columns }).map((__, colIdx) => (
            <Skeleton
              key={colIdx}
              className={colIdx === columns - 1 ? 'h-7 w-8 rounded-full' : 'h-4 flex-1 max-w-[160px]'}
            />
          ))}
        </div>
      ))}
    </div>
  )
}
