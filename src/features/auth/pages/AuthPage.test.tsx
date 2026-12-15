import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { BrindoDatabase } from '@/db/brindoDb'
import { AuthProvider } from '@/features/auth/context/AuthContext'
import { AuthPage } from '@/features/auth/pages/AuthPage'
import { DexieAuthRepository } from '@/features/auth/services/dexieAuthRepository'

describe('AuthPage (Fase 2 - Persistencia local real)', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('runs real onboarding, shows one-time recovery code, and logs in against IndexedDB', async () => {
    const user = userEvent.setup()
    const db = new BrindoDatabase(`auth_page_test_${crypto.randomUUID()}`)
    const repo = new DexieAuthRepository(db)

    render(
      <AuthProvider repository={repo}>
        <AuthPage />
      </AuthProvider>,
    )

    expect(await screen.findByRole('heading', { name: 'Configura tu local' })).toBeInTheDocument()

    await user.type(screen.getByLabelText('Nombre del local'), 'Bodegón El Ávila')
    await user.click(screen.getByRole('button', { name: 'Bar' }))
    await user.click(screen.getByRole('button', { name: 'Continuar' }))

    expect(screen.getByRole('heading', { name: 'Crea la cuenta principal' })).toBeInTheDocument()

    await user.type(screen.getByLabelText('Tu nombre completo'), 'Carlos Méndez')
    await user.type(screen.getByLabelText('Correo electrónico'), 'carlos@avilapos.com')
    await user.type(screen.getByLabelText('Contraseña (mínimo 8 caracteres)'), 'secreto123')
    await user.click(screen.getByRole('button', { name: 'Finalizar configuración' }))

    expect(
      await screen.findByRole('heading', { name: 'Guarda tu código de recuperación' }),
    ).toBeInTheDocument()
    expect(screen.getByText(/^BRINDO-/)).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: 'Ya guardé mi código, ir a iniciar sesión' }),
    )

    expect(screen.getByRole('heading', { name: 'Inicia sesión' })).toBeInTheDocument()
    expect(screen.getByText('Bodegón El Ávila')).toBeInTheDocument()
  })
})
