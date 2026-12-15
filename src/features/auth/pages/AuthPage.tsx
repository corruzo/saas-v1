import { AuthHeader } from '@/features/auth/components/AuthHeader'
import { AuthHero } from '@/features/auth/components/AuthHero'
import { LoginFormCard } from '@/features/auth/components/LoginFormCard'
import { OnboardingWizard } from '@/features/auth/components/OnboardingWizard'
import { RecoverPasswordCard } from '@/features/auth/components/RecoverPasswordCard'
import { useAuthForms } from '@/features/auth/hooks/useAuthForms'

export function AuthPage() {
  const {
    view,
    business,
    onboardingRecoveryCode,
    ownerEmailHint,
    isSubmitting,
    feedback,
    switchView,
    submitOnboarding,
    proceedToLoginAfterOnboarding,
    submitLogin,
    submitRecover,
    importBackupFromFile,
  } = useAuthForms()

  return (
    <div className="min-h-screen bg-white text-[#0a1f4d] flex flex-col">
      <AuthHeader />

      <main className="flex-1 flex items-center">
        <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
          {view === 'onboarding' || !business ? (
            <div className="mx-auto max-w-2xl space-y-6">
              <div className="text-center space-y-2">
                <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#0a1f4d] sm:text-4xl">
                  Bienvenido a <span className="text-[#0066ff]">Brindo</span>
                </h1>
                <p className="text-base text-[#4a5d80] sm:text-lg">
                  Prepara tu punto de venta local en este equipo.
                </p>
              </div>

              <OnboardingWizard
                isSubmitting={isSubmitting}
                feedback={feedback}
                recoveryCode={onboardingRecoveryCode}
                onCompleteOnboarding={submitOnboarding}
                onFinishToLogin={proceedToLoginAfterOnboarding}
                onImportBackup={importBackupFromFile}
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-7">
                <AuthHero />
              </div>

              <div className="lg:col-span-5 w-full max-w-md mx-auto lg:max-w-none">
                {view === 'login' && (
                  <LoginFormCard
                    business={business}
                    defaultEmail={ownerEmailHint}
                    isSubmitting={isSubmitting}
                    feedback={feedback}
                    onSubmit={submitLogin}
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
          )}
        </div>
      </main>
    </div>
  )
}
