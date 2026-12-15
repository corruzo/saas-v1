import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { UserRowActionsDropdown } from '@/features/usuarios/components/UserRowActionsDropdown'
import type { UserSummary } from '@/features/usuarios/types/users.types'

const SAMPLE_USER: UserSummary = {
  id: 'u-2',
  empresaId: 'emp-1',
  nombre: 'María Pérez',
  correo: 'maria@avila.com',
  rol: 'Cajero',
  activo: true,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  createdBy: 'u-1',
  canDelete: true,
}

describe('UserRowActionsDropdown', () => {
  it('opens menu from 3-dot button and triggers actions', async () => {
    const user = userEvent.setup()
    const onEdit = vi.fn()
    const onResetPassword = vi.fn()
    const onToggleActive = vi.fn()
    const onDelete = vi.fn()

    render(
      <UserRowActionsDropdown
        user={SAMPLE_USER}
        editable
        allowPasswords
        toggleable
        deletable
        disabled={false}
        onEdit={onEdit}
        onResetPassword={onResetPassword}
        onToggleActive={onToggleActive}
        onDelete={onDelete}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Acciones para María Pérez' }))

    expect(screen.getByRole('menuitem', { name: 'Editar' })).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: 'Cambiar clave' })).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: 'Inhabilitar acceso' })).toBeInTheDocument()

    await user.click(screen.getByRole('menuitem', { name: 'Eliminar' }))
    expect(onDelete).not.toHaveBeenCalled()

    await user.click(screen.getByRole('menuitem', { name: 'Confirmar eliminar' }))
    expect(onDelete).toHaveBeenCalledTimes(1)
  })
})
