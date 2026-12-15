import { type BrindoDatabase, brindoDb } from '@/db/brindoDb'
import type { CategoriaEntity, MovimientoStockEntity, ProductoEntity } from '@/db/types'
import {
  canImportInventory,
  canManageProductsAndCategories,
  canRegisterStockMovement,
  canViewInventoryModule,
} from '@/features/inventario/services/inventoryPermissions'
import type {
  CategoryRecord,
  CreateProductInput,
  ExcelImportRowData,
  InventoryRepository,
  InventoryResult,
  ProductRecord,
  RegisterMovementInput,
  StockMovementRecord,
  UpdateProductInput,
} from '@/features/inventario/types/inventory.types'
import { generateId } from '@/lib/crypto'
import { dollarsToCents } from '@/lib/money'
import type { EntityId } from '@/types/common'

export class DexieInventoryRepository implements InventoryRepository {
  private readonly db: BrindoDatabase

  constructor(db: BrindoDatabase = brindoDb) {
    this.db = db
  }

  async listCategories(
    empresaId: EntityId,
    actorUsuarioId: EntityId,
  ): Promise<InventoryResult<CategoryRecord[]>> {
    const actor = await this.db.usuarios.get(actorUsuarioId)
    if (!actor || actor.empresaId !== empresaId || !canViewInventoryModule(actor.rol)) {
      return { ok: false, message: 'No tienes permiso para ver las categorías.' }
    }

    const categories = await this.db.categorias.where('empresaId').equals(empresaId).toArray()
    categories.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
    return { ok: true, message: 'Categorías cargadas.', data: categories }
  }

  async createCategory(
    empresaId: EntityId,
    actorUsuarioId: EntityId,
    nombre: string,
  ): Promise<InventoryResult<CategoryRecord>> {
    const actor = await this.db.usuarios.get(actorUsuarioId)
    if (!actor || actor.empresaId !== empresaId || !canManageProductsAndCategories(actor.rol)) {
      return { ok: false, message: 'No tienes permiso para crear categorías.' }
    }

    const cleanName = nombre.trim()
    const existing = await this.db.categorias
      .where('empresaId')
      .equals(empresaId)
      .filter((c) => c.nombre.toLowerCase() === cleanName.toLowerCase())
      .first()

    if (existing) {
      return { ok: false, message: 'Ya existe una categoría con ese nombre.' }
    }

    const now = new Date().toISOString()
    const category: CategoriaEntity = {
      id: generateId(),
      empresaId,
      createdAt: now,
      updatedAt: now,
      createdBy: actorUsuarioId,
      nombre: cleanName,
    }

    await this.db.categorias.add(category)
    return { ok: true, message: `Categoría "${cleanName}" creada.`, data: category }
  }

  async updateCategory(
    empresaId: EntityId,
    actorUsuarioId: EntityId,
    categoryId: EntityId,
    nombre: string,
  ): Promise<InventoryResult<CategoryRecord>> {
    const [actor, existing] = await Promise.all([
      this.db.usuarios.get(actorUsuarioId),
      this.db.categorias.get(categoryId),
    ])

    if (!actor || actor.empresaId !== empresaId || !canManageProductsAndCategories(actor.rol)) {
      return { ok: false, message: 'No tienes permiso para editar categorías.' }
    }
    if (!existing || existing.empresaId !== empresaId) {
      return { ok: false, message: 'Categoría no encontrada.' }
    }

    const cleanName = nombre.trim()
    const updated: CategoriaEntity = {
      ...existing,
      nombre: cleanName,
      updatedAt: new Date().toISOString(),
    }

    await this.db.categorias.put(updated)
    return { ok: true, message: 'Categoría actualizada.', data: updated }
  }

