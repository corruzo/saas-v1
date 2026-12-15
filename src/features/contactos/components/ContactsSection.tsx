import { BookUser, Plus, Search } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { Input } from '@/components/ui/input'
import { TableSkeleton } from '@/components/ui/skeleton'
import { AuthFeedbackBanner } from '@/features/auth/components/AuthFeedbackBanner'
import { useAuth } from '@/features/auth/context/useAuth'
import { ContactFormModal } from '@/features/contactos/components/ContactFormModal'
import { ContactRowActionsDropdown } from '@/features/contactos/components/ContactRowActionsDropdown'
import { useContacts } from '@/features/contactos/hooks/useContacts'
import {
  canCreateOrEditContacts,
  canDeleteContacts,
} from '@/features/contactos/services/contactsPermissions'
import type { ContactFilter, ContactRecord } from '@/features/contactos/types/contacts.types'
import { cn } from '@/lib/utils'

const FILTER_OPTIONS: Array<{ value: ContactFilter; label: string }> = [
  { value: 'todos', label: 'Todos' },
  { value: 'clientes', label: 'Clientes' },
  { value: 'proveedores', label: 'Proveedores' },
  { value: 'ambos', label: 'Ambos' },
]

export function ContactsSection() {
  const { session } = useAuth()
  const {
    contacts,
    filteredContacts,
    searchQuery,
    setSearchQuery,
    filter,
    setFilter,
    isLoading,
    isMutating,
    feedback,
    setFeedback,
    createContact,
    updateContact,
    deleteContact,
  } = useContacts()

  const [modalOpen, setModalOpen] = useState(false)
  const [editingContact, setEditingContact] = useState<ContactRecord | null>(null)

  if (!session) return null

  const allowEdit = canCreateOrEditContacts(session.rol)
  const allowDelete = canDeleteContacts(session.rol)

  const openCreateModal = () => {
    setFeedback(null)
    setEditingContact(null)
    setModalOpen(true)
  }

  const openEditModal = (contact: ContactRecord) => {
    setFeedback(null)
    setEditingContact(contact)
    setModalOpen(true)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eef5ff] text-[#0066ff]">
            <BookUser className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#0a1f4d]">
              Clientes y proveedores
            </h1>
            <p className="text-sm text-[#4a5d80]">
              Directorio unificado para ventas, compras y notas de contacto.
            </p>
          </div>
        </div>

        {allowEdit && (
          <Button type="button" size="sm" onClick={openCreateModal}>
            <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            Nuevo contacto
          </Button>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7f90ae]"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por nombre, RIF o teléfono..."
            className="pl-10 h-10"
            aria-label="Buscar contactos"
          />
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrar contactos">
          {FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setFilter(opt.value)}
              className={cn(
                'rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                filter === opt.value
                  ? 'border-[#0066ff] bg-[#eef5ff] text-[#0066ff]'
                  : 'border-[#e3e8f2] bg-white text-[#4a5d80] hover:bg-[#f4f6fa]',
              )}
              aria-pressed={filter === opt.value}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <AuthFeedbackBanner feedback={feedback} />

      <Card className="overflow-hidden">
        {isLoading ? (
          <TableSkeleton rows={4} columns={5} />
        ) : filteredContacts.length === 0 ? (
          <EmptyState
            icon={BookUser}
            title={
              contacts.length === 0
                ? 'Aún no hay contactos registrados'
                : 'Sin resultados para tu búsqueda'
            }
            description={
              contacts.length === 0
                ? 'Agrega tus clientes habituales y proveedores de licores o insumos.'
                : 'Prueba con otro nombre, RIF/cédula o cambia el filtro seleccionado.'
            }
            action={
              contacts.length === 0 && allowEdit ? (
                <Button type="button" size="sm" onClick={openCreateModal}>
                  <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  Nuevo contacto
                </Button>
              ) : undefined
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#e3e8f2] bg-[#f4f6fa] text-xs font-semibold uppercase tracking-wider text-[#4a5d80]">
                <tr>
                  <th className="px-5 py-3.5">Nombre</th>
                  <th className="px-5 py-3.5">RIF / Cédula</th>
                  <th className="px-5 py-3.5">Teléfono / Correo</th>
                  <th className="px-5 py-3.5">Tipo</th>
                  <th className="px-5 py-3.5 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e3e8f2]">
                {filteredContacts.map((contact) => (
                  <tr key={contact.id} className="hover:bg-[#f4f6fa]/50">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-[#0a1f4d]">{contact.nombre}</p>
                      {contact.direccion && (
                        <p className="text-xs text-[#4a5d80] truncate max-w-[220px]">
                          {contact.direccion}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-[#4a5d80]">{contact.documento ?? '—'}</td>
                    <td className="px-5 py-3.5">
                      <p className="text-[#0a1f4d]">{contact.telefono ?? '—'}</p>
                      {contact.correo && <p className="text-xs text-[#4a5d80]">{contact.correo}</p>}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex flex-wrap gap-1.5">
                        {contact.esCliente && <Badge variant="info">Cliente</Badge>}
                        {contact.esProveedor && <Badge variant="neutral">Proveedor</Badge>}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <ContactRowActionsDropdown
                        contact={contact}
                        canEdit={allowEdit}
                        canDelete={allowDelete}
                        disabled={isMutating}
                        onEdit={() => openEditModal(contact)}
                        onDelete={() => void deleteContact(contact.id)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <ContactFormModal
        open={modalOpen}
        editingContact={editingContact}
        isSubmitting={isMutating}
        onClose={() => setModalOpen(false)}
        onCreate={createContact}
        onUpdate={updateContact}
      />
    </div>
  )
}
