import { Search, User, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Input } from '@/components/ui/input'
import type { ContactRecord } from '@/features/contactos/types/contacts.types'

interface ClientSearchComboboxProps {
  clients: ContactRecord[]
  selectedClientId: string
  onSelectClient: (clientId: string) => void
}

export function ClientSearchCombobox({
  clients,
  selectedClientId,
  onSelectClient,
}: ClientSearchComboboxProps) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement | null>(null)

  const selectedClient = useMemo(
    () => clients.find((c) => c.id === selectedClientId) ?? null,
    [clients, selectedClientId],
  )

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase()
    const filtered = q
      ? clients.filter(
          (c) =>
            c.nombre.toLowerCase().includes(q) ||
            (c.documento?.toLowerCase().includes(q) ?? false) ||
            (c.telefono?.toLowerCase().includes(q) ?? false),
        )
      : clients
    return filtered.slice(0, 6)
  }, [clients, query])

  useEffect(() => {
    if (!open) return
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [open])

  if (selectedClient) {
    return (
      <div className="flex h-9 items-center justify-between gap-2 rounded-[11px] border border-[#0066ff]/40 bg-[#eef5ff] px-3 text-xs">
        <span className="flex items-center gap-1.5 truncate font-semibold text-[#0a1f4d]">
          <User className="h-3.5 w-3.5 shrink-0 text-[#0066ff]" aria-hidden="true" />
          <span className="truncate">{selectedClient.nombre}</span>
          {selectedClient.documento && (
            <span className="text-[#4a5d80] font-normal">· {selectedClient.documento}</span>
          )}
        </span>
        <button
          type="button"
          onClick={() => {
            onSelectClient('')
            setQuery('')
          }}
          aria-label="Quitar cliente seleccionado"
          className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[#4a5d80] hover:bg-white hover:text-[#0a1f4d] cursor-pointer"
        >
          <X className="h-3 w-3" />
        </button>
      </div>
    )
  }

  return (
    <div ref={containerRef} className="relative">
      <Search
        className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7f90ae]"
        aria-hidden="true"
      />
      <Input
        id="pos-cliente"
        type="search"
        value={query}
        onFocus={() => setOpen(true)}
        onChange={(e) => {
          setQuery(e.target.value)
          setOpen(true)
        }}
        placeholder="Buscar cliente (opcional)..."
        className="h-9 pl-8 text-xs"
        aria-label="Buscar cliente"
        aria-expanded={open}
        autoComplete="off"
      />

      {open && (
        <div
          role="listbox"
          aria-label="Resultados de clientes"
          className="absolute left-0 right-0 mt-1 max-h-48 overflow-y-auto rounded-xl border border-[#e3e8f2] bg-white p-1 shadow-[0_14px_35px_-15px_rgba(10,31,77,0.22)] z-30"
        >
          {matches.length === 0 ? (
            <p className="px-3 py-2 text-xs text-[#4a5d80]">
              {clients.length === 0
                ? 'Sin clientes registrados (se usará Cliente general).'
                : 'Sin coincidencias.'}
            </p>
          ) : (
            matches.map((client) => (
              <button
                key={client.id}
                type="button"
                role="option"
                aria-selected={false}
                onClick={() => {
                  onSelectClient(client.id)
                  setQuery('')
                  setOpen(false)
                }}
                className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs hover:bg-[#f4f6fa] cursor-pointer"
              >
                <span className="font-semibold text-[#0a1f4d] truncate">{client.nombre}</span>
                {client.documento && (
                  <span className="text-[11px] text-[#4a5d80] shrink-0">{client.documento}</span>
                )}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  )
}
