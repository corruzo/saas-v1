import { useCallback, useState } from 'react'
import type {
  AuthRepository,
  AuthView,
  LoginInput,
  RecoverPasswordInput,
  RegisterBusinessInput,
} from '@/features/auth/types/auth.types'
import { mockAuthRepository } from '@/features/auth/services/mockAuthRepository'

export interface AuthFeedback {
  type: 'error' | 'success'
  message: string
}

export function useAuthForms(repository: AuthRepository = mockAuthRepository) {
  const [view, setView] = useState<AuthView>('login')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [feedback, setFeedback] = useState<AuthFeedback | null>(null)

  const switchView = useCallback((nextView: AuthView) => {
    setFeedback(null)
    setView(nextView)
  }, [])

  const submitLogin = useCallback(
    async (values: LoginInput) => {
      setFeedback(null)
      setIsSubmitting(true)
      try {
        const result = await repository.login(values)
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

  const submitRegister = useCallback(
    async (values: RegisterBusinessInput) => {
      setFeedback(null)
      setIsSubmitting(true)
      try {
        const normalizedRif = values.rif?.trim() ? values.rif.trim().toUpperCase() : undefined
        const result = await repository.registerBusiness({
          ...values,
          rif: normalizedRif,
        })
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

  const submitRecover = useCallback(
    async (values: RecoverPasswordInput) => {
      setFeedback(null)
      setIsSubmitting(true)
      try {
        const result = await repository.requestPasswordRecovery(values)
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

  return {
    view,
    isSubmitting,
    feedback,
    switchView,
    submitLogin,
    submitRegister,
    submitRecover,
  }
}
