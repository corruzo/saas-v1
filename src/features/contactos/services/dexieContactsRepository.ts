import { type BrindoDatabase, brindoDb } from '@/db/brindoDb'
import type { ContactoEntity } from '@/db/types'
import {
  canCreateOrEditContacts,
  canDeleteContacts,
  canViewContactsModule,
} from '@/features/contactos/services/contactsPermissions'
import type {
  ContactInput,
  ContactRecord,
  ContactsRepository,
  ContactsResult,
} from '@/features/contactos/types/contacts.types'
import { generateId } from '@/lib/crypto'
import type { EntityId } from '@/types/common'

function normalizeOptional(value?: string): string | undefined {
  const trimmed = value?.trim()
  return trimmed ? trimmed : undefined
}

export class DexieContactsRepository implements ContactsRepository {
  private readonly db: BrindoDatabase

  constructor(db: BrindoDatabase = brindoDb) {
    this.db = db
  }

  async listByEmpresa(
    empresaId: EntityId,
    actorUsuarioId: EntityId,
  ): Promise<ContactsResult<ContactRecord[]>> {
    const actor = await this.db.usuarios.get(actorUsuarioId)
    if (!actor || actor.empresaId !== empresaId || !canViewContactsModule(actor.rol)) {
      return { ok: false, message: 'No tienes permiso para ver el directorio de contactos.' }
    }

    const items = await this.db.contactos.where('empresaId').equals(empresaId).toArray()
    items.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
    return { ok: true, message: 'Contactos cargados.', data: items }
  }

  async createContact(
    empresaId: EntityId,
    actorUsuarioId: EntityId,
    input: ContactInput,
  ): Promise<ContactsResult<ContactRecord>> {
    const actor = await this.db.usuarios.get(actorUsuarioId)
    if (!actor || actor.empresaId !== empresaId || !canCreateOrEditContacts(actor.rol)) {
      return { ok: false, message: 'No tienes permiso para registrar contactos.' }
    }

    if (!input.esCliente && !input.esProveedor) {
      return { ok: false, message: 'El contacto debe ser Cliente, Proveedor o ambos.' }
    }

    const now = new Date().toISOString()
    const contact: ContactoEntity = {
      id: generateId(),
      empresaId,
      createdAt: now,
      updatedAt: now,
      createdBy: actorUsuarioId,
      nombre: input.nombre.trim(),
      documento: normalizeOptional(input.documento)?.toUpperCase(),
      telefono: normalizeOptional(input.telefono),
      correo: normalizeOptional(input.correo)?.toLowerCase(),
      direccion: normalizeOptional(input.direccion),
      notas: normalizeOptional(input.notas),
      esCliente: input.esCliente,
      esProveedor: input.esProveedor,
    }

    await this.db.contactos.add(contact)
    return { ok: true, message: `Contacto "${contact.nombre}" registrado.`, data: contact }
  }

  async updateContact(
    empresaId: EntityId,
    actorUsuarioId: EntityId,
    contactId: EntityId,
    input: ContactInput,
  ): Promise<ContactsResult<ContactRecord>> {
    const [actor, existing] = await Promise.all([
      this.db.usuarios.get(actorUsuarioId),
      this.db.contactos.get(contactId),
    ])

    if (!actor || actor.empresaId !== empresaId || !canCreateOrEditContacts(actor.rol)) {
      return { ok: false, message: 'No tienes permiso para editar contactos.' }
    }

    if (!existing || existing.empresaId !== empresaId) {
      return { ok: false, message: 'Contacto no encontrado.' }
    }

    if (!input.esCliente && !input.esProveedor) {
      return { ok: false, message: 'El contacto debe ser Cliente, Proveedor o ambos.' }
    }

    const updated: ContactoEntity = {
      ...existing,
      nombre: input.nombre.trim(),
      documento: normalizeOptional(input.documento)?.toUpperCase(),
      telefono: normalizeOptional(input.telefono),
      correo: normalizeOptional(input.correo)?.toLowerCase(),
      direccion: normalizeOptional(input.direccion),
      notas: normalizeOptional(input.notas),
      esCliente: input.esCliente,
      esProveedor: input.esProveedor,
      updatedAt: new Date().toISOString(),
    }

    await this.db.contactos.put(updated)
    return { ok: true, message: `Contacto "${updated.nombre}" actualizado.`, data: updated }
  }

  async deleteContact(
    empresaId: EntityId,
    actorUsuarioId: EntityId,
    contactId: EntityId,
  ): Promise<ContactsResult> {
    const [actor, existing] = await Promise.all([
      this.db.usuarios.get(actorUsuarioId),
      this.db.contactos.get(contactId),
    ])

    if (!actor || actor.empresaId !== empresaId || !canDeleteContacts(actor.rol)) {
      return { ok: false, message: 'No tienes permiso para eliminar contactos.' }
    }

    if (!existing || existing.empresaId !== empresaId) {
      return { ok: false, message: 'Contacto no encontrado.' }
    }

    await this.db.contactos.delete(contactId)
    return { ok: true, message: `Contacto "${existing.nombre}" eliminado.` }
  }
}

export const dexieContactsRepository = new DexieContactsRepository()
