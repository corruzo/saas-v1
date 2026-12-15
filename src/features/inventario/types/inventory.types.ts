import type {
  CategoriaEntity,
  MovimientoStockEntity,
  ProductoEntity,
  ProductUnit,
  StockMovementType,
} from '@/db/types'
import type { EntityId, MoneyCents } from '@/types/common'

export type CategoryRecord = CategoriaEntity
export type ProductRecord = ProductoEntity
export type StockMovementRecord = MovimientoStockEntity

export interface CreateProductInput {
  nombre: string
  categoriaId?: EntityId
  codigoBarras?: string
  costoCents: MoneyCents
  precioCents: MoneyCents
  unidad: ProductUnit
  stockInicial: number
  stockMinimo: number
}

export interface UpdateProductInput {
  nombre: string
  categoriaId?: EntityId
  codigoBarras?: string
  costoCents: MoneyCents
  precioCents: MoneyCents
  unidad: ProductUnit
  stockMinimo: number
}

export interface RegisterMovementInput {
  productoId: EntityId
  tipo: StockMovementType
  cantidad: number
  motivo: string
}

export interface ExcelImportRowData {
  nombre: string
  categoria?: string
  codigoBarras?: string
  costoUsd: number
  precioUsd: number
  unidad: ProductUnit
  stockInicial: number
  stockMinimo: number
}

export interface ExcelImportPreviewRow {
  rowNumber: number
  raw: Record<string, string>
  data?: ExcelImportRowData
  errors: string[]
  isValid: boolean
}

export interface InventoryResult<T = void> {
  ok: boolean
  message: string
  data?: T
}

export interface InventoryRepository {
  listCategories(empresaId: EntityId, actorUsuarioId: EntityId): Promise<InventoryResult<CategoryRecord[]>>
  createCategory(empresaId: EntityId, actorUsuarioId: EntityId, nombre: string): Promise<InventoryResult<CategoryRecord>>
  updateCategory(empresaId: EntityId, actorUsuarioId: EntityId, categoryId: EntityId, nombre: string): Promise<InventoryResult<CategoryRecord>>
  deleteCategory(empresaId: EntityId, actorUsuarioId: EntityId, categoryId: EntityId): Promise<InventoryResult>

  listProducts(empresaId: EntityId, actorUsuarioId: EntityId): Promise<InventoryResult<ProductRecord[]>>
  createProduct(empresaId: EntityId, actorUsuarioId: EntityId, input: CreateProductInput): Promise<InventoryResult<ProductRecord>>
  updateProduct(empresaId: EntityId, actorUsuarioId: EntityId, productId: EntityId, input: UpdateProductInput): Promise<InventoryResult<ProductRecord>>
  deleteProduct(empresaId: EntityId, actorUsuarioId: EntityId, productId: EntityId): Promise<InventoryResult>

  registerMovement(empresaId: EntityId, actorUsuarioId: EntityId, input: RegisterMovementInput): Promise<InventoryResult<StockMovementRecord>>
  listMovements(empresaId: EntityId, actorUsuarioId: EntityId, productId?: EntityId): Promise<InventoryResult<StockMovementRecord[]>>

  importProductsBatch(empresaId: EntityId, actorUsuarioId: EntityId, rows: ExcelImportRowData[]): Promise<InventoryResult<{ importedCount: number }>>
}
