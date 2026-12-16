import { type BrindoDatabase, brindoDb } from '@/db/brindoDb'
import type {
  DespachoEntity,
  DispatchStatus,
  MovimientoStockEntity,
  OrdenItemEntity,
  OrdenVentaEntity,
} from '@/db/types'
import {
  canDispatchItems,
  canUsePos,
  canViewDispatches,
} from '@/features/pos/services/posPermissions'
import type {
  CreateSaleOrderInput,
  OrderWithItems,
  PosRepository,
  PosResult,
} from '@/features/pos/types/pos.types'
import { generateId } from '@/lib/crypto'
import type { EntityId } from '@/types/common'

export const BAG_EXTRA_PRODUCT_ID = 'extra-bolsa'
export const DEFAULT_BAG_PRICE_CENTS = 10

function computeDispatchStatus(items: OrdenItemEntity[]): DispatchStatus {
  const totalPaid = items.reduce((sum, i) => sum + i.cantidadPagada, 0)
  const totalDispatched = items.reduce((sum, i) => sum + i.cantidadDespachada, 0)
  if (totalDispatched <= 0) return 'pendiente'
  if (totalDispatched >= totalPaid) return 'despachado'
  return 'parcial'
}

export class DexiePosRepository implements PosRepository {
  private readonly db: BrindoDatabase

  constructor(db: BrindoDatabase = brindoDb) {
    this.db = db
  }

  async createSaleOrder(
    empresaId: EntityId,
    actorUsuarioId: EntityId,
    input: CreateSaleOrderInput,
  ): Promise<PosResult<OrderWithItems>> {
    const actor = await this.db.usuarios.get(actorUsuarioId)
    if (!actor || actor.empresaId !== empresaId || !canUsePos(actor.rol)) {
      return { ok: false, message: 'No tienes permiso para registrar ventas en el POS.' }
    }

    if (input.items.length === 0) {
      return { ok: false, message: 'Agrega al menos un producto al ticket.' }
    }

    try {
      const created = await this.db.transaction(
        'rw',
        [this.db.ordenes, this.db.orden_items, this.db.despachos, this.db.productos, this.db.movimientos_stock],
        async (): Promise<OrderWithItems> => {
          const existingOrders = await this.db.ordenes
            .where('empresaId')
            .equals(empresaId)
            .toArray()
          const maxNum = existingOrders.reduce((max, o) => Math.max(max, o.numeroOrden), 0)
          const numeroOrden = maxNum + 1

          const now = new Date().toISOString()
          const ordenId = generateId()
          const orderItems: OrdenItemEntity[] = []
          const dispatches: DespachoEntity[] = []
          const movements: MovimientoStockEntity[] = []
          let totalCents = 0

          for (const cartItem of input.items) {
            if (cartItem.cantidad <= 0) {
              throw new Error('Las cantidades deben ser mayores a cero.')
            }

            if (cartItem.productoId === BAG_EXTRA_PRODUCT_ID) {
              const subtotalCents = DEFAULT_BAG_PRICE_CENTS * cartItem.cantidad
              totalCents += subtotalCents
              const ordenItemId = generateId()
              const cantidadDespachada = input.despacharDeInmediato ? cartItem.cantidad : 0

              orderItems.push({
                id: ordenItemId,
                empresaId,
                createdAt: now,
                updatedAt: now,
                createdBy: actorUsuarioId,
                ordenId,
                productoId: BAG_EXTRA_PRODUCT_ID,
                nombreProducto: 'Bolsa',
                unidad: 'Unidad',
                precioUnitarioCents: DEFAULT_BAG_PRICE_CENTS,
                cantidadPagada: cartItem.cantidad,
                cantidadDespachada,
                subtotalCents,
              })
              continue
            }

            const product = await this.db.productos.get(cartItem.productoId)
            if (!product || product.empresaId !== empresaId) {
              throw new Error('Uno de los productos ya no existe.')
            }

            if (product.stockActual < cartItem.cantidad) {
              throw new Error(
                `Stock insuficiente para "${product.nombre}". Disponible: ${product.stockActual}.`,
              )
            }

            const subtotalCents = product.precioCents * cartItem.cantidad
            totalCents += subtotalCents

            const ordenItemId = generateId()
            const cantidadDespachada = input.despacharDeInmediato ? cartItem.cantidad : 0

            orderItems.push({
              id: ordenItemId,
              empresaId,
              createdAt: now,
              updatedAt: now,
              createdBy: actorUsuarioId,
              ordenId,
              productoId: product.id,
              nombreProducto: product.nombre,
              unidad: product.unidad,
              precioUnitarioCents: product.precioCents,
              cantidadPagada: cartItem.cantidad,
              cantidadDespachada,
              subtotalCents,
            })

            if (input.despacharDeInmediato) {
              const stockAnterior = product.stockActual
              const stockNuevo = stockAnterior - cartItem.cantidad

              await this.db.productos.update(product.id, {
                stockActual: stockNuevo,
                updatedAt: now,
              })

              dispatches.push({
                id: generateId(),
                empresaId,
                createdAt: now,
                updatedAt: now,
                createdBy: actorUsuarioId,
                ordenId,
                ordenItemId,
                productoId: product.id,
                nombreProducto: product.nombre,
                cantidad: cartItem.cantidad,
                nota: 'Despacho inmediato en caja',
              })

              movements.push({
                id: generateId(),
                empresaId,
                createdAt: now,
                updatedAt: now,
                createdBy: actorUsuarioId,
                productoId: product.id,
                tipo: 'salida',
                cantidad: cartItem.cantidad,
                stockAnterior,
                stockNuevo,
                motivo: `Venta Orden #${numeroOrden} (${input.canal === 'llevar' ? 'Para llevar' : 'Barra'})`,
              })
            }
          }

          const order: OrdenVentaEntity = {
            id: ordenId,
            empresaId,
            createdAt: now,
            updatedAt: now,
            createdBy: actorUsuarioId,
            numeroOrden,
            canal: input.canal,
            mesaOReferencia: input.mesaOReferencia?.trim() || undefined,
            clienteId: input.clienteId || undefined,
            clienteNombre: input.clienteNombre?.trim() || undefined,
            metodoPago: input.metodoPago,
            totalCents,
            estadoDespacho: input.despacharDeInmediato ? 'despachado' : 'pendiente',
            notas: input.notas?.trim() || undefined,
          }

          await this.db.ordenes.add(order)
          await this.db.orden_items.bulkAdd(orderItems)
          if (dispatches.length > 0) await this.db.despachos.bulkAdd(dispatches)
          if (movements.length > 0) await this.db.movimientos_stock.bulkAdd(movements)

          return { order, items: orderItems }
        },
      )

      return {
        ok: true,
        message: `Orden #${created.order.numeroOrden} cobrada correctamente.`,
        data: created,
      }
    } catch (err) {
      return {
        ok: false,
        message: err instanceof Error ? err.message : 'No se pudo procesar la venta.',
      }
    }
  }

