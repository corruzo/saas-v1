import { KeyRound, Pencil, Plus, Power, Trash2, Users } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { AuthFeedbackBanner } from '@/features/auth/components/AuthFeedbackBanner'
import { useAuth } from '@/features/auth/context/useAuth'
import { ResetUserPasswordModal } from '@/features/usuarios/components/ResetUserPasswordModal'
import { UserFormModal } from '@/features/usuarios/components/UserFormModal'
import { useUsers } from '@/features/usuarios/hooks/useUsers'
import {
  canCreateUsers,
  canDeleteUsers,
  canEditUser,
  canManageUserPasswords,
  canToggleUserStatus,
} from '@/features/usuarios/services/permissions'
import type { UserSummary } from '@/features/usuarios/types/users.types'

export function UsersSection() {
  const { session } = useAuth()
  const {
    users,
    isLoading,
    isMutating,
    feedback,
    setFeedback,
    createUser,
    updateUser,
    toggleUserActive,
    deleteUser,
    resetUserPassword,
  } = useUsers()

  const [formModalOpen, setFormModalOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<UserSummary | null>(null)
  const [passwordTarget, setPasswordTarget] = useState<UserSummary | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  if (!session) return null

  const allowCreate = canCreateUsers(session.rol)
  const allowPasswords = canManageUserPasswords(session.rol)
  const allowDelete = canDeleteUsers(session.rol)

  const openCreateModal = () => {
    setFeedback(null)
    setEditingUser(null)
    setFormModalOpen(true)
  }

  const openEditModal = (user: UserSummary) => {
    setFeedback(null)
    setEditingUser(user)
    setFormModalOpen(true)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eef5ff] text-[#0066ff]">
            <Users className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#0a1f4d]">
              Gestión de usuarios
            </h1>
            <p className="text-sm text-[#4a5d80]">
              Crea perfiles, asigna roles, inhabilita accesos o elimina cuentas sin registros vinculados.
            </p>
          </div>
        </div>

        {allowCreate && (
          <Button type="button" size="sm" onClick={openCreateModal}>
            <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            Nuevo usuario
          </Button>
        )}
      </div>

      <AuthFeedbackBanner feedback={feedback} />

      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-sm text-[#4a5d80]">Cargando usuarios...</div>
        ) : users.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#4a5d80]">
            No hay usuarios registrados en este local.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#e3e8f2] bg-[#f4f6fa] text-xs font-semibold uppercase tracking-wider text-[#4a5d80]">
                <tr>
                  <th className="px-5 py-3.5">Nombre y apellido</th>
                  <th className="px-5 py-3.5">Correo</th>
                  <th className="px-5 py-3.5">Rol</th>
                  <th className="px-5 py-3.5">Estado</th>
                  <th className="px-5 py-3.5 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e3e8f2]">
                {users.map((user) => {
                  const isSelf = user.id === session.usuarioId
                  const editable = canEditUser(session.rol, user.rol)
                  const toggleable = canToggleUserStatus(
                    session.rol,
                    session.usuarioId,
                    user.id,
                    user.rol,
                  )
                  const deletable = allowDelete && editable && !isSelf && user.canDelete

                  return (
                    <tr key={user.id} className="hover:bg-[#f4f6fa]/50">
                      <td className="px-5 py-3.5 font-semibold text-[#0a1f4d]">
                        {user.nombre}
                        {isSelf && (
                          <span className="ml-2 text-xs font-normal text-[#4a5d80]">(Tú)</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-[#4a5d80]">{user.correo}</td>
                      <td className="px-5 py-3.5">
                        <Badge variant="info">{user.rol}</Badge>
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge variant={user.activo ? 'success' : 'neutral'}>
                          {user.activo ? 'Activo' : 'Inhabilitado'}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          {editable && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-8 px-2.5 text-xs"
                              onClick={() => openEditModal(user)}
                              disabled={isMutating}
                            >
                              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                              Editar
                            </Button>
                          )}

                          {allowPasswords && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-8 px-2.5 text-xs"
                              onClick={() => setPasswordTarget(user)}
                              disabled={isMutating}
                            >
                              <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                              Clave
                            </Button>
                          )}

                          {toggleable && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-8 px-2.5 text-xs"
                              onClick={() => void toggleUserActive(user.id, !user.activo)}
                              disabled={isMutating}
                            >
                              <Power className="h-3.5 w-3.5" aria-hidden="true" />
                              {user.activo ? 'Inhabilitar' : 'Habilitar'}
                            </Button>
                          )}

                          {deletable &&
                            (confirmDeleteId === user.id ? (
                              <Button
                                type="button"
                                variant="primary"
                                size="sm"
                                className="h-8 px-2.5 text-xs bg-red-600 hover:bg-red-700"
                                onClick={() => {
                                  setConfirmDeleteId(null)
                                  void deleteUser(user.id)
                                }}
                                disabled={isMutating}
                              >
                                Confirmar
                              </Button>
                            ) : (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="h-8 px-2.5 text-xs text-red-600 hover:bg-red-50 hover:border-red-200"
                                onClick={() => setConfirmDeleteId(user.id)}
                                disabled={isMutating}
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                Eliminar
                              </Button>
                            ))}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <UserFormModal
        open={formModalOpen}
        actorRol={session.rol}
        editingUser={editingUser}
        isSubmitting={isMutating}
        onClose={() => setFormModalOpen(false)}
        onCreate={createUser}
        onUpdate={updateUser}
      />

      <ResetUserPasswordModal
        user={passwordTarget}
        isSubmitting={isMutating}
        onClose={() => setPasswordTarget(null)}
        onSubmit={resetUserPassword}
      />
    </div>
  )
}
