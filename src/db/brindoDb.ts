import Dexie, { type Table } from 'dexie'
import type {
  CategoriaEntity,
  ContactoEntity,
  EmpresaEntity,
  MovimientoStockEntity,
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
  }
}

export const brindoDb = new BrindoDatabase()
