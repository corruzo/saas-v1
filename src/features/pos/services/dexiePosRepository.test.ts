import { beforeEach, describe, expect, it } from 'vitest'
import { BrindoDatabase } from '@/db/brindoDb'
import { DexieAuthRepository } from '@/features/auth/services/dexieAuthRepository'
import { DexieInventoryRepository } from '@/features/inventario/services/dexieInventoryRepository'
import { BAG_EXTRA_PRODUCT_ID, DexiePosRepository } from '@/features/pos/services/dexiePosRepository'
import { DexieUsersRepository } from '@/features/usuarios/services/dexieUsersRepository'

describe('DexiePosRepository (POS y Despachos)', () => {
  let db: BrindoDatabase
  let authRepo: DexieAuthRepository
  let invRepo: DexieInventoryRepository
  let posRepo: DexiePosRepository
  let usersRepo: DexieUsersRepository
  let empresaId: string
  let ownerId: string
  let beerId: string

  beforeEach(async () => {
    localStorage.clear()
    db = new BrindoDatabase(`pos_test_${crypto.randomUUID()}`)
    authRepo = new DexieAuthRepository(db)
    invRepo = new DexieInventoryRepository(db)
    posRepo = new DexiePosRepository(db)
    usersRepo = new DexieUsersRepository(db)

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

    const prod = await invRepo.createProduct(empresaId, ownerId, {
      nombre: 'Cerveza Polar',
      costoCents: 75,
      precioCents: 150,
      unidad: 'Botella',
      stockInicial: 10,
      stockMinimo: 2,
    })
    beerId = prod.data!.id
  })

  it('creates bar order pending dispatch, then dispatches incrementally with stock movements', async () => {
    const sale = await posRepo.createSaleOrder(empresaId, ownerId, {
      canal: 'barra',
      mesaOReferencia: 'Mesa 7 · Carlos',
      metodoPago: 'efectivo_usd',
      despacharDeInmediato: false,
      items: [{ productoId: beerId, cantidad: 6 }],
    })

    expect(sale.ok).toBe(true)
    expect(sale.data?.order.totalCents).toBe(900)
    expect(sale.data?.order.estadoDespacho).toBe('pendiente')

    // Stock hasn't been deducted yet until dispatched
    let product = await db.productos.get(beerId)
    expect(product?.stockActual).toBe(10)

    const itemId = sale.data!.items[0].id
    const dispatchTwo = await posRepo.dispatchOrderItem(
      empresaId,
      ownerId,
      sale.data!.order.id,
      itemId,
      2,
    )
    expect(dispatchTwo.ok).toBe(true)

    product = await db.productos.get(beerId)
    expect(product?.stockActual).toBe(8)

    let order = await db.ordenes.get(sale.data!.order.id)
    expect(order?.estadoDespacho).toBe('parcial')

    const finishAll = await posRepo.dispatchAllPendingInOrder(
      empresaId,
      ownerId,
      sale.data!.order.id,
    )
    expect(finishAll.ok).toBe(true)

    product = await db.productos.get(beerId)
    expect(product?.stockActual).toBe(4)

    order = await db.ordenes.get(sale.data!.order.id)
    expect(order?.estadoDespacho).toBe('despachado')
  })

  it('deducts stock immediately on takeaway sale and enforces role permissions', async () => {
    const barman = await usersRepo.createUser(empresaId, ownerId, {
      nombre: 'Pedro Barman',
      correo: 'pedro@avila.com',
      clave: 'barman-password-1',
      rol: 'Barman',
    })

    // Barman cannot charge in POS
    const barmanSale = await posRepo.createSaleOrder(empresaId, barman.data!.id, {
      canal: 'llevar',
      metodoPago: 'zelle',
      despacharDeInmediato: true,
      items: [{ productoId: beerId, cantidad: 2 }],
    })
    expect(barmanSale.ok).toBe(false)

    // Owner sells takeaway with immediate dispatch
    const takeaway = await posRepo.createSaleOrder(empresaId, ownerId, {
      canal: 'llevar',
      metodoPago: 'zelle',
      despacharDeInmediato: true,
      items: [{ productoId: beerId, cantidad: 3 }],
    })
    expect(takeaway.ok).toBe(true)
    expect(takeaway.data?.order.estadoDespacho).toBe('despachado')

    const product = await db.productos.get(beerId)
    expect(product?.stockActual).toBe(7)
  })

  it('supports adding multiple bag extras to an order without requiring inventory stock', async () => {
    const sale = await posRepo.createSaleOrder(empresaId, ownerId, {
      canal: 'llevar',
      metodoPago: 'efectivo_usd',
      despacharDeInmediato: true,
      items: [
        { productoId: beerId, cantidad: 2 },
        { productoId: BAG_EXTRA_PRODUCT_ID, cantidad: 3 },
      ],
    })

    expect(sale.ok).toBe(true)
    // 2 * 150 + 3 * 10 = 330 cents
    expect(sale.data?.order.totalCents).toBe(330)
    expect(sale.data?.items).toHaveLength(2)
  })
})
