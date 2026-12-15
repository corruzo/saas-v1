import type {
  AuthRepository,
  AuthResult,
  AuthSession,
  LocalBusinessProfile,
  LoginInput,
  OnboardingInput,
  RecoverPasswordInput,
} from '@/features/auth/types/auth.types'

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

export const DEMO_CONFIGURED_BUSINESS: LocalBusinessProfile = {
  nombreNegocio: 'Bodegón & Barra El Ávila',
  tipoNegocio: 'Bar y Bodegón',
  rif: 'J-40123456-7',
}

/**
 * Repositorio simulado para la Fase 1 (sin persistencia ni Dexie todavía).
 * Si la contraseña es "error", simula un fallo de autenticación.
 */
export class MockAuthRepository implements AuthRepository {
  private readonly simulatedDelayMs: number

  constructor(simulatedDelayMs = 500) {
    this.simulatedDelayMs = simulatedDelayMs
  }

  async completeOnboarding(input: OnboardingInput): Promise<AuthResult<LocalBusinessProfile>> {
    await delay(this.simulatedDelayMs)

    return {
      ok: true,
      message: `Local "${input.nombreNegocio}" configurado correctamente.`,
      data: {
        nombreNegocio: input.nombreNegocio,
        tipoNegocio: input.tipoNegocio,
        rif: input.rif,
        telefono: input.telefono,
      },
    }
  }

  async login(input: LoginInput): Promise<AuthResult<AuthSession>> {
    await delay(this.simulatedDelayMs)

    if (input.contrasena === 'error') {
      return {
        ok: false,
        message: 'El correo o la contraseña no coinciden',
      }
    }

    return {
      ok: true,
      message: `Sesión iniciada como ${input.correo}. (Vista previa de Fase 1)`,
      data: {
        id: 'sim-session-1',
        empresaId: 'sim-empresa-1',
        usuarioId: 'sim-user-1',
        nombreUsuario: 'Carlos Méndez',
        nombreNegocio: DEMO_CONFIGURED_BUSINESS.nombreNegocio,
        correo: input.correo,
      },
    }
  }

  async requestPasswordRecovery(input: RecoverPasswordInput): Promise<AuthResult> {
    await delay(this.simulatedDelayMs)

    return {
      ok: true,
      message: `En la Fase 2 podrás restablecer la clave de ${input.correo} usando tu código de recuperación local.`,
    }
  }
}

export const mockAuthRepository = new MockAuthRepository()