  async listOrdersWithItems(
    empresaId: EntityId,
    actorUsuarioId: EntityId,
  ): Promise<PosResult<OrderWithItems[]>> {
    const actor = await this.db.usuarios.get(actorUsuarioId)
    if (!actor || actor.empresaId !== empresaId || !canViewDispatches(actor.rol)) {
      return { ok: false, message: 'No tienes permiso para ver las órdenes.' }
    }

    const [orders, allItems] = await Promise.all([
      this.db.ordenes.where('empresaId').equals(empresaId).toArray(),
      this.db.orden_items.where('empresaId').equals(empresaId).toArray(),
    ])

    const itemsByOrder = new Map<string, OrdenItemEntity[]>()
    for (const item of allItems) {
      const list = itemsByOrder.get(item.ordenId) ?? []
      list.push(item)
      itemsByOrder.set(item.ordenId, list)
    }

    orders.sort((a, b) => b.numeroOrden - a.numeroOrden)

    const result: OrderWithItems[] = orders.map((order) => ({
      order,
      items: itemsByOrder.get(order.id) ?? [],
    }))

    return { ok: true, message: 'Órdenes cargadas.', data: result }
  }

  async dispatchOrderItem(
    empresaId: EntityId,
    actorUsuarioId: EntityId,
    ordenId: EntityId,
    ordenItemId: EntityId,
    cantidad: number,
  ): Promise<PosResult<DespachoEntity>> {
    const actor = await this.db.usuarios.get(actorUsuarioId)
    if (!actor || actor.empresaId !== empresaId || !canDispatchItems(actor.rol)) {
      return { ok: false, message: 'No tienes permiso para despachar productos en barra.' }
    }

    if (cantidad <= 0) {
      return { ok: false, message: 'La cantidad a despachar debe ser mayor a cero.' }
    }

    try {
      const dispatchRecord = await this.db.transaction(
        'rw',
        [this.db.ordenes, this.db.orden_items, this.db.despachos, this.db.productos, this.db.movimientos_stock],
        async (): Promise<DespachoEntity> => {
          const [order, item] = await Promise.all([
            this.db.ordenes.get(ordenId),
            this.db.orden_items.get(ordenItemId),
          ])

          if (!order || order.empresaId !== empresaId || !item || item.ordenId !== ordenId) {
            throw new Error('Orden o ítem no encontrado.')
          }

          const pending = item.cantidadPagada - item.cantidadDespachada
          if (cantidad > pending) {
            throw new Error(`Solo quedan ${pending} por servir de "${item.nombreProducto}".`)
          }

          const now = new Date().toISOString()

          if (item.productoId !== BAG_EXTRA_PRODUCT_ID) {
            const product = await this.db.productos.get(item.productoId)
            if (!product || product.stockActual < cantidad) {
              throw new Error(
                `Stock insuficiente en inventario para "${item.nombreProducto}". Disponible: ${product?.stockActual ?? 0}.`,
              )
            }

            const stockAnterior = product.stockActual
            const stockNuevo = stockAnterior - cantidad

            await this.db.productos.update(product.id, {
              stockActual: stockNuevo,
              updatedAt: now,
            })

            await this.db.movimientos_stock.add({
              id: generateId(),
              empresaId,
              createdAt: now,
              updatedAt: now,
              createdBy: actorUsuarioId,
              productoId: product.id,
              tipo: 'salida',
              cantidad,
              stockAnterior,
              stockNuevo,
              motivo: `Despacho Orden #${order.numeroOrden}${order.mesaOReferencia ? ` (${order.mesaOReferencia})` : ''}`,
            })
          }

          await this.db.orden_items.update(item.id, {
            cantidadDespachada: item.cantidadDespachada + cantidad,
            updatedAt: now,
          })

          const updatedItems = await this.db.orden_items
            .where('ordenId')
            .equals(ordenId)
            .toArray()
          const nextStatus = computeDispatchStatus(updatedItems)

          await this.db.ordenes.update(ordenId, {
            estadoDespacho: nextStatus,
            updatedAt: now,
          })

          const dispatch: DespachoEntity = {
            id: generateId(),
            empresaId,
            createdAt: now,
            updatedAt: now,
            createdBy: actorUsuarioId,
            ordenId,
            ordenItemId: item.id,
            productoId: item.productoId,
            nombreProducto: item.nombreProducto,
            cantidad,
            nota: order.mesaOReferencia,
          }

          await this.db.despachos.add(dispatch)

          return dispatch
        },
      )

      return {
        ok: true,
        message: `Despachado: ${cantidad} x ${dispatchRecord.nombreProducto}.`,
        data: dispatchRecord,
      }
    } catch (err) {
      return {
        ok: false,
        message: err instanceof Error ? err.message : 'No se pudo registrar el despacho.',
      }
    }
  }

