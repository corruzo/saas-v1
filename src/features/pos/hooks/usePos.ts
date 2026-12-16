import { useCallback, useEffect, useMemo, useState } from 'react'
import type { OrderChannel, PaymentMethod } from '@/db/types'
import { useAuth } from '@/features/auth/context/useAuth'
import type { AuthFeedback } from '@/features/auth/hooks/useAuthForms'
import { dexieContactsRepository } from '@/features/contactos/services/dexieContactsRepository'
import type { ContactRecord } from '@/features/contactos/types/contacts.types'
import { dexieInventoryRepository } from '@/features/inventario/services/dexieInventoryRepository'
import type { CategoryRecord, ProductRecord } from '@/features/inventario/types/inventory.types'
import {
  BAG_EXTRA_PRODUCT_ID,
  DEFAULT_BAG_PRICE_CENTS,
  dexiePosRepository,
} from '@/features/pos/services/dexiePosRepository'
import type {
  CartDisplayItem,
  OrderWithItems,
  PosRepository,
} from '@/features/pos/types/pos.types'

export function usePos(repository: PosRepository = dexiePosRepository) {
  const { session } = useAuth()
  const [products, setProducts] = useState<ProductRecord[]>([])
  const [categories, setCategories] = useState<CategoryRecord[]>([])
  const [clients, setClients] = useState<ContactRecord[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('todas')

  const [cart, setCart] = useState<CartDisplayItem[]>([])
  const [canal, setCanal] = useState<OrderChannel>('barra')
  const [mesaOReferencia, setMesaOReferencia] = useState('')
  const [clienteId, setClienteId] = useState('')
  const [metodoPago, setMetodoPago] = useState<PaymentMethod>('efectivo_usd')
  const [despacharDeInmediato, setDespacharDeInmediato] = useState(false)

  const [isLoading, setIsLoading] = useState(true)
  const [isCharging, setIsCharging] = useState(false)
  const [feedback, setFeedback] = useState<AuthFeedback | null>(null)
  const [lastReceipt, setLastReceipt] = useState<OrderWithItems | null>(null)

  const reloadCatalog = useCallback(async () => {
    if (!session) return
    const [prodRes, catRes, contactRes] = await Promise.all([
      dexieInventoryRepository.listProducts(session.empresaId, session.usuarioId),
      dexieInventoryRepository.listCategories(session.empresaId, session.usuarioId),
      dexieContactsRepository.listByEmpresa(session.empresaId, session.usuarioId),
    ])
    if (prodRes.ok && prodRes.data) setProducts(prodRes.data)
    if (catRes.ok && catRes.data) setCategories(catRes.data)
    if (contactRes.ok && contactRes.data) {
      setClients(contactRes.data.filter((c) => c.esCliente))
    }
  }, [session])

  useEffect(() => {
    if (!session) return
    let active = true
    Promise.all([
      dexieInventoryRepository.listProducts(session.empresaId, session.usuarioId),
      dexieInventoryRepository.listCategories(session.empresaId, session.usuarioId),
      dexieContactsRepository.listByEmpresa(session.empresaId, session.usuarioId),
    ])
      .then(([prodRes, catRes, contactRes]) => {
        if (!active) return
        if (prodRes.ok && prodRes.data) setProducts(prodRes.data)
        if (catRes.ok && catRes.data) setCategories(catRes.data)
        if (contactRes.ok && contactRes.data) {
          setClients(contactRes.data.filter((c) => c.esCliente))
        }
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => {
      active = false
    }
  }, [session])

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return products.filter((p) => {
      if (categoryFilter !== 'todas' && (p.categoriaId ?? '') !== categoryFilter) return false
      if (!query) return true
      return (
        p.nombre.toLowerCase().includes(query) ||
        (p.codigoBarras?.toLowerCase().includes(query) ?? false)
      )
    })
  }, [products, categoryFilter, searchQuery])

  const totalCents = useMemo(
    () => cart.reduce((sum, item) => sum + item.precioUnitarioCents * item.cantidad, 0),
    [cart],
  )

  const handleCanalChange = useCallback((nextCanal: OrderChannel) => {
    setCanal(nextCanal)
    setDespacharDeInmediato(nextCanal === 'llevar')
  }, [])

  const addToCart = useCallback((product: ProductRecord) => {
    setFeedback(null)
    if (product.stockActual <= 0) {
      setFeedback({ type: 'error', message: `"${product.nombre}" no tiene stock disponible.` })
      return
    }

    setCart((prev) => {
      const existing = prev.find((i) => i.productoId === product.id)
      if (existing) {
        if (existing.cantidad >= product.stockActual) {
          setFeedback({
            type: 'error',
            message: `Máximo disponible para "${product.nombre}": ${product.stockActual}.`,
          })
          return prev
        }
        return prev.map((i) =>
          i.productoId === product.id ? { ...i, cantidad: i.cantidad + 1 } : i,
        )
      }
      return [
        ...prev,
        {
          productoId: product.id,
          nombre: product.nombre,
          unidad: product.unidad,
          precioUnitarioCents: product.precioCents,
          stockDisponible: product.stockActual,
          cantidad: 1,
        },
      ]
    })
  }, [])

  const updateCartQuantity = useCallback((productoId: string, delta: number) => {
    setFeedback(null)
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.productoId !== productoId) return item
          const nextQty = item.cantidad + delta
          if (nextQty > item.stockDisponible) {
            setFeedback({
              type: 'error',
              message: `Stock disponible: ${item.stockDisponible}.`,
            })
            return item
          }
          return { ...item, cantidad: nextQty }
        })
        .filter((item) => item.cantidad > 0),
    )
  }, [])

  const removeFromCart = useCallback((productoId: string) => {
    setFeedback(null)
    setCart((prev) => prev.filter((item) => item.productoId !== productoId))
  }, [])

  const addBagToCart = useCallback(() => {
    setFeedback(null)
    const inventoryBag = products.find(
      (p) => p.nombre.toLowerCase().includes('bolsa') && p.stockActual > 0,
    )
    if (inventoryBag) {
      addToCart(inventoryBag)
      return
    }

    setCart((prev) => {
      const existing = prev.find((i) => i.productoId === BAG_EXTRA_PRODUCT_ID)
      if (existing) {
        return prev.map((i) =>
          i.productoId === BAG_EXTRA_PRODUCT_ID ? { ...i, cantidad: i.cantidad + 1 } : i,
        )
      }
      return [
        ...prev,
        {
          productoId: BAG_EXTRA_PRODUCT_ID,
          nombre: 'Bolsa',
          unidad: 'Unidad',
          precioUnitarioCents: DEFAULT_BAG_PRICE_CENTS,
          stockDisponible: 999,
          cantidad: 1,
        },
      ]
    })
  }, [products, addToCart])

  const clearCart = useCallback(() => {
    setCart([])
    setMesaOReferencia('')
    setClienteId('')
    setFeedback(null)
  }, [])

  const checkout = useCallback(async () => {
    if (!session) return { ok: false }
    if (cart.length === 0) {
      setFeedback({ type: 'error', message: 'Agrega productos al ticket antes de cobrar.' })
      return { ok: false }
    }

    setFeedback(null)
    setIsCharging(true)
    try {
      const selectedClient = clients.find((c) => c.id === clienteId)
      const res = await repository.createSaleOrder(session.empresaId, session.usuarioId, {
        canal,
        mesaOReferencia:
          mesaOReferencia.trim() || (canal === 'llevar' ? 'Para llevar' : 'Barra'),
        clienteId: selectedClient?.id,
        clienteNombre: selectedClient?.nombre,
        metodoPago,
        despacharDeInmediato,
        items: cart.map((item) => ({
          productoId: item.productoId,
          cantidad: item.cantidad,
        })),
      })

      if (res.ok && res.data) {
        setLastReceipt(res.data)
        setCart([])
        setMesaOReferencia('')
        setClienteId('')
        await reloadCatalog()
      } else {
        setFeedback({ type: 'error', message: res.message })
      }
      return res
    } finally {
      setIsCharging(false)
    }
  }, [
    session,
    cart,
    clients,
    clienteId,
    repository,
    canal,
    mesaOReferencia,
    metodoPago,
    despacharDeInmediato,
    reloadCatalog,
  ])

  return {
    products: filteredProducts,
    allProductsCount: products.length,
    categories,
    clients,
    searchQuery,
    setSearchQuery,
    categoryFilter,
    setCategoryFilter,
    cart,
    canal,
    setCanal: handleCanalChange,
    mesaOReferencia,
    setMesaOReferencia,
    clienteId,
    setClienteId,
    metodoPago,
    setMetodoPago,
    despacharDeInmediato,
    setDespacharDeInmediato,
    totalCents,
    isLoading,
    isCharging,
    feedback,
    lastReceipt,
    closeReceipt: () => setLastReceipt(null),
    addToCart,
    addBagToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    checkout,
  }
}
