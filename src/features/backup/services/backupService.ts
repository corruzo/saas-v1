import { z } from 'zod'
import { type BrindoDatabase, brindoDb } from '@/db/brindoDb'
import type { ContactoEntity, EmpresaEntity, UsuarioEntity } from '@/db/types'
import { BUSINESS_TYPES } from '@/features/auth/schemas/auth.schemas'

const USER_ROLES = ['Propietario', 'Administrador', 'Cajero', 'Barman', 'Solo lectura'] as const

const baseEntityFields = {
  id: z.string().min(1),
  empresaId: z.string().min(1),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
  createdBy: z.string().min(1),
}

const empresaBackupSchema = z.object({
  ...baseEntityFields,
  nombre: z.string().min(1),
  tipoNegocio: z.enum(BUSINESS_TYPES),
  rif: z.string().optional(),
  telefono: z.string().optional(),
  direccion: z.string().optional(),
  recoveryCodeHash: z.string().min(1),
  recoveryCodeSalt: z.string().min(1),
})

const usuarioBackupSchema = z.object({
  ...baseEntityFields,
  nombre: z.string().min(1),
  correo: z.string().email(),
  passwordHash: z.string().min(1),
  passwordSalt: z.string().min(1),
  rol: z.enum(USER_ROLES),
  activo: z.boolean(),
})

const contactoBackupSchema = z.object({
  ...baseEntityFields,
  nombre: z.string().min(1),
  documento: z.string().optional(),
  telefono: z.string().optional(),
  correo: z.string().optional(),
  direccion: z.string().optional(),
  notas: z.string().optional(),
  esCliente: z.boolean(),
  esProveedor: z.boolean(),
})

export const brindoBackupSchema = z.object({
  app: z.literal('Brindo POS'),
  version: z.union([z.literal(1), z.literal(2)]),
  exportedAt: z.string().min(1),
  data: z.object({
    empresas: z.array(empresaBackupSchema).min(1, 'El respaldo no contiene ninguna empresa.'),
    usuarios: z.array(usuarioBackupSchema).min(1, 'El respaldo no contiene usuarios.'),
    contactos: z.array(contactoBackupSchema).optional(),
  }),
})

export type BrindoBackupPayload = z.infer<typeof brindoBackupSchema>

export async function exportLocalBackup(db: BrindoDatabase = brindoDb): Promise<BrindoBackupPayload> {
  const [empresas, usuarios, contactos] = await Promise.all([
    db.empresas.toArray(),
    db.usuarios.toArray(),
    db.contactos.toArray(),
  ])

  return {
    app: 'Brindo POS',
    version: 2,
    exportedAt: new Date().toISOString(),
    data: {
      empresas,
      usuarios,
      contactos,
    },
  }
}

export async function importLocalBackup(
  rawJson: string,
  db: BrindoDatabase = brindoDb,
): Promise<{ empresasCount: number; usuariosCount: number; contactosCount: number }> {
  let parsed: unknown
  try {
    parsed = JSON.parse(rawJson)
  } catch {
    throw new Error('El archivo seleccionado no es un JSON válido.')
  }

  const validation = brindoBackupSchema.safeParse(parsed)
  if (!validation.success) {
    throw new Error('El archivo no corresponde a un respaldo válido de Brindo POS.')
  }

  const { empresas, usuarios, contactos = [] } = validation.data.data

  await db.transaction('rw', db.empresas, db.usuarios, db.sesiones, db.contactos, async () => {
    await db.sesiones.clear()
    await db.contactos.clear()
    await db.usuarios.clear()
    await db.empresas.clear()
    await db.empresas.bulkAdd(empresas as EmpresaEntity[])
    await db.usuarios.bulkAdd(usuarios as UsuarioEntity[])
    if (contactos.length > 0) {
      await db.contactos.bulkAdd(contactos as ContactoEntity[])
    }
  })

  return {
    empresasCount: empresas.length,
    usuariosCount: usuarios.length,
    contactosCount: contactos.length,
  }
}

export function downloadTextFile(filename: string, content: string, mimeType = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
