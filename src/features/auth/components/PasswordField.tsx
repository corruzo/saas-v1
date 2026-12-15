import { type InputHTMLAttributes, forwardRef, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Input } from '@/components/ui/input'

interface PasswordFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  hasError?: boolean
}

export const PasswordField = forwardRef<HTMLInputElement, PasswordFieldProps>(
  ({ hasError = false, className, ...props }, ref) => {
    const [visible, setVisible] = useState(false)

    return (
      <div className="relative">
        <Input
          ref={ref}
          type={visible ? 'text' : 'password'}
          hasError={hasError}
          className={className ? `pr-24 ${className}` : 'pr-24'}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          className="absolute inset-y-1.5 right-1.5 inline-flex items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-[#4a5d80] hover:bg-[#f4f6fa] hover:text-[#0a1f4d] focus-visible:outline-2 focus-visible:outline-[#0066ff]"
          aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
        >
          {visible ? (
            <>
              <EyeOff className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>Ocultar</span>
            </>
          ) : (
            <>
              <Eye className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>Mostrar</span>
            </>
          )}
        </button>
      </div>
    )
  },
)

PasswordField.displayName = 'PasswordField'
