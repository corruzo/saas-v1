import Dexie, { type Table } from 'dexie'
import type { EmpresaEntity, SesionEntity, UsuarioEntity } from '@/db/types'

export class BrindoDatabase extends Dexie {
  empresas!: Table<EmpresaEntity, string>
  usuarios!: Table<UsuarioEntity, string>
  sesiones!: Table<SesionEntity, string>

  constructor(name = 'brindo_pos_db') {
    super(name)
    this.version(1).stores({
      empresas: 'id, empresaId, nombre',
      usuarios: 'id, empresaId, correo, [empresaId+correo], rol, activo',
      sesiones: 'id, empresaId, usuarioId, expiresAt',
    })
  }
}

export const brindoDb = new BrindoDatabase()
