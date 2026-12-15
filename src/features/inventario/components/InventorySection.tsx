import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  Package,
  Plus,
  Search,
  Tag,
} from 'lucide-react'
import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { Input } from '@/components/ui/input'
import { TableSkeleton } from '@/components/ui/skeleton'
import { AuthFeedbackBanner } from '@/features/auth/components/AuthFeedbackBanner'
import { useAuth } from '@/features/auth/context/useAuth'
import { CategoriesModal } from '@/features/inventario/components/CategoriesModal'
import { ExcelImportModal } from '@/features/inventario/components/ExcelImportModal'
import { MovementHistoryModal } from '@/features/inventario/components/MovementHistoryModal'
import { ProductFormModal } from '@/features/inventario/components/ProductFormModal'
import { ProductRowActionsDropdown } from '@/features/inventario/components/ProductRowActionsDropdown'
import { StockMovementModal } from '@/features/inventario/components/StockMovementModal'
import { useInventory } from '@/features/inventario/hooks/useInventory'
import {
  canImportInventory,
  canManageProductsAndCategories,
  canRegisterStockMovement,
} from '@/features/inventario/services/inventoryPermissions'
import type { ProductRecord } from '@/features/inventario/types/inventory.types'
import { formatUsd } from '@/lib/money'
import { cn } from '@/lib/utils'

