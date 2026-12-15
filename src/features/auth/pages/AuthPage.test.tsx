import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { AuthPage } from '@/features/auth/pages/AuthPage'

describe('AuthPage (Fase 1)', () => {
  it('renders the hero headline, 3 value props, and login card', () => {
    render(<AuthPage />)

    expect(screen.getByText('Controla tu barra,')).toBeInTheDocument()
    expect(screen.getByText('cada botella')).toBeInTheDocument()
    expect(screen.getByText('bien contada.')).toBeInTheDocument()

    expect(
      screen.getByText('Vende rápido y entrega tu recibo en segundos'),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Un inventario que cuadra: nada cambia sin un movimiento registrado'),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Funciona en tu computadora, sin depender de internet'),
    ).toBeInTheDocument()

    expect(screen.getByRole('heading', { name: 'Inicia sesión' })).toBeInTheDocument()
  })

  it('switches between login, register, and recover views without reload', async () => {
    const user = userEvent.setup()
    render(<AuthPage />)

    await user.click(screen.getByRole('button', { name: 'Crea tu negocio' }))
    expect(screen.getByRole('heading', { name: 'Crea tu negocio' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Inicia sesión' }))
    expect(screen.getByRole('heading', { name: 'Inicia sesión' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '¿Olvidaste tu contraseña?' }))
    expect(screen.getByRole('heading', { name: 'Recuperar contraseña' })).toBeInTheDocument()
  })

  it('toggles password visibility and shows simulated error when password is "error"', async () => {
    const user = userEvent.setup()
    render(<AuthPage />)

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
