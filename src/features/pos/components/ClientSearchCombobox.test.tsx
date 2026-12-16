import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import type { ContactRecord } from '@/features/contactos/types/contacts.types'
import { ClientSearchCombobox } from '@/features/pos/components/ClientSearchCombobox'

const CLIENTS: ContactRecord[] = [
  {
    id: 'c-1',
    empresaId: 'e-1',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    createdBy: 'u-1',
    nombre: 'Carlos Mendoza',
    documento: 'V-12345678',
    esCliente: true,
    esProveedor: false,
  },
  {
    id: 'c-2',
    empresaId: 'e-1',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    createdBy: 'u-1',
    nombre: 'Ana Torres',
    documento: 'V-87654321',
    esCliente: true,
    esProveedor: false,
  },
]

function Harness() {
  const [selectedId, setSelectedId] = useState('')
  return (
    <ClientSearchCombobox
      clients={CLIENTS}
      selectedClientId={selectedId}
      onSelectClient={setSelectedId}
    />
  )
}

describe('ClientSearchCombobox', () => {
  it('filters clients as user types, selects one, and allows clearing', async () => {
    const user = userEvent.setup()
    render(<Harness />)

    const input = screen.getByLabelText('Buscar cliente')
    await user.type(input, 'Mendoza')

    expect(screen.getByRole('option', { name: /Carlos Mendoza/ })).toBeInTheDocument()
    expect(screen.queryByRole('option', { name: /Ana Torres/ })).not.toBeInTheDocument()

    await user.click(screen.getByRole('option', { name: /Carlos Mendoza/ }))
    expect(screen.getByText('Carlos Mendoza')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Quitar cliente seleccionado' }))
    expect(screen.getByLabelText('Buscar cliente')).toBeInTheDocument()
  })
})
