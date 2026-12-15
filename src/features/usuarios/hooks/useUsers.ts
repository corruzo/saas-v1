import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '@/features/auth/context/useAuth'
import type { AuthFeedback } from '@/features/auth/hooks/useAuthForms'
import { dexieUsersRepository } from '@/features/usuarios/services/dexieUsersRepository'
import type {
  CreateUserInput,
  ResetUserPasswordInput,
  UpdateUserInput,
  UserSummary,
  UsersRepository,
} from '@/features/usuarios/types/users.types'

export function useUsers(repository: UsersRepository = dexieUsersRepository) {
  const { session } = useAuth()
  const [users, setUsers] = useState<UserSummary[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isMutating, setIsMutating] = useState(false)
  const [feedback, setFeedback] = useState<AuthFeedback | null>(null)

  const reloadUsers = useCallback(async () => {
    if (!session) return
    setIsLoading(true)
    try {
      const res = await repository.listByEmpresa(session.empresaId, session.usuarioId)
      if (res.ok && res.data) {
        setUsers(res.data)
      } else {
        setFeedback({ type: 'error', message: res.message })
      }
    } finally {
      setIsLoading(false)
    }
  }, [repository, session])

  useEffect(() => {
    if (!session) return
    let active = true
    repository
      .listByEmpresa(session.empresaId, session.usuarioId)
      .then((res) => {
        if (!active) return
        if (res.ok && res.data) {
          setUsers(res.data)
        } else {
          setFeedback({ type: 'error', message: res.message })
        }
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => {
      active = false
    }
  }, [repository, session])

  const createUser = useCallback(
    async (input: CreateUserInput) => {
      if (!session) return { ok: false, message: 'Sin sesión.' }
      setFeedback(null)
      setIsMutating(true)
      try {
        const res = await repository.createUser(session.empresaId, session.usuarioId, input)
        setFeedback({ type: res.ok ? 'success' : 'error', message: res.message })
        if (res.ok) await reloadUsers()
        return res
      } finally {
        setIsMutating(false)
      }
    },
    [repository, session, reloadUsers],
  )

  const updateUser = useCallback(
    async (targetId: string, input: UpdateUserInput) => {
      if (!session) return { ok: false, message: 'Sin sesión.' }
      setFeedback(null)
      setIsMutating(true)
      try {
        const res = await repository.updateUser(
          session.empresaId,
          session.usuarioId,
          targetId,
          input,
        )
        setFeedback({ type: res.ok ? 'success' : 'error', message: res.message })
        if (res.ok) await reloadUsers()
        return res
      } finally {
        setIsMutating(false)
      }
    },
    [repository, session, reloadUsers],
  )

  const toggleUserActive = useCallback(
    async (targetId: string, activo: boolean) => {
      if (!session) return { ok: false, message: 'Sin sesión.' }
      setFeedback(null)
      setIsMutating(true)
      try {
        const res = await repository.toggleUserActive(
          session.empresaId,
          session.usuarioId,
          targetId,
          activo,
        )
        setFeedback({ type: res.ok ? 'success' : 'error', message: res.message })
        if (res.ok) await reloadUsers()
        return res
      } finally {
        setIsMutating(false)
      }
    },
    [repository, session, reloadUsers],
  )

  const deleteUser = useCallback(
    async (targetId: string) => {
      if (!session) return { ok: false, message: 'Sin sesión.' }
      setFeedback(null)
      setIsMutating(true)
      try {
        const res = await repository.deleteUser(session.empresaId, session.usuarioId, targetId)
        setFeedback({ type: res.ok ? 'success' : 'error', message: res.message })
        if (res.ok) await reloadUsers()
        return res
      } finally {
        setIsMutating(false)
      }
    },
    [repository, session, reloadUsers],
  )

  const resetUserPassword = useCallback(
    async (targetId: string, input: ResetUserPasswordInput) => {
      if (!session) return { ok: false, message: 'Sin sesión.' }
      setFeedback(null)
      setIsMutating(true)
      try {
        const res = await repository.resetUserPassword(
          session.empresaId,
          session.usuarioId,
          targetId,
          input,
        )
        setFeedback({ type: res.ok ? 'success' : 'error', message: res.message })
        return res
      } finally {
        setIsMutating(false)
      }
    },
    [repository, session],
  )

  return {
    users,
    isLoading,
    isMutating,
    feedback,
    setFeedback,
    createUser,
    updateUser,
    toggleUserActive,
    deleteUser,
    resetUserPassword,
  }
}
