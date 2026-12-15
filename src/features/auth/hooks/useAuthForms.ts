import { useCallback, useState } from 'react'
import {
  DEMO_CONFIGURED_BUSINESS,
  mockAuthRepository,
} from '@/features/auth/services/mockAuthRepository'
import type {
  AuthRepository,
  AuthView,
  LocalBusinessProfile,
  LoginInput,
  OnboardingInput,
  RecoverPasswordInput,
} from '@/features/auth/types/auth.types'

export interface AuthFeedback {
  type: 'error' | 'success'
  message: string
}

export function useAuthForms(repository: AuthRepository = mockAuthRepository) {
  const [view, setView] = useState<AuthView>('onboarding')
  const [configuredBusiness, setConfiguredBusiness] = useState<LocalBusinessProfile | null>(null)
  const [ownerEmailHint, setOwnerEmailHint] = useState<string>('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [feedback, setFeedback] = useState<AuthFeedback | null>(null)

  const switchView = useCallback((nextView: AuthView) => {
    setFeedback(null)
    setView(nextView)
  }, [])

  const submitOnboarding = useCallback(
    async (values: OnboardingInput) => {
      setFeedback(null)
      setIsSubmitting(true)
      try {
        const normalizedRif = values.rif?.trim() ? values.rif.trim().toUpperCase() : undefined
        const result = await repository.completeOnboarding({
          ...values,
          rif: normalizedRif,
        })
        if (result.ok && result.data) {
          setConfiguredBusiness(result.data)
          setOwnerEmailHint(values.correo)
        }
        return result
      } finally {
        setIsSubmitting(false)
      }
    },
    [repository],
  )

  const proceedToLoginAfterOnboarding = useCallback(() => {
    setFeedback(null)
    setView('login')
  }, [])

  const previewConfiguredLogin = useCallback(() => {
    setFeedback(null)
    setConfiguredBusiness((prev) => prev ?? DEMO_CONFIGURED_BUSINESS)
    setView('login')
  }, [])

  const resetToOnboarding = useCallback(() => {
    setFeedback(null)
    setConfiguredBusiness(null)
    setOwnerEmailHint('')
    setView('onboarding')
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
    configuredBusiness,
    ownerEmailHint,
    isSubmitting,
    feedback,
    switchView,
    submitOnboarding,
    proceedToLoginAfterOnboarding,
    previewConfiguredLogin,
    resetToOnboarding,
    submitLogin,
    submitRecover,
  }
}
