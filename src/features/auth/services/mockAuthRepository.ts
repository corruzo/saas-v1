import type {
  AuthRepository,
  AuthResult,
  AuthSession,
  LoginInput,
  RecoverPasswordInput,
  RegisterBusinessInput,
} from '@/features/auth/types/auth.types'

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

/**
 * Repositorio simulado para la Fase 1 (sin persistencia ni Dexie todavía).
 * Si la contraseña es "error", simula un fallo de autenticación.
 */
export class MockAuthRepository implements AuthRepository {
  private readonly simulatedDelayMs: number

  constructor(simulatedDelayMs = 550) {
    this.simulatedDelayMs = simulatedDelayMs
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
        nombreNegocio: 'Bodegón & Barra El Ávila',
        correo: input.correo,
      },
    }
  }

  async registerBusiness(input: RegisterBusinessInput): Promise<AuthResult<AuthSession>> {
    await delay(this.simulatedDelayMs)

    return {
      ok: true,
      message: `Negocio "${input.nombreNegocio}" creado correctamente. (Vista previa de Fase 1)`,
      data: {
        id: 'sim-session-2',
        empresaId: 'sim-empresa-2',
        usuarioId: 'sim-user-2',
        nombreUsuario: input.nombre,
        nombreNegocio: input.nombreNegocio,
        correo: input.correo,
      },
    }
  }

  async requestPasswordRecovery(input: RecoverPasswordInput): Promise<AuthResult> {
    await delay(this.simulatedDelayMs)

    return {
      ok: true,
      message: `Si ${input.correo} está registrado, podrás restablecer el acceso con tu código de recuperación en la Fase 2.`,
    }
  }
}

export const mockAuthRepository = new MockAuthRepository()
