import Dexie, { type Table } from 'dexie'
import type {
  CategoriaEntity,
  ContactoEntity,
  DespachoEntity,
  EmpresaEntity,
  MovimientoStockEntity,
  OrdenItemEntity,
  OrdenVentaEntity,
  ProductoEntity,
  SesionEntity,
  UsuarioEntity,
} from '@/db/types'

export class BrindoDatabase extends Dexie {
  empresas!: Table<EmpresaEntity, string>
  usuarios!: Table<UsuarioEntity, string>
  sesiones!: Table<SesionEntity, string>
  contactos!: Table<ContactoEntity, string>
  categorias!: Table<CategoriaEntity, string>
  productos!: Table<ProductoEntity, string>
  movimientos_stock!: Table<MovimientoStockEntity, string>
  ordenes!: Table<OrdenVentaEntity, string>
  orden_items!: Table<OrdenItemEntity, string>
  despachos!: Table<DespachoEntity, string>

  constructor(name = 'brindo_pos_db') {
    super(name)
    this.version(1).stores({
      empresas: 'id, empresaId, nombre',
      usuarios: 'id, empresaId, correo, [empresaId+correo], rol, activo',
      sesiones: 'id, empresaId, usuarioId, expiresAt',
    })
    this.version(2).stores({
      empresas: 'id, empresaId, nombre',
      usuarios: 'id, empresaId, correo, [empresaId+correo], rol, activo',
      sesiones: 'id, empresaId, usuarioId, expiresAt',
      contactos: 'id, empresaId, nombre, documento, esCliente, esProveedor',
    })
    this.version(3).stores({
      empresas: 'id, empresaId, nombre',
      usuarios: 'id, empresaId, correo, [empresaId+correo], rol, activo',
      sesiones: 'id, empresaId, usuarioId, expiresAt',
      contactos: 'id, empresaId, nombre, documento, esCliente, esProveedor',
      categorias: 'id, empresaId, nombre',
      productos: 'id, empresaId, categoriaId, nombre, codigoBarras, activo',
      movimientos_stock: 'id, empresaId, productoId, tipo, createdAt',
    })
    this.version(4).stores({
      empresas: 'id, empresaId, nombre',
      usuarios: 'id, empresaId, correo, [empresaId+correo], rol, activo',
      sesiones: 'id, empresaId, usuarioId, expiresAt',
      contactos: 'id, empresaId, nombre, documento, esCliente, esProveedor',
      categorias: 'id, empresaId, nombre',
      productos: 'id, empresaId, categoriaId, nombre, codigoBarras, activo',
      movimientos_stock: 'id, empresaId, productoId, tipo, createdAt',
      ordenes: 'id, empresaId, numeroOrden, canal, estadoDespacho, createdAt',
      orden_items: 'id, empresaId, ordenId, productoId',
      despachos: 'id, empresaId, ordenId, ordenItemId, createdAt',
    })
  }
}

export const brindoDb = new BrindoDatabase()
