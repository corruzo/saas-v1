import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { AuthPage } from '@/features/auth/pages/AuthPage'

describe('AuthPage (Fase 1 - Onboarding nativo y Login)', () => {
  it('starts on first-run onboarding and completes setup to reach login', async () => {
    const user = userEvent.setup()
    render(<AuthPage />)

    expect(screen.getByRole('heading', { name: 'Configura tu local' })).toBeInTheDocument()

    await user.type(screen.getByLabelText('Nombre del local'), 'Bodegón El Ávila')
    await user.click(screen.getByRole('button', { name: 'Bar' }))
    await user.click(screen.getByRole('button', { name: 'Continuar' }))

    expect(screen.getByRole('heading', { name: 'Crea la cuenta principal' })).toBeInTheDocument()

    await user.type(screen.getByLabelText('Tu nombre completo'), 'Carlos Méndez')
    await user.type(screen.getByLabelText('Correo electrónico'), 'carlos@avilapos.com')
    await user.type(screen.getByLabelText('Contraseña (mínimo 8 caracteres)'), 'secreto123')
    await user.click(screen.getByRole('button', { name: 'Finalizar configuración' }))

    expect(await screen.findByRole('heading', { name: '¡Tu local está listo!' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Ir a iniciar sesión' }))

    expect(screen.getByRole('heading', { name: 'Inicia sesión' })).toBeInTheDocument()
    expect(screen.getByText('Bodegón El Ávila')).toBeInTheDocument()
  })

  it('allows previewing login directly, toggling password visibility, and simulating error', async () => {
    const user = userEvent.setup()
    render(<AuthPage />)

    await user.click(screen.getByRole('button', { name: 'Ver pantalla de Login' }))
    expect(screen.getByRole('heading', { name: 'Inicia sesión' })).toBeInTheDocument()

    const passwordInput = screen.getByLabelText('Contraseña')
    expect(passwordInput).toHaveAttribute('type', 'password')

    await user.click(screen.getByRole('button', { name: 'Mostrar contraseña' }))
    expect(passwordInput).toHaveAttribute('type', 'text')

    await user.type(screen.getByLabelText('Correo'), 'carlos@tubodegon.com')
    await user.type(passwordInput, 'error')
    await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'El correo o la contraseña no coinciden',
    )
  })
})