export function InventorySection() {
  const { session } = useAuth()
  const {
    categories,
    categoryNameMap,
    products,
    filteredProducts,
    paginatedProducts,
    lowStockCount,
    searchQuery,
    setSearchQuery,
    categoryFilter,
    setCategoryFilter,
    lowStockOnly,
    toggleLowStock,
    page,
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
  } = useInventory()

  const [productModalOpen, setProductModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<ProductRecord | null>(null)
  const [categoriesModalOpen, setCategoriesModalOpen] = useState(false)
  const [excelModalOpen, setExcelModalOpen] = useState(false)
  const [movementTarget, setMovementTarget] = useState<ProductRecord | null>(null)
  const [historyTarget, setHistoryTarget] = useState<ProductRecord | null>(null)

  if (!session) return null

  const allowManage = canManageProductsAndCategories(session.rol)
  const allowMovements = canRegisterStockMovement(session.rol)
  const allowImport = canImportInventory(session.rol)

  const openCreateModal = () => {
    setFeedback(null)
    setEditingProduct(null)
    setProductModalOpen(true)
  }

  const openEditModal = (product: ProductRecord) => {
    setFeedback(null)
    setEditingProduct(product)
    setProductModalOpen(true)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eef5ff] text-[#0066ff]">
            <Package className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#0a1f4d]">
              Inventario
            </h1>
            <p className="text-sm text-[#4a5d80]">
              Productos en USD, categorías, movimientos de stock y alertas.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {allowManage && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setCategoriesModalOpen(true)}
            >
              <Tag className="h-4 w-4" aria-hidden="true" />
              Categorías
            </Button>
          )}
          {allowImport && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setExcelModalOpen(true)}
            >
              <FileSpreadsheet className="h-4 w-4 text-[#0066ff]" aria-hidden="true" />
              Importar Excel
            </Button>
          )}
          {allowManage && (
            <Button type="button" size="sm" onClick={openCreateModal}>
              <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              Nuevo producto
            </Button>
          )}
        </div>
      </div>

      {/* Filtros y alerta de stock bajo */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center flex-1">
          <div className="relative w-full sm:max-w-xs">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7f90ae]"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar producto o código de barras..."
              className="pl-10 h-10"
              aria-label="Buscar productos"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filtrar por categoría"
            className="h-10 rounded-[11px] border border-[#e3e8f2] bg-white px-3 text-xs font-semibold text-[#0a1f4d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066ff]/25"
          >
            <option value="todas">Todas las categorías</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.nombre}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={toggleLowStock}
          className={cn(
            'inline-flex items-center gap-2 self-start rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
            lowStockOnly
              ? 'border-amber-400 bg-amber-50 text-amber-800'
              : 'border-[#e3e8f2] bg-white text-[#4a5d80] hover:bg-[#f4f6fa]',
          )}
          aria-pressed={lowStockOnly}
        >
          <AlertTriangle
            className={cn('h-3.5 w-3.5', lowStockCount > 0 ? 'text-amber-600' : 'text-[#7f90ae]')}
            aria-hidden="true"
          />
          Stock bajo ({lowStockCount})
        </button>
      </div>

      <AuthFeedbackBanner feedback={feedback} />

      <Card className="overflow-hidden">
        {isLoading ? (
          <TableSkeleton rows={5} columns={6} />
        ) : filteredProducts.length === 0 ? (
          <EmptyState
            icon={Package}
            title={
              products.length === 0
                ? 'Aún no hay productos en inventario'
                : 'Sin productos para tu búsqueda'
            }
            description={
              products.length === 0
                ? 'Crea tu primer producto o importa tu catálogo desde Excel.'
                : 'Cambia el texto de búsqueda, la categoría o el filtro de stock bajo.'
            }
            action={
              products.length === 0 && allowManage ? (
                <Button type="button" size="sm" onClick={openCreateModal}>
                  <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  Nuevo producto
                </Button>
              ) : undefined
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#e3e8f2] bg-[#f4f6fa] text-xs font-semibold uppercase tracking-wider text-[#4a5d80]">
                  <tr>
                    <th className="px-5 py-3.5">Producto</th>
                    <th className="px-5 py-3.5">Categoría</th>
                    <th className="px-5 py-3.5">Costo</th>
                    <th className="px-5 py-3.5">Precio</th>
                    <th className="px-5 py-3.5">Stock</th>
                    <th className="px-5 py-3.5 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e3e8f2]">
                  {paginatedProducts.map((product) => {
                    const isLowStock = product.stockActual <= product.stockMinimo
                    const catName = product.categoriaId
                      ? categoryNameMap.get(product.categoriaId)
                      : undefined

                    return (
                      <tr key={product.id} className="hover:bg-[#f4f6fa]/50">
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-[#0a1f4d]">{product.nombre}</p>
                          <p className="text-xs text-[#4a5d80]">
                            {product.unidad}
                            {product.codigoBarras ? ` · ${product.codigoBarras}` : ''}
                          </p>
                        </td>
                        <td className="px-5 py-3.5">
                          {catName ? (
                            <Badge variant="neutral">{catName}</Badge>
                          ) : (
                            <span className="text-xs text-[#7f90ae]">—</span>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-[#4a5d80]">
                          {formatUsd(product.costoCents)}
                        </td>
                        <td className="px-5 py-3.5 font-semibold text-[#0a1f4d]">
                          {formatUsd(product.precioCents)}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-[#0a1f4d]">{product.stockActual}</span>
                            {isLowStock && <Badge variant="warning">Stock bajo</Badge>}
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <ProductRowActionsDropdown
                            product={product}
                            canMoveStock={allowMovements}
                            canManageProduct={allowManage}
                            disabled={isMutating}
                            onRegisterMovement={() => setMovementTarget(product)}
                            onViewHistory={() => setHistoryTarget(product)}
                            onEdit={() => openEditModal(product)}
                            onDelete={() => void deleteProduct(product.id)}
                          />
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-[#e3e8f2] bg-[#f4f6fa]/60 px-5 py-3 text-xs font-semibold text-[#4a5d80]">
                <span>
                  Página {page} de {totalPages} ({filteredProducts.length} productos)
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-8 px-2.5 text-xs"
                    disabled={page <= 1}
                    onClick={() => setPage(page - 1)}
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Anterior
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-8 px-2.5 text-xs"
                    disabled={page >= totalPages}
                    onClick={() => setPage(page + 1)}
                  >
                    Siguiente
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </Card>

      <ProductFormModal
        open={productModalOpen}
        categories={categories}
        editingProduct={editingProduct}
        isSubmitting={isMutating}
        onClose={() => setProductModalOpen(false)}
        onCreate={createProduct}
        onUpdate={updateProduct}
      />

      <CategoriesModal
        open={categoriesModalOpen}
        categories={categories}
        isSubmitting={isMutating}
        onClose={() => setCategoriesModalOpen(false)}
        onCreate={createCategory}
        onUpdate={updateCategory}
        onDelete={deleteCategory}
      />

      <StockMovementModal
        product={movementTarget}
        isSubmitting={isMutating}
        onClose={() => setMovementTarget(null)}
        onSubmit={registerMovement}
      />

      <MovementHistoryModal
        product={historyTarget}
        onClose={() => setHistoryTarget(null)}
        onLoadMovements={fetchProductMovements}
      />

      <ExcelImportModal
        open={excelModalOpen}
        isSubmitting={isMutating}
        onClose={() => setExcelModalOpen(false)}
        onImport={importExcelProducts}
      />
    </div>
  )
}
