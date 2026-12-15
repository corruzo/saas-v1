import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { BrindoDatabase } from '@/db/brindoDb'
import { AuthProvider } from '@/features/auth/context/AuthContext'
import { DexieAuthRepository } from '@/features/auth/services/dexieAuthRepository'
import { WorkspacePage } from '@/features/dashboard/pages/WorkspacePage'

describe('WorkspacePage dropdown & modals', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('opens User Profile modal and Business Profile modal separately from top-right dropdown', async () => {
    const user = userEvent.setup()
    const db = new BrindoDatabase(`workspace_test_${crypto.randomUUID()}`)
    const repo = new DexieAuthRepository(db)

    await repo.completeOnboarding({
      nombreNegocio: 'Bodegón El Ávila',
      tipoNegocio: 'Bar y Bodegón',
      nombre: 'Carlos Méndez',
      correo: 'carlos@avila.com',
      contrasena: 'password123',
    })
    await repo.login({ correo: 'carlos@avila.com', contrasena: 'password123' })

    render(
      <AuthProvider repository={repo}>
        <WorkspacePage />
      </AuthProvider>,
    )

    const menuTrigger = await screen.findByRole('button', { name: 'Menú de cuenta y comercio' })
    await user.click(menuTrigger)

    expect(screen.getByRole('menuitem', { name: 'Perfil de usuario' })).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: 'Perfil del comercio' })).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: 'Cerrar sesión' })).toBeInTheDocument()

    await user.click(screen.getByRole('menuitem', { name: 'Perfil de usuario' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Perfil de usuario' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Cerrar ventana' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    await user.click(menuTrigger)
    await user.click(screen.getByRole('menuitem', { name: 'Perfil del comercio' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Perfil del comercio' })).toBeInTheDocument()
  })
})
