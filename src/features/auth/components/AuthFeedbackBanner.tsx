import { AlertCircle, CheckCircle2 } from 'lucide-react'
import type { AuthFeedback } from '@/features/auth/hooks/useAuthForms'

interface AuthFeedbackBannerProps {
  feedback: AuthFeedback | null
}

export function AuthFeedbackBanner({ feedback }: AuthFeedbackBannerProps) {
  if (!feedback) return null

  const isError = feedback.type === 'error'

  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={
        isError
          ? 'flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800'
          : 'flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm text-emerald-800'
      }
    >
      {isError ? (
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" strokeWidth={1.75} />
      ) : (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" strokeWidth={1.75} />
      )}
      <span className="leading-snug font-medium">{feedback.message}</span>
    </div>
  )
}
