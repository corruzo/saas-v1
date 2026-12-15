import type { ContactoEntity } from '@/db/types'
import type { EntityId } from '@/types/common'

export type ContactFilter = 'todos' | 'clientes' | 'proveedores' | 'ambos'

export type ContactRecord = ContactoEntity

export interface ContactInput {
  nombre: string
  documento?: string
  telefono?: string
  correo?: string
  direccion?: string
  notas?: string
  esCliente: boolean
  esProveedor: boolean
}

export interface ContactsResult<T = void> {
  ok: boolean
  message: string
  data?: T
}

export interface ContactsRepository {
  listByEmpresa(
    empresaId: EntityId,
    actorUsuarioId: EntityId,
  ): Promise<ContactsResult<ContactRecord[]>>
  createContact(
    empresaId: EntityId,
    actorUsuarioId: EntityId,
    input: ContactInput,
  ): Promise<ContactsResult<ContactRecord>>
  updateContact(
    empresaId: EntityId,
    actorUsuarioId: EntityId,
    contactId: EntityId,
    input: ContactInput,
  ): Promise<ContactsResult<ContactRecord>>
  deleteContact(
    empresaId: EntityId,
    actorUsuarioId: EntityId,
    contactId: EntityId,
  ): Promise<ContactsResult>
}
