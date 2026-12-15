import { cn } from '@/lib/utils'

interface BrindoLogoProps {
  className?: string
  size?: 'sm' | 'md'
}

/**
 * Wordmark principal de Brindo POS: "Brindo" en cursiva negrita azul + "POS" en peso ligero.
 */
export function BrindoLogo({ className, size = 'md' }: BrindoLogoProps) {
  const textSize = size === 'sm' ? 'text-xl' : 'text-[26px]'

  return (
    <span className={cn('inline-flex items-baseline gap-1.5 select-none', className)}>
      <span
        className={cn(
          'font-display font-extrabold italic tracking-tight text-[#0066ff] leading-none',
          textSize,
        )}
      >
        Brindo
      </span>
      <span
        className={cn(
          'font-display font-light tracking-[0.14em] text-[#0a1f4d] leading-none',
          size === 'sm' ? 'text-sm' : 'text-lg',
        )}
      >
        POS
      </span>
    </span>
  )
}