  async deleteCategory(
    empresaId: EntityId,
    actorUsuarioId: EntityId,
    categoryId: EntityId,
  ): Promise<InventoryResult> {
    const [actor, existing] = await Promise.all([
      this.db.usuarios.get(actorUsuarioId),
      this.db.categorias.get(categoryId),
    ])

    if (!actor || actor.empresaId !== empresaId || !canManageProductsAndCategories(actor.rol)) {
      return { ok: false, message: 'No tienes permiso para eliminar categorías.' }
    }
    if (!existing || existing.empresaId !== empresaId) {
      return { ok: false, message: 'Categoría no encontrada.' }
    }

    const linkedProducts = await this.db.productos
      .where('empresaId')
      .equals(empresaId)
      .filter((p) => p.categoriaId === categoryId)
      .count()

    if (linkedProducts > 0) {
      return {
        ok: false,
        message: 'No se puede eliminar la categoría porque tiene productos asignados.',
      }
    }

    await this.db.categorias.delete(categoryId)
    return { ok: true, message: `Categoría "${existing.nombre}" eliminada.` }
  }

  async listProducts(
    empresaId: EntityId,
    actorUsuarioId: EntityId,
  ): Promise<InventoryResult<ProductRecord[]>> {
    const actor = await this.db.usuarios.get(actorUsuarioId)
    if (!actor || actor.empresaId !== empresaId || !canViewInventoryModule(actor.rol)) {
      return { ok: false, message: 'No tienes permiso para ver el inventario.' }
    }

    const items = await this.db.productos.where('empresaId').equals(empresaId).toArray()
    items.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
    return { ok: true, message: 'Productos cargados.', data: items }
  }

  async createProduct(
    empresaId: EntityId,
    actorUsuarioId: EntityId,
    input: CreateProductInput,
  ): Promise<InventoryResult<ProductRecord>> {
    const actor = await this.db.usuarios.get(actorUsuarioId)
    if (!actor || actor.empresaId !== empresaId || !canManageProductsAndCategories(actor.rol)) {
      return { ok: false, message: 'No tienes permiso para crear productos.' }
    }

    const now = new Date().toISOString()
    const productId = generateId()
    const initialStock = Math.max(0, input.stockInicial)

    const product: ProductoEntity = {
      id: productId,
      empresaId,
      createdAt: now,
      updatedAt: now,
      createdBy: actorUsuarioId,
      categoriaId: input.categoriaId || undefined,
      nombre: input.nombre.trim(),
      codigoBarras: input.codigoBarras?.trim() || undefined,
      costoCents: input.costoCents,
      precioCents: input.precioCents,
      unidad: input.unidad,
      stockActual: initialStock,
      stockMinimo: Math.max(0, input.stockMinimo),
      activo: true,
    }

    await this.db.transaction('rw', this.db.productos, this.db.movimientos_stock, async () => {
      await this.db.productos.add(product)
      if (initialStock > 0) {
        const movement: MovimientoStockEntity = {
          id: generateId(),
          empresaId,
          createdAt: now,
          updatedAt: now,
          createdBy: actorUsuarioId,
          productoId: productId,
          tipo: 'entrada',
          cantidad: initialStock,
          stockAnterior: 0,
          stockNuevo: initialStock,
          motivo: 'Inventario inicial al crear producto',
        }
        await this.db.movimientos_stock.add(movement)
      }
    })

    return { ok: true, message: `Producto "${product.nombre}" creado.`, data: product }
  }

  async updateProduct(
    empresaId: EntityId,
    actorUsuarioId: EntityId,
    productId: EntityId,
    input: UpdateProductInput,
  ): Promise<InventoryResult<ProductRecord>> {
    const [actor, existing] = await Promise.all([
      this.db.usuarios.get(actorUsuarioId),
      this.db.productos.get(productId),
    ])

    if (!actor || actor.empresaId !== empresaId || !canManageProductsAndCategories(actor.rol)) {
      return { ok: false, message: 'No tienes permiso para editar productos.' }
    }
    if (!existing || existing.empresaId !== empresaId) {
      return { ok: false, message: 'Producto no encontrado.' }
    }

    const updated: ProductoEntity = {
      ...existing,
      categoriaId: input.categoriaId || undefined,
      nombre: input.nombre.trim(),
      codigoBarras: input.codigoBarras?.trim() || undefined,
      costoCents: input.costoCents,
      precioCents: input.precioCents,
      unidad: input.unidad,
      stockMinimo: Math.max(0, input.stockMinimo),
      updatedAt: new Date().toISOString(),
    }

    await this.db.productos.put(updated)
    return { ok: true, message: `Producto "${updated.nombre}" actualizado.`, data: updated }
  }

