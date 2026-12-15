import { beforeEach, describe, expect, it } from 'vitest'
import { BrindoDatabase } from '@/db/brindoDb'
import { DexieAuthRepository } from '@/features/auth/services/dexieAuthRepository'
import { DexieContactsRepository } from '@/features/contactos/services/dexieContactsRepository'
import { DexieUsersRepository } from '@/features/usuarios/services/dexieUsersRepository'

describe('DexieContactsRepository', () => {
  let db: BrindoDatabase
  let authRepo: DexieAuthRepository
  let usersRepo: DexieUsersRepository
  let contactsRepo: DexieContactsRepository
  let empresaId: string
  let ownerId: string

  beforeEach(async () => {
    localStorage.clear()
    db = new BrindoDatabase(`contacts_test_${crypto.randomUUID()}`)
    authRepo = new DexieAuthRepository(db)
    usersRepo = new DexieUsersRepository(db)
    contactsRepo = new DexieContactsRepository(db)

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

  it('creates, updates, lists, and deletes a contact that is both client and supplier', async () => {
    const created = await contactsRepo.createContact(empresaId, ownerId, {
      nombre: 'Distribuidora Polar C.A.',
      documento: 'j-00012345-6',
      telefono: '0212-5550000',
      correo: 'Ventas@Polar.com',
      esCliente: true,
      esProveedor: true,
    })

    expect(created.ok).toBe(true)
    expect(created.data?.documento).toBe('J-00012345-6')
    expect(created.data?.correo).toBe('ventas@polar.com')

    const updated = await contactsRepo.updateContact(empresaId, ownerId, created.data!.id, {
      nombre: 'Distribuidora Polar',
      esCliente: false,
      esProveedor: true,
    })
    expect(updated.ok).toBe(true)
    expect(updated.data?.esCliente).toBe(false)

    const list = await contactsRepo.listByEmpresa(empresaId, ownerId)
    expect(list.data).toHaveLength(1)

    const deleted = await contactsRepo.deleteContact(empresaId, ownerId, created.data!.id)
    expect(deleted.ok).toBe(true)
  })

  it('enforces role permissions in the data layer', async () => {
    const cashier = await usersRepo.createUser(empresaId, ownerId, {
      nombre: 'Luis Cajero',
      correo: 'luis@avila.com',
      clave: 'cajero-password-1',
      rol: 'Cajero',
    })
    const readonly = await usersRepo.createUser(empresaId, ownerId, {
      nombre: 'Sofía Lectura',
      correo: 'sofia@avila.com',
      clave: 'lectura-password-1',
      rol: 'Solo lectura',
    })

    const createdByCashier = await contactsRepo.createContact(empresaId, cashier.data!.id, {
      nombre: 'Cliente Frecuente',
      esCliente: true,
      esProveedor: false,
    })
    expect(createdByCashier.ok).toBe(true)

    const deleteByCashier = await contactsRepo.deleteContact(
      empresaId,
      cashier.data!.id,
      createdByCashier.data!.id,
    )
    expect(deleteByCashier.ok).toBe(false)

    const createByReadonly = await contactsRepo.createContact(empresaId, readonly.data!.id, {
      nombre: 'Intento',
      esCliente: true,
      esProveedor: false,
    })
    expect(createByReadonly.ok).toBe(false)
  })
})
