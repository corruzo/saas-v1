import { useCallback, useState } from 'react'
import { useAuth } from '@/features/auth/context/useAuth'
import { dexieAuthRepository } from '@/features/auth/services/dexieAuthRepository'
import type {
  AuthRepository,
  AuthView,
  LoginInput,
  OnboardingInput,
  RecoverPasswordInput,
} from '@/features/auth/types/auth.types'
import { importLocalBackup } from '@/features/backup/services/backupService'

export interface AuthFeedback {
  type: 'error' | 'success'
  message: string
}

export function useAuthForms(repository: AuthRepository = dexieAuthRepository) {
  const { business, setBusiness, setSession, refreshAuthState } = useAuth()
  const [subView, setSubView] = useState<'login' | 'recover'>('login')
  const [onboardingRecoveryCode, setOnboardingRecoveryCode] = useState<string | null>(null)
  const [ownerEmailHint, setOwnerEmailHint] = useState<string>('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [feedback, setFeedback] = useState<AuthFeedback | null>(null)

  const view: AuthView = !business || onboardingRecoveryCode ? 'onboarding' : subView

  const switchView = useCallback((nextView: 'login' | 'recover') => {
    setFeedback(null)
    setSubView(nextView)
  }, [])

  const submitOnboarding = useCallback(
    async (values: OnboardingInput) => {
      setFeedback(null)
      setIsSubmitting(true)
      try {
        const result = await repository.completeOnboarding(values)
        if (result.ok && result.data) {
          setBusiness(result.data.business)
          setOnboardingRecoveryCode(result.data.recoveryCode)
          setOwnerEmailHint(values.correo.trim().toLowerCase())
        } else {
          setFeedback({ type: 'error', message: result.message })
        }
        return result
      } finally {
        setIsSubmitting(false)
      }
    },
    [repository, setBusiness],
  )

  const proceedToLoginAfterOnboarding = useCallback(() => {
    setFeedback(null)
    setOnboardingRecoveryCode(null)
    setSubView('login')
  }, [])

  const submitLogin = useCallback(
    async (values: LoginInput) => {
      setFeedback(null)
      setIsSubmitting(true)
      try {
        const result = await repository.login(values)
        if (result.ok && result.data) {
          setSession(result.data)
        } else {
          setFeedback({ type: 'error', message: result.message })
        }
        return result
      } finally {
        setIsSubmitting(false)
      }
    },
    [repository, setSession],
  )

  const submitRecover = useCallback(
    async (values: RecoverPasswordInput) => {
      setFeedback(null)
      setIsSubmitting(true)
      try {
        const result = await repository.resetPasswordWithRecoveryCode(values)
        setFeedback({
          type: result.ok ? 'success' : 'error',
          message: result.message,
        })
        return result
      } finally {
        setIsSubmitting(false)
      }
    },
    [repository],
  )

  const importBackupFromFile = useCallback(
    async (file: File) => {
      setFeedback(null)
      setIsSubmitting(true)
      try {
        const raw = await file.text()
        const stats = await importLocalBackup(raw)
        await refreshAuthState()
        setOnboardingRecoveryCode(null)
        setSubView('login')
        setFeedback({
          type: 'success',
          message: `Respaldo restaurado (${stats.empresasCount} local, ${stats.usuariosCount} usuarios). Ya puedes iniciar sesión.`,
        })
      } catch (err) {
        const message = err instanceof Error ? err.message : 'No se pudo importar el respaldo.'
        setFeedback({ type: 'error', message })
      } finally {
        setIsSubmitting(false)
      }
    },
    [refreshAuthState],
  )

  return {
    view,
    business,
    onboardingRecoveryCode,
    ownerEmailHint,
    isSubmitting,
    feedback,
    switchView,
    submitOnboarding,
    proceedToLoginAfterOnboarding,
    submitLogin,
    submitRecover,
    importBackupFromFile,
  }
}