  async deleteProduct(
    empresaId: EntityId,
    actorUsuarioId: EntityId,
    productId: EntityId,
  ): Promise<InventoryResult> {
    const [actor, existing] = await Promise.all([
      this.db.usuarios.get(actorUsuarioId),
      this.db.productos.get(productId),
    ])

    if (!actor || actor.empresaId !== empresaId || !canManageProductsAndCategories(actor.rol)) {
      return { ok: false, message: 'No tienes permiso para eliminar productos.' }
    }
    if (!existing || existing.empresaId !== empresaId) {
      return { ok: false, message: 'Producto no encontrado.' }
    }

    const movementsCount = await this.db.movimientos_stock
      .where('productoId')
      .equals(productId)
      .count()

    if (movementsCount > 0) {
      return {
        ok: false,
        message: 'No se puede eliminar un producto con historial de movimientos registrados.',
      }
    }

    await this.db.productos.delete(productId)
    return { ok: true, message: `Producto "${existing.nombre}" eliminado.` }
  }

  async registerMovement(
    empresaId: EntityId,
    actorUsuarioId: EntityId,
    input: RegisterMovementInput,
  ): Promise<InventoryResult<StockMovementRecord>> {
    const [actor, product] = await Promise.all([
      this.db.usuarios.get(actorUsuarioId),
      this.db.productos.get(input.productoId),
    ])

    if (!actor || actor.empresaId !== empresaId || !canRegisterStockMovement(actor.rol)) {
      return { ok: false, message: 'No tienes permiso para registrar movimientos de stock.' }
    }
    if (!product || product.empresaId !== empresaId) {
      return { ok: false, message: 'Producto no encontrado.' }
    }

    if (input.tipo !== 'ajuste' && input.cantidad <= 0) {
      return { ok: false, message: 'La cantidad debe ser mayor que cero.' }
    }

    const stockAnterior = product.stockActual
    let stockNuevo = stockAnterior

    if (input.tipo === 'entrada') {
      stockNuevo = stockAnterior + input.cantidad
    } else if (input.tipo === 'salida') {
      if (input.cantidad > stockAnterior) {
        return {
          ok: false,
          message: `Stock insuficiente. Disponible: ${stockAnterior} ${product.unidad}(s).`,
        }
      }
      stockNuevo = stockAnterior - input.cantidad
    } else {
      stockNuevo = Math.max(0, input.cantidad)
    }

    const now = new Date().toISOString()
    const movement: MovimientoStockEntity = {
      id: generateId(),
      empresaId,
      createdAt: now,
      updatedAt: now,
      createdBy: actorUsuarioId,
      productoId: product.id,
      tipo: input.tipo,
      cantidad: input.cantidad,
      stockAnterior,
      stockNuevo,
      motivo: input.motivo.trim(),
    }

    await this.db.transaction('rw', this.db.productos, this.db.movimientos_stock, async () => {
      await this.db.productos.update(product.id, {
        stockActual: stockNuevo,
        updatedAt: now,
      })
      await this.db.movimientos_stock.add(movement)
    })

    return {
      ok: true,
      message: `Movimiento registrado (${stockAnterior} → ${stockNuevo}).`,
      data: movement,
    }
  }

