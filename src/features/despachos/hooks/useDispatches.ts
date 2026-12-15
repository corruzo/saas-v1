import { useCallback, useEffect, useMemo, useState } from 'react'
import { useAuth } from '@/features/auth/context/useAuth'
import type { AuthFeedback } from '@/features/auth/hooks/useAuthForms'
import { dexiePosRepository } from '@/features/pos/services/dexiePosRepository'
import type { OrderWithItems, PosRepository } from '@/features/pos/types/pos.types'

export type DispatchFilter = 'pendientes' | 'despachados' | 'todas'

export function useDispatches(repository: PosRepository = dexiePosRepository) {
  const { session } = useAuth()
  const [orders, setOrders] = useState<OrderWithItems[]>([])
  const [filter, setFilter] = useState<DispatchFilter>('pendientes')
  const [isLoading, setIsLoading] = useState(true)
  const [isMutating, setIsMutating] = useState(false)
  const [feedback, setFeedback] = useState<AuthFeedback | null>(null)

  const reloadOrders = useCallback(async () => {
    if (!session) return
    const res = await repository.listOrdersWithItems(session.empresaId, session.usuarioId)
    if (res.ok && res.data) {
      setOrders(res.data)
    }
  }, [repository, session])

  useEffect(() => {
    if (!session) return
    let active = true
    repository
      .listOrdersWithItems(session.empresaId, session.usuarioId)
      .then((res) => {
        if (!active) return
        if (res.ok && res.data) setOrders(res.data)
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => {
      active = false
    }
  }, [repository, session])

  const pendingOrdersCount = useMemo(
    () => orders.filter((o) => o.order.estadoDespacho !== 'despachado').length,
    [orders],
  )

  const filteredOrders = useMemo(() => {
    return orders.filter((entry) => {
      if (filter === 'pendientes') return entry.order.estadoDespacho !== 'despachado'
      if (filter === 'despachados') return entry.order.estadoDespacho === 'despachado'
      return true
    })
  }, [orders, filter])

  const dispatchOne = useCallback(
    async (ordenId: string, ordenItemId: string) => {
      if (!session) return
      setFeedback(null)
      setIsMutating(true)
      try {
        const res = await repository.dispatchOrderItem(
          session.empresaId,
          session.usuarioId,
          ordenId,
          ordenItemId,
          1,
        )
        setFeedback({ type: res.ok ? 'success' : 'error', message: res.message })
        if (res.ok) await reloadOrders()
      } finally {
        setIsMutating(false)
      }
    },
    [repository, session, reloadOrders],
  )

  const dispatchAll = useCallback(
    async (ordenId: string) => {
      if (!session) return
      setFeedback(null)
      setIsMutating(true)
      try {
        const res = await repository.dispatchAllPendingInOrder(
          session.empresaId,
          session.usuarioId,
          ordenId,
        )
        setFeedback({ type: res.ok ? 'success' : 'error', message: res.message })
        if (res.ok) await reloadOrders()
      } finally {
        setIsMutating(false)
      }
    },
    [repository, session, reloadOrders],
  )

  return {
    orders: filteredOrders,
    totalOrdersCount: orders.length,
    pendingOrdersCount,
    filter,
    setFilter,
    isLoading,
    isMutating,
    feedback,
    dispatchOne,
    dispatchAll,
  }
}
