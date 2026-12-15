import { HardDrive } from 'lucide-react'
import { BrindoLogo } from '@/components/brand/BrindoLogo'
import { Badge } from '@/components/ui/badge'

export function AuthHeader() {
  return (
    <header className="w-full border-b border-[#e3e8f2]/80 bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <BrindoLogo />

        <Badge variant="neutral">
          <HardDrive className="h-3.5 w-3.5 text-[#0066ff]" strokeWidth={1.75} aria-hidden="true" />
          100% local · USD
        </Badge>
      </div>
    </header>
  )
}
