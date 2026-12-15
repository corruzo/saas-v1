import { useCallback, useState } from 'react'
import { useAuth } from '@/features/auth/context/useAuth'
import type { AuthFeedback } from '@/features/auth/hooks/useAuthForms'
import { dexieSettingsRepository } from '@/features/configuracion/services/dexieSettingsRepository'
import type {
  ChangePasswordInput,
  SettingsRepository,
  UpdateBusinessInput,
  UpdateProfileInput,
} from '@/features/configuracion/types/settings.types'

export function useSettings(repository: SettingsRepository = dexieSettingsRepository) {
  const { session, business, refreshAuthState } = useAuth()
  const [profileFeedback, setProfileFeedback] = useState<AuthFeedback | null>(null)
  const [passwordFeedback, setPasswordFeedback] = useState<AuthFeedback | null>(null)
  const [businessFeedback, setBusinessFeedback] = useState<AuthFeedback | null>(null)
  const [recoveryFeedback, setRecoveryFeedback] = useState<AuthFeedback | null>(null)
  const [newRecoveryCode, setNewRecoveryCode] = useState<string | null>(null)
  const [busySection, setBusySection] = useState<
    'profile' | 'password' | 'business' | 'recovery' | null
  >(null)

  const isOwner = session?.rol === 'Propietario'

  const saveProfile = useCallback(
    async (values: UpdateProfileInput) => {
      if (!session) return { ok: false }
      setProfileFeedback(null)
      setBusySection('profile')
      try {
        const result = await repository.updateOwnProfile(
          session.usuarioId,
          session.empresaId,
          values,
        )
        setProfileFeedback({
          type: result.ok ? 'success' : 'error',
          message: result.message,
        })
        if (result.ok) {
          await refreshAuthState()
        }
        return result
      } finally {
        setBusySection(null)
      }
    },
    [repository, session, refreshAuthState],
  )

  const verifyCurrentPassword = useCallback(
    async (contrasenaActual: string) => {
      if (!session) return { ok: false }
      setPasswordFeedback(null)
      setBusySection('password')
      try {
        const result = await repository.verifyOwnPassword(session.usuarioId, contrasenaActual)
        if (!result.ok) {
          setPasswordFeedback({
            type: 'error',
            message: result.message,
          })
        }
        return result
      } finally {
        setBusySection(null)
      }
    },
    [repository, session],
  )

  const savePassword = useCallback(
    async (values: ChangePasswordInput) => {
      if (!session) return { ok: false }
      setPasswordFeedback(null)
      setBusySection('password')
      try {
        const result = await repository.changeOwnPassword(session.usuarioId, values)
        setPasswordFeedback({
          type: result.ok ? 'success' : 'error',
          message: result.message,
        })
        return result
      } finally {
        setBusySection(null)
      }
    },
    [repository, session],
  )

  const saveBusiness = useCallback(
    async (values: UpdateBusinessInput) => {
      if (!session) return { ok: false }
      setBusinessFeedback(null)
      setBusySection('business')
      try {
        const result = await repository.updateBusinessProfile(
          session.empresaId,
          session.usuarioId,
          values,
        )
        setBusinessFeedback({
          type: result.ok ? 'success' : 'error',
          message: result.message,
        })
        if (result.ok) {
          await refreshAuthState()
        }
        return result
      } finally {
        setBusySection(null)
      }
    },
    [repository, session, refreshAuthState],
  )

  const generateNewRecoveryCode = useCallback(async () => {
    if (!session) return { ok: false }
    setRecoveryFeedback(null)
    setNewRecoveryCode(null)
    setBusySection('recovery')
    try {
      const result = await repository.regenerateRecoveryCode(
        session.empresaId,
        session.usuarioId,
      )
      setRecoveryFeedback({
        type: result.ok ? 'success' : 'error',
        message: result.message,
      })
      if (result.ok && result.data) {
        setNewRecoveryCode(result.data.recoveryCode)
      }
      return result
    } finally {
      setBusySection(null)
    }
  }, [repository, session])

  return {
    session,
    business,
    isOwner,
    busySection,
    profileFeedback,
    passwordFeedback,
    businessFeedback,
    recoveryFeedback,
    newRecoveryCode,
    saveProfile,
    verifyCurrentPassword,
    savePassword,
    saveBusiness,
    generateNewRecoveryCode,
  }
}