  async dispatchAllPendingInOrder(
    empresaId: EntityId,
    actorUsuarioId: EntityId,
    ordenId: EntityId,
  ): Promise<PosResult> {
    const actor = await this.db.usuarios.get(actorUsuarioId)
    if (!actor || actor.empresaId !== empresaId || !canDispatchItems(actor.rol)) {
      return { ok: false, message: 'No tienes permiso para despachar productos en barra.' }
    }

    try {
      await this.db.transaction(
        'rw',
        [this.db.ordenes, this.db.orden_items, this.db.despachos, this.db.productos, this.db.movimientos_stock],
        async () => {
          const order = await this.db.ordenes.get(ordenId)
          if (!order || order.empresaId !== empresaId) {
            throw new Error('Orden no encontrada.')
          }

          const items = await this.db.orden_items.where('ordenId').equals(ordenId).toArray()
          const pendingItems = items.filter((i) => i.cantidadPagada > i.cantidadDespachada)

          if (pendingItems.length === 0) {
            throw new Error('Esta orden ya fue despachada por completo.')
          }

          const now = new Date().toISOString()

          for (const item of pendingItems) {
            const qty = item.cantidadPagada - item.cantidadDespachada

            if (item.productoId !== BAG_EXTRA_PRODUCT_ID) {
              const product = await this.db.productos.get(item.productoId)
              if (!product || product.stockActual < qty) {
                throw new Error(
                  `Stock insuficiente para "${item.nombreProducto}" (requiere ${qty}, disponible ${product?.stockActual ?? 0}).`,
                )
              }

              const stockAnterior = product.stockActual
              const stockNuevo = stockAnterior - qty

              await this.db.productos.update(product.id, {
                stockActual: stockNuevo,
                updatedAt: now,
              })

              await this.db.movimientos_stock.add({
                id: generateId(),
                empresaId,
                createdAt: now,
                updatedAt: now,
                createdBy: actorUsuarioId,
                productoId: product.id,
                tipo: 'salida',
                cantidad: qty,
                stockAnterior,
                stockNuevo,
                motivo: `Despacho completo Orden #${order.numeroOrden}${order.mesaOReferencia ? ` (${order.mesaOReferencia})` : ''}`,
              })
            }

            await this.db.orden_items.update(item.id, {
              cantidadDespachada: item.cantidadPagada,
              updatedAt: now,
            })

            await this.db.despachos.add({
              id: generateId(),
              empresaId,
              createdAt: now,
              updatedAt: now,
              createdBy: actorUsuarioId,
              ordenId,
              ordenItemId: item.id,
              productoId: item.productoId,
              nombreProducto: item.nombreProducto,
              cantidad: qty,
              nota: order.mesaOReferencia,
            })
          }

          await this.db.ordenes.update(ordenId, {
            estadoDespacho: 'despachado',
            updatedAt: now,
          })
        },
      )

      return { ok: true, message: 'Orden despachada por completo.' }
    } catch (err) {
      return {
        ok: false,
        message: err instanceof Error ? err.message : 'No se pudo completar el despacho.',
      }
    }
  }
}

export const dexiePosRepository = new DexiePosRepository()
