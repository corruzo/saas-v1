import { X } from 'lucide-react'
import { type ReactNode, useEffect } from 'react'
import { cn } from '@/lib/utils'

interface ModalProps {
  open: boolean
  title: string
  description?: string
  onClose: () => void
  children: ReactNode
  maxWidthClass?: string
}

export function Modal({
  open,
  title,
  description,
  onClose,
  children,
  maxWidthClass = 'max-w-xl',
}: ModalProps) {
  useEffect(() => {
    if (!open) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        className="fixed inset-0 bg-[#0a1f4d]/35 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        className={cn(
          'relative z-10 w-full max-h-[90vh] overflow-y-auto rounded-[22px] border border-[#e3e8f2] bg-white p-6 shadow-[0_24px_60px_-20px_rgba(10,31,77,0.28)]',
          maxWidthClass,
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#e3e8f2] pb-4 mb-5">
          <div>
            <h2 id="modal-title" className="font-display text-xl font-bold text-[#0a1f4d]">
              {title}
            </h2>
            {description && <p className="mt-1 text-sm text-[#4a5d80]">{description}</p>}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#e3e8f2] bg-white text-[#4a5d80] hover:bg-[#f4f6fa] hover:text-[#0a1f4d] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0066ff]"
          >
            <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        {children}
      </div>
    </div>
  )
}
