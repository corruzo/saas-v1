import { type HTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/utils'

export const Card = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'rounded-[22px] border border-[#e3e8f2] bg-white shadow-[0_18px_45px_-24px_rgba(10,31,77,0.16)]',
          className,
        )}
        {...props}
      />
    )
  },
)

Card.displayName = 'Card'
