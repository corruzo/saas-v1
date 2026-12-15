import { useCallback, useEffect, useMemo, useState } from 'react'
import { useAuth } from '@/features/auth/context/useAuth'
import type { AuthFeedback } from '@/features/auth/hooks/useAuthForms'
import { dexieContactsRepository } from '@/features/contactos/services/dexieContactsRepository'
import type {
  ContactFilter,
  ContactInput,
  ContactRecord,
  ContactsRepository,
} from '@/features/contactos/types/contacts.types'

export function useContacts(repository: ContactsRepository = dexieContactsRepository) {
  const { session } = useAuth()
  const [contacts, setContacts] = useState<ContactRecord[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [filter, setFilter] = useState<ContactFilter>('todos')
  const [isLoading, setIsLoading] = useState(true)
  const [isMutating, setIsMutating] = useState(false)
  const [feedback, setFeedback] = useState<AuthFeedback | null>(null)

  const reloadContacts = useCallback(async () => {
    if (!session) return
    setIsLoading(true)
    try {
      const res = await repository.listByEmpresa(session.empresaId, session.usuarioId)
      if (res.ok && res.data) {
        setContacts(res.data)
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
          setContacts(res.data)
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

  const filteredContacts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return contacts.filter((c) => {
      if (filter === 'clientes' && !c.esCliente) return false
      if (filter === 'proveedores' && !c.esProveedor) return false
      if (filter === 'ambos' && !(c.esCliente && c.esProveedor)) return false

      if (!query) return true
      return (
        c.nombre.toLowerCase().includes(query) ||
        (c.documento?.toLowerCase().includes(query) ?? false) ||
        (c.telefono?.toLowerCase().includes(query) ?? false) ||
        (c.correo?.toLowerCase().includes(query) ?? false)
      )
    })
  }, [contacts, filter, searchQuery])

  const createContact = useCallback(
    async (input: ContactInput) => {
      if (!session) return { ok: false, message: 'Sin sesión.' }
      setFeedback(null)
      setIsMutating(true)
      try {
        const res = await repository.createContact(session.empresaId, session.usuarioId, input)
        setFeedback({ type: res.ok ? 'success' : 'error', message: res.message })
        if (res.ok) await reloadContacts()
        return res
      } finally {
        setIsMutating(false)
      }
    },
    [repository, session, reloadContacts],
  )

  const updateContact = useCallback(
    async (contactId: string, input: ContactInput) => {
      if (!session) return { ok: false, message: 'Sin sesión.' }
      setFeedback(null)
      setIsMutating(true)
      try {
        const res = await repository.updateContact(
          session.empresaId,
          session.usuarioId,
          contactId,
          input,
        )
        setFeedback({ type: res.ok ? 'success' : 'error', message: res.message })
        if (res.ok) await reloadContacts()
        return res
      } finally {
        setIsMutating(false)
      }
    },
    [repository, session, reloadContacts],
  )

  const deleteContact = useCallback(
    async (contactId: string) => {
      if (!session) return { ok: false, message: 'Sin sesión.' }
      setFeedback(null)
      setIsMutating(true)
      try {
        const res = await repository.deleteContact(session.empresaId, session.usuarioId, contactId)
        setFeedback({ type: res.ok ? 'success' : 'error', message: res.message })
        if (res.ok) await reloadContacts()
        return res
      } finally {
        setIsMutating(false)
      }
    },
    [repository, session, reloadContacts],
  )

  return {
    contacts,
    filteredContacts,
    searchQuery,
    setSearchQuery,
    filter,
    setFilter,
    isLoading,
    isMutating,
    feedback,
    setFeedback,
    createContact,
    updateContact,
    deleteContact,
  }
}