  async listMovements(
    empresaId: EntityId,
    actorUsuarioId: EntityId,
    productId?: EntityId,
  ): Promise<InventoryResult<StockMovementRecord[]>> {
    const actor = await this.db.usuarios.get(actorUsuarioId)
    if (!actor || actor.empresaId !== empresaId || !canViewInventoryModule(actor.rol)) {
      return { ok: false, message: 'No tienes permiso para ver el historial.' }
    }

    const list = productId
      ? await this.db.movimientos_stock
          .where('productoId')
          .equals(productId)
          .filter((m) => m.empresaId === empresaId)
          .toArray()
      : await this.db.movimientos_stock.where('empresaId').equals(empresaId).toArray()

    list.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    return { ok: true, message: 'Historial cargado.', data: list }
  }

  async importProductsBatch(
    empresaId: EntityId,
    actorUsuarioId: EntityId,
    rows: ExcelImportRowData[],
  ): Promise<InventoryResult<{ importedCount: number }>> {
    const actor = await this.db.usuarios.get(actorUsuarioId)
    if (!actor || actor.empresaId !== empresaId || !canImportInventory(actor.rol)) {
      return { ok: false, message: 'No tienes permiso para importar inventario.' }
    }

    if (rows.length === 0) {
      return { ok: false, message: 'No hay filas válidas para importar.' }
    }

    const now = new Date().toISOString()

    await this.db.transaction(
      'rw',
      this.db.categorias,
      this.db.productos,
      this.db.movimientos_stock,
      async () => {
        const existingCategories = await this.db.categorias
          .where('empresaId')
          .equals(empresaId)
          .toArray()
        const categoryMap = new Map<string, string>(
          existingCategories.map((c) => [c.nombre.toLowerCase(), c.id]),
        )

        const newCategories: CategoriaEntity[] = []
        const newProducts: ProductoEntity[] = []
        const newMovements: MovimientoStockEntity[] = []

        for (const row of rows) {
          let categoriaId: string | undefined
          if (row.categoria?.trim()) {
            const catName = row.categoria.trim()
            const key = catName.toLowerCase()
            const foundId = categoryMap.get(key)
            if (foundId) {
              categoriaId = foundId
            } else {
              const newCatId = generateId()
              categoryMap.set(key, newCatId)
              newCategories.push({
                id: newCatId,
                empresaId,
                createdAt: now,
                updatedAt: now,
                createdBy: actorUsuarioId,
                nombre: catName,
              })
              categoriaId = newCatId
            }
          }

          const productId = generateId()
          const initialStock = Math.max(0, row.stockInicial)

          newProducts.push({
            id: productId,
            empresaId,
            createdAt: now,
            updatedAt: now,
            createdBy: actorUsuarioId,
            categoriaId,
            nombre: row.nombre.trim(),
            codigoBarras: row.codigoBarras?.trim() || undefined,
            costoCents: dollarsToCents(row.costoUsd),
            precioCents: dollarsToCents(row.precioUsd),
            unidad: row.unidad,
            stockActual: initialStock,
            stockMinimo: Math.max(0, row.stockMinimo),
            activo: true,
          })

          if (initialStock > 0) {
            newMovements.push({
              id: generateId(),
              empresaId,
              createdAt: now,
              updatedAt: now,
              createdBy: actorUsuarioId,
              productoId: productId,
              tipo: 'entrada',
              cantidad: initialStock,
              stockAnterior: 0,
              stockNuevo: initialStock,
              motivo: 'Importación inicial desde Excel',
            })
          }
        }

        if (newCategories.length > 0) await this.db.categorias.bulkAdd(newCategories)
        await this.db.productos.bulkAdd(newProducts)
        if (newMovements.length > 0) await this.db.movimientos_stock.bulkAdd(newMovements)
      },
    )

    return {
      ok: true,
      message: `Se importaron ${rows.length} productos correctamente.`,
      data: { importedCount: rows.length },
    }
  }
}

export const dexieInventoryRepository = new DexieInventoryRepository()
