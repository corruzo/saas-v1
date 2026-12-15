import { beforeEach, describe, expect, it } from 'vitest'
import { BrindoDatabase } from '@/db/brindoDb'
import { DexieAuthRepository } from '@/features/auth/services/dexieAuthRepository'
import { DexieInventoryRepository } from '@/features/inventario/services/dexieInventoryRepository'

describe('DexieInventoryRepository', () => {
  let db: BrindoDatabase
  let authRepo: DexieAuthRepository
  let invRepo: DexieInventoryRepository
  let empresaId: string
  let ownerId: string

  beforeEach(async () => {
    localStorage.clear()
    db = new BrindoDatabase(`inventory_test_${crypto.randomUUID()}`)
    authRepo = new DexieAuthRepository(db)
    invRepo = new DexieInventoryRepository(db)

    const onboard = await authRepo.completeOnboarding({
      nombreNegocio: 'Bodegón El Ávila',
      tipoNegocio: 'Bar y Bodegón',
      nombre: 'Carlos Méndez',
      correo: 'carlos@avila.com',
      contrasena: 'password123',
    })

    empresaId = onboard.data!.business.empresaId
    const owner = await db.usuarios.where('empresaId').equals(empresaId).first()
    ownerId = owner!.id
  })

  it('creates categories and products with initial stock movement, and blocks negative stock', async () => {
    const cat = await invRepo.createCategory(empresaId, ownerId, 'Cervezas')
    expect(cat.ok).toBe(true)

    const prod = await invRepo.createProduct(empresaId, ownerId, {
      nombre: 'Cerveza Polar Pilsen',
      categoriaId: cat.data!.id,
      costoCents: 75,
      precioCents: 150,
      unidad: 'Botella',
      stockInicial: 24,
      stockMinimo: 10,
    })
    expect(prod.ok).toBe(true)
    expect(prod.data?.stockActual).toBe(24)

    const initialMovements = await invRepo.listMovements(empresaId, ownerId, prod.data!.id)
    expect(initialMovements.data).toHaveLength(1)
    expect(initialMovements.data![0].tipo).toBe('entrada')

    const badSalida = await invRepo.registerMovement(empresaId, ownerId, {
      productoId: prod.data!.id,
      tipo: 'salida',
      cantidad: 30,
      motivo: 'Venta grande',
    })
    expect(badSalida.ok).toBe(false)

    const goodSalida = await invRepo.registerMovement(empresaId, ownerId, {
      productoId: prod.data!.id,
      tipo: 'salida',
      cantidad: 4,
      motivo: 'Consumo en barra',
    })
    expect(goodSalida.ok).toBe(true)
    expect(goodSalida.data?.stockNuevo).toBe(20)

    const deleteWithHistory = await invRepo.deleteProduct(empresaId, ownerId, prod.data!.id)
    expect(deleteWithHistory.ok).toBe(false)
  })

  it('imports Excel rows in batch creating missing categories and initial movements', async () => {
    const res = await invRepo.importProductsBatch(empresaId, ownerId, [
      {
        nombre: 'Ron Santa Teresa',
        categoria: 'Ron',
        costoUsd: 12,
        precioUsd: 20,
        unidad: 'Botella',
        stockInicial: 10,
        stockMinimo: 3,
      },
      {
        nombre: 'Agua Mineral',
        categoria: 'Mezcladores',
        costoUsd: 0.4,
        precioUsd: 1.0,
        unidad: 'Botella',
        stockInicial: 0,
        stockMinimo: 6,
      },
    ])

    expect(res.ok).toBe(true)
    expect(res.data?.importedCount).toBe(2)

    const cats = await invRepo.listCategories(empresaId, ownerId)
    expect(cats.data).toHaveLength(2)

    const prods = await invRepo.listProducts(empresaId, ownerId)
    expect(prods.data).toHaveLength(2)

    const movs = await invRepo.listMovements(empresaId, ownerId)
    expect(movs.data).toHaveLength(1)
  })
})
