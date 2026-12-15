import type {
  DespachoEntity,
  OrdenItemEntity,
  OrdenVentaEntity,
  OrderChannel,
  PaymentMethod,
  ProductUnit,
} from '@/db/types'
import type { EntityId, MoneyCents } from '@/types/common'

export interface CartItemInput {
  productoId: EntityId
  cantidad: number
}

export interface CreateSaleOrderInput {
  canal: OrderChannel
  mesaOReferencia?: string
  clienteId?: EntityId
  clienteNombre?: string
  metodoPago: PaymentMethod
  despacharDeInmediato: boolean
  notas?: string
  items: CartItemInput[]
}

export interface OrderWithItems {
  order: OrdenVentaEntity
  items: OrdenItemEntity[]
}

export interface PosResult<T = void> {
  ok: boolean
  message: string
  data?: T
}

export interface CartDisplayItem {
  productoId: EntityId
  nombre: string
  unidad: ProductUnit
  precioUnitarioCents: MoneyCents
  stockDisponible: number
  cantidad: number
}

export interface PosRepository {
  createSaleOrder(
    empresaId: EntityId,
    actorUsuarioId: EntityId,
    input: CreateSaleOrderInput,
  ): Promise<PosResult<OrderWithItems>>
  listOrdersWithItems(
    empresaId: EntityId,
    actorUsuarioId: EntityId,
  ): Promise<PosResult<OrderWithItems[]>>
  dispatchOrderItem(
    empresaId: EntityId,
    actorUsuarioId: EntityId,
    ordenId: EntityId,
    ordenItemId: EntityId,
    cantidad: number,
  ): Promise<PosResult<DespachoEntity>>
  dispatchAllPendingInOrder(
    empresaId: EntityId,
    actorUsuarioId: EntityId,
    ordenId: EntityId,
  ): Promise<PosResult>
}
