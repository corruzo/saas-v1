import {
  BookUser,
  HardDrive,
  LayoutDashboard,
  Menu,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  ShoppingCart,
  Store,
  Users,
  Wine,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { BrindoLogo } from '@/components/brand/BrindoLogo'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { useAuth } from '@/features/auth/context/useAuth'
import { BackupControls } from '@/features/backup/components/BackupControls'
import { BusinessProfileModal } from '@/features/configuracion/components/BusinessProfileModal'
import { UserProfileModal } from '@/features/configuracion/components/UserProfileModal'
import { ContactsSection } from '@/features/contactos/components/ContactsSection'
import { canViewContactsModule } from '@/features/contactos/services/contactsPermissions'
import { UserAccountDropdown } from '@/features/dashboard/components/UserAccountDropdown'
import { DispatchesSection } from '@/features/despachos/components/DispatchesSection'
import { InventorySection } from '@/features/inventario/components/InventorySection'
import { canViewInventoryModule } from '@/features/inventario/services/inventoryPermissions'
import { PosSection } from '@/features/pos/components/PosSection'
import { canUsePos, canViewDispatches } from '@/features/pos/services/posPermissions'
import { UsersSection } from '@/features/usuarios/components/UsersSection'
import { canViewUsersModule } from '@/features/usuarios/services/permissions'
import { cn } from '@/lib/utils'

type ActiveModal = 'user' | 'business' | null
type ActiveSection = 'overview' | 'pos' | 'dispatches' | 'contacts' | 'inventory' | 'users'

const SECTION_TITLES: Record<ActiveSection, string> = {
  overview: 'Inicio',
  pos: 'POS (Caja)',
  dispatches: 'Despachos en barra',
  contacts: 'Contactos',
  inventory: 'Inventario',
  users: 'Usuarios',
}

export function WorkspacePage() {
  const { session, business, logout } = useAuth()
  const [activeModal, setActiveModal] = useState<ActiveModal>(null)
  const [activeSection, setActiveSection] = useState<ActiveSection>('overview')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  if (!session) return null

  const showPos = canUsePos(session.rol)
  const showDispatches = canViewDispatches(session.rol)
  const showContacts = canViewContactsModule(session.rol)
  const showInventory = canViewInventoryModule(session.rol)
  const showUsers = canViewUsersModule(session.rol)

  const effectiveSection: ActiveSection =
    (activeSection === 'pos' && !showPos) ||
    (activeSection === 'dispatches' && !showDispatches) ||
    (activeSection === 'contacts' && !showContacts) ||
    (activeSection === 'inventory' && !showInventory) ||
    (activeSection === 'users' && !showUsers)
      ? 'overview'
      : activeSection

  const navItems = [
    { id: 'overview' as const, label: 'Inicio', icon: LayoutDashboard, visible: true },
    { id: 'pos' as const, label: 'POS (Caja)', icon: ShoppingCart, visible: showPos },
    { id: 'dispatches' as const, label: 'Despachos', icon: Wine, visible: showDispatches },
    { id: 'inventory' as const, label: 'Inventario', icon: Package, visible: showInventory },
    { id: 'contacts' as const, label: 'Contactos', icon: BookUser, visible: showContacts },
    { id: 'users' as const, label: 'Usuarios', icon: Users, visible: showUsers },
  ].filter((item) => item.visible)

  const handleSelectSection = (section: ActiveSection) => {
    setActiveSection(section)
    setMobileMenuOpen(false)
  }

  const renderNavContent = (collapsed = false) => (
    <div className="flex h-full flex-col justify-between p-3">
      <div className="space-y-5">
        <div
          className={cn(
            'flex items-center pt-1',
            collapsed ? 'justify-center' : 'justify-between px-2',
          )}
        >
          {collapsed ? (
            <span className="font-display text-xl font-extrabold italic text-[#0066ff] select-none">
              B
            </span>
          ) : (
            <BrindoLogo size="sm" />
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Cerrar menú"
            className="lg:hidden flex h-8 w-8 items-center justify-center rounded-full text-[#4a5d80] hover:bg-[#f4f6fa]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav aria-label="Menú principal" className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = effectiveSection === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectSection(item.id)}
                title={collapsed ? item.label : undefined}
                aria-label={item.label}
                className={cn(
                  'flex w-full items-center rounded-xl py-2.5 text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0066ff]',
                  collapsed ? 'justify-center px-2' : 'gap-3 px-3.5',
                  isActive
                    ? 'bg-[#eef5ff] text-[#0066ff]'
                    : 'text-[#4a5d80] hover:bg-[#f4f6fa] hover:text-[#0a1f4d]',
                )}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon className="h-4 w-4 shrink-0" strokeWidth={1.85} aria-hidden="true" />
                {!collapsed && <span>{item.label}</span>}
              </button>
            )
          })}
        </nav>
      </div>

      {!collapsed ? (
        <div className="rounded-2xl border border-[#e3e8f2] bg-[#f4f6fa] p-3.5 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-bold text-[#0a1f4d]">
            <Store className="h-3.5 w-3.5 shrink-0 text-[#0066ff]" strokeWidth={1.75} />
            <span className="truncate">{business?.nombreNegocio ?? session.nombreNegocio}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-[#4a5d80]">
              {business?.tipoNegocio ?? session.tipoNegocio}
            </span>
            <Badge variant="neutral" className="px-2 py-0.5 text-[10px]">
              USD · Local
            </Badge>
          </div>
        </div>
      ) : (
        <div
          className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl border border-[#e3e8f2] bg-[#f4f6fa] text-[#0066ff]"
          title={business?.nombreNegocio ?? session.nombreNegocio}
        >
          <Store className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        </div>
      )}
    </div>
  )

  return (
    <div className="h-screen overflow-hidden bg-white text-[#0a1f4d] flex">
      {/* Sidebar fijo en escritorio, desplegable/colapsable */}
      <aside
        className={cn(
          'hidden lg:flex lg:shrink-0 lg:flex-col lg:border-r lg:border-[#e3e8f2] lg:bg-white transition-all duration-200',
          sidebarCollapsed ? 'lg:w-[72px]' : 'lg:w-60',
        )}
      >
        {renderNavContent(sidebarCollapsed)}
      </aside>

      {/* Drawer móvil */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#0a1f4d]/30"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 bg-white border-r border-[#e3e8f2] h-full">
            {renderNavContent(false)}
          </aside>
        </div>
      )}

      <div className="flex flex-1 flex-col min-w-0 h-full overflow-hidden">
        {/* Topbar estático */}
        <header className="shrink-0 w-full border-b border-[#e3e8f2] bg-white">
          <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Abrir menú de navegación"
                className="lg:hidden flex h-9 w-9 items-center justify-center rounded-xl border border-[#e3e8f2] text-[#0a1f4d] hover:bg-[#f4f6fa] cursor-pointer"
              >
                <Menu className="h-4 w-4" strokeWidth={1.9} />
              </button>

              <button
                type="button"
                onClick={() => setSidebarCollapsed((prev) => !prev)}
                aria-label={sidebarCollapsed ? 'Desplegar barra lateral' : 'Contraer barra lateral'}
                title={sidebarCollapsed ? 'Desplegar barra lateral' : 'Contraer barra lateral'}
                className="hidden lg:flex h-9 w-9 items-center justify-center rounded-xl border border-[#e3e8f2] text-[#4a5d80] hover:bg-[#f4f6fa] hover:text-[#0a1f4d] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0066ff]"
              >
                {sidebarCollapsed ? (
                  <PanelLeftOpen className="h-4 w-4" strokeWidth={1.85} />
                ) : (
                  <PanelLeftClose className="h-4 w-4" strokeWidth={1.85} />
                )}
              </button>

              <span className="font-display text-base font-bold text-[#0a1f4d]">
                {SECTION_TITLES[effectiveSection]}
              </span>
            </div>

            <UserAccountDropdown
              session={session}
              onOpenUserProfile={() => setActiveModal('user')}
              onOpenBusinessProfile={() => setActiveModal('business')}
              onLogout={() => void logout()}
            />
          </div>
        </header>

        {/* Área de contenido con scroll independiente */}
        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
            {effectiveSection === 'pos' && <PosSection />}
            {effectiveSection === 'dispatches' && <DispatchesSection />}
            {effectiveSection === 'inventory' && <InventorySection />}
            {effectiveSection === 'contacts' && <ContactsSection />}
            {effectiveSection === 'users' && <UsersSection />}
            {effectiveSection === 'overview' && (
              <div className="space-y-6">
                <div className="space-y-1.5">
                  <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#0a1f4d]">
                    Hola, {session.nombreUsuario}
                  </h1>
                  <p className="text-base text-[#4a5d80]">
                    Sesión local activa en{' '}
                    <strong className="text-[#0a1f4d]">
                      {business?.nombreNegocio ?? session.nombreNegocio}
                    </strong>{' '}
                    ({business?.tipoNegocio ?? session.tipoNegocio}).
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <Card className="p-6 space-y-3">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eef5ff] text-[#0066ff]">
                        <ShieldCheck className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                      </span>
                      <h2 className="font-display text-lg font-bold text-[#0a1f4d]">
                        Sesión protegida
                      </h2>
                    </div>
                    <p className="text-sm leading-relaxed text-[#4a5d80]">
                      Tu cuenta (
                      <span className="font-semibold text-[#0a1f4d]">{session.correo}</span>) está
                      autenticada localmente con PBKDF2 y persistida en IndexedDB.
                    </p>
                    {business?.rif && (
                      <p className="text-xs font-medium text-[#4a5d80]">
                        RIF del comercio: <span className="text-[#0a1f4d]">{business.rif}</span>
                      </p>
                    )}
                  </Card>

                  <Card className="p-6 space-y-4">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eef5ff] text-[#0066ff]">
                        <HardDrive className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                      </span>
                      <h2 className="font-display text-lg font-bold text-[#0a1f4d]">
                        Respaldo local (JSON)
                      </h2>
                    </div>
                    <p className="text-sm leading-relaxed text-[#4a5d80]">
                      Descarga respaldos periódicos para proteger tu información local.
                    </p>
                    <BackupControls />
                  </Card>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      <UserProfileModal open={activeModal === 'user'} onClose={() => setActiveModal(null)} />
      <BusinessProfileModal
        open={activeModal === 'business'}
        onClose={() => setActiveModal(null)}
      />
    </div>
  )
}
