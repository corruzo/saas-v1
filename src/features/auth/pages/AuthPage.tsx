import { AuthHeader } from '@/features/auth/components/AuthHeader'
import { AuthHero } from '@/features/auth/components/AuthHero'
import { LoginFormCard } from '@/features/auth/components/LoginFormCard'
import { RecoverPasswordCard } from '@/features/auth/components/RecoverPasswordCard'
import { RegisterBusinessCard } from '@/features/auth/components/RegisterBusinessCard'
import { useAuthForms } from '@/features/auth/hooks/useAuthForms'

export function AuthPage() {
  const {
    view,
    isSubmitting,
    feedback,
    switchView,
    submitLogin,
    submitRegister,
    submitRecover,
  } = useAuthForms()

  return (
    <div className="min-h-screen bg-white text-[#0a1f4d] flex flex-col">
      <AuthHeader activeView={view} onSwitchView={switchView} />

      <main className="flex-1 flex items-center">
        <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <AuthHero />
            </div>

            <div className="lg:col-span-5 w-full max-w-md mx-auto lg:max-w-none">
              {view === 'login' && (
                <LoginFormCard
                  isSubmitting={isSubmitting}
                  feedback={feedback}
                  onSubmit={submitLogin}
                  onSwitchView={switchView}
                />
              )}

              {view === 'register' && (
                <RegisterBusinessCard
                  isSubmitting={isSubmitting}
                  feedback={feedback}
                  onSubmit={submitRegister}
                  onSwitchView={switchView}
                />
              )}

              {view === 'recover' && (
                <RecoverPasswordCard
                  isSubmitting={isSubmitting}
                  feedback={feedback}
                  onSubmit={submitRecover}
                  onSwitchView={switchView}
                />
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
