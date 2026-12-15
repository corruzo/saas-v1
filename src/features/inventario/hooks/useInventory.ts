import { useCallback, useEffect, useMemo, useState } from 'react'
import { useAuth } from '@/features/auth/context/useAuth'
import type { AuthFeedback } from '@/features/auth/hooks/useAuthForms'
import { dexieInventoryRepository } from '@/features/inventario/services/dexieInventoryRepository'
import type {
  CategoryRecord,
  CreateProductInput,
  ExcelImportRowData,
  InventoryRepository,
  ProductRecord,
  RegisterMovementInput,
  StockMovementRecord,
  UpdateProductInput,
} from '@/features/inventario/types/inventory.types'

const PAGE_SIZE = 10

export function useInventory(repository: InventoryRepository = dexieInventoryRepository) {
  const { session } = useAuth()
  const [categories, setCategories] = useState<CategoryRecord[]>([])
  const [products, setProducts] = useState<ProductRecord[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<string>('todas')
  const [lowStockOnly, setLowStockOnly] = useState(false)
  const [page, setPage] = useState(1)
  const [isLoading, setIsLoading] = useState(true)
  const [isMutating, setIsMutating] = useState(false)
  const [feedback, setFeedback] = useState<AuthFeedback | null>(null)

  const reloadAll = useCallback(async () => {
    if (!session) return
    setIsLoading(true)
    try {
      const [catRes, prodRes] = await Promise.all([
        repository.listCategories(session.empresaId, session.usuarioId),
        repository.listProducts(session.empresaId, session.usuarioId),
      ])
      if (catRes.ok && catRes.data) setCategories(catRes.data)
      if (prodRes.ok && prodRes.data) setProducts(prodRes.data)
    } finally {
      setIsLoading(false)
    }
  }, [repository, session])

  useEffect(() => {
    if (!session) return
    let active = true
    Promise.all([
      repository.listCategories(session.empresaId, session.usuarioId),
      repository.listProducts(session.empresaId, session.usuarioId),
    ])
      .then(([catRes, prodRes]) => {
        if (!active) return
        if (catRes.ok && catRes.data) setCategories(catRes.data)
        if (prodRes.ok && prodRes.data) setProducts(prodRes.data)
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [repository, session])

  const categoryNameMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c.nombre])),
    [categories],
  )

  const lowStockCount = useMemo(
    () => products.filter((p) => p.stockActual <= p.stockMinimo).length,
    [products],
  )

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return products.filter((p) => {
      if (categoryFilter !== 'todas' && (p.categoriaId ?? '') !== categoryFilter) return false
      if (lowStockOnly && p.stockActual > p.stockMinimo) return false
      if (!query) return true
      return (
        p.nombre.toLowerCase().includes(query) ||
        (p.codigoBarras?.toLowerCase().includes(query) ?? false)
      )
    })
  }, [products, categoryFilter, lowStockOnly, searchQuery])

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const paginatedProducts = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE
    return filteredProducts.slice(start, start + PAGE_SIZE)
  }, [filteredProducts, safePage])

  const handleSearchChange = useCallback((value: string) => {
    setSearchQuery(value)
    setPage(1)
  }, [])

  const handleCategoryFilterChange = useCallback((value: string) => {
    setCategoryFilter(value)
    setPage(1)
  }, [])

  const handleToggleLowStock = useCallback(() => {
    setLowStockOnly((prev) => !prev)
    setPage(1)
  }, [])

  const createCategory = useCallback(
    async (nombre: string) => {
      if (!session) return { ok: false, message: 'Sin sesión.' }
      setIsMutating(true)
      try {
        const res = await repository.createCategory(session.empresaId, session.usuarioId, nombre)
        if (res.ok) await reloadAll()
        return res
      } finally {
        setIsMutating(false)
      }
    },
    [repository, session, reloadAll],
  )

  const updateCategory = useCallback(
    async (categoryId: string, nombre: string) => {
      if (!session) return { ok: false, message: 'Sin sesión.' }
      setIsMutating(true)
      try {
        const res = await repository.updateCategory(
          session.empresaId,
          session.usuarioId,
          categoryId,
          nombre,
        )
        if (res.ok) await reloadAll()
        return res
      } finally {
        setIsMutating(false)
      }
    },
    [repository, session, reloadAll],
  )

  const deleteCategory = useCallback(
    async (categoryId: string) => {
      if (!session) return { ok: false, message: 'Sin sesión.' }
      setIsMutating(true)
      try {
        const res = await repository.deleteCategory(
          session.empresaId,
          session.usuarioId,
          categoryId,
        )
        if (res.ok) await reloadAll()
        return res
      } finally {
        setIsMutating(false)
      }
    },
    [repository, session, reloadAll],
  )

  const createProduct = useCallback(
    async (input: CreateProductInput) => {
      if (!session) return { ok: false, message: 'Sin sesión.' }
      setFeedback(null)
      setIsMutating(true)
      try {
        const res = await repository.createProduct(session.empresaId, session.usuarioId, input)
        setFeedback({ type: res.ok ? 'success' : 'error', message: res.message })
        if (res.ok) await reloadAll()
        return res
      } finally {
        setIsMutating(false)
      }
    },
    [repository, session, reloadAll],
  )

  const updateProduct = useCallback(
    async (productId: string, input: UpdateProductInput) => {
      if (!session) return { ok: false, message: 'Sin sesión.' }
      setFeedback(null)
      setIsMutating(true)
      try {
        const res = await repository.updateProduct(
          session.empresaId,
          session.usuarioId,
          productId,
          input,
        )
        setFeedback({ type: res.ok ? 'success' : 'error', message: res.message })
        if (res.ok) await reloadAll()
        return res
      } finally {
        setIsMutating(false)
      }
    },
    [repository, session, reloadAll],
  )

  const deleteProduct = useCallback(
    async (productId: string) => {
      if (!session) return { ok: false, message: 'Sin sesión.' }
      setFeedback(null)
      setIsMutating(true)
      try {
        const res = await repository.deleteProduct(session.empresaId, session.usuarioId, productId)
        setFeedback({ type: res.ok ? 'success' : 'error', message: res.message })
        if (res.ok) await reloadAll()
        return res
      } finally {
        setIsMutating(false)
      }
    },
    [repository, session, reloadAll],
  )

  const registerMovement = useCallback(
    async (input: RegisterMovementInput) => {
      if (!session) return { ok: false, message: 'Sin sesión.' }
      setFeedback(null)
      setIsMutating(true)
      try {
        const res = await repository.registerMovement(session.empresaId, session.usuarioId, input)
        setFeedback({ type: res.ok ? 'success' : 'error', message: res.message })
        if (res.ok) await reloadAll()
        return res
      } finally {
        setIsMutating(false)
      }
    },
    [repository, session, reloadAll],
  )

  const fetchProductMovements = useCallback(
    async (productId: string): Promise<StockMovementRecord[]> => {
      if (!session) return []
      const res = await repository.listMovements(session.empresaId, session.usuarioId, productId)
      return res.ok && res.data ? res.data : []
    },
    [repository, session],
  )

  const importExcelProducts = useCallback(
    async (rows: ExcelImportRowData[]) => {
      if (!session) return { ok: false, message: 'Sin sesión.' }
      setFeedback(null)
      setIsMutating(true)
      try {
        const res = await repository.importProductsBatch(
          session.empresaId,
          session.usuarioId,
          rows,
        )
        setFeedback({ type: res.ok ? 'success' : 'error', message: res.message })
        if (res.ok) await reloadAll()
        return res
      } finally {
        setIsMutating(false)
      }
    },
    [repository, session, reloadAll],
  )

  return {
    categories,
    categoryNameMap,
    products,
    filteredProducts,
    paginatedProducts,
    lowStockCount,
    searchQuery,
    setSearchQuery: handleSearchChange,
    categoryFilter,
    setCategoryFilter: handleCategoryFilterChange,
    lowStockOnly,
    toggleLowStock: handleToggleLowStock,
    page: safePage,
    totalPages,
    setPage,
    isLoading,
    isMutating,
    feedback,
    setFeedback,
    createCategory,
    updateCategory,
    deleteCategory,
    createProduct,
    updateProduct,
    deleteProduct,
    registerMovement,
    fetchProductMovements,
    importExcelProducts,
  }
}
