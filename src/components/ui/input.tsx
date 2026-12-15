import { type InputHTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/utils'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = 'text', hasError = false, ...props }, ref) => {
    return (
      <input
        ref={ref}
        type={type}
        aria-invalid={hasError || undefined}
        className={cn(
          'flex h-11 w-full rounded-[11px] border bg-white px-3.5 py-2 text-[15px] text-[#0a1f4d] placeholder:text-[#7f90ae] transition-colors',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066ff]/25 focus-visible:border-[#0066ff]',
          'disabled:cursor-not-allowed disabled:bg-[#f4f6fa] disabled:opacity-70',
          hasError
            ? 'border-red-500 focus-visible:border-red-500 focus-visible:ring-red-500/20'
            : 'border-[#e3e8f2]',
          className,
        )}
        {...props}
      />
    )
  },
)

Input.displayName = 'Input'
