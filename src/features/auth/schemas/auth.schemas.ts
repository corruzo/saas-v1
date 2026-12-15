import { z } from 'zod'

const RIF_REGEX = /^[JGVEP]-\d{8}-\d$/i

export const BUSINESS_TYPES = ['Bar', 'Bodegón', 'Licorería', 'Bar y Bodegón'] as const

export const onboardingBusinessSchema = z.object({
  nombreNegocio: z
    .string()
    .trim()
    .min(2, 'El nombre del local debe tener al menos 2 caracteres.')
    .max(80, 'El nombre del local no puede superar los 80 caracteres.'),
  tipoNegocio: z.enum(BUSINESS_TYPES, {
    error: 'Selecciona el tipo de negocio.',
  }),
  rif: z
    .string()
    .trim()
    .optional()
    .refine((value) => !value || RIF_REGEX.test(value), {
      message: 'Usa el formato J-12345678-9 (opcional).',
    }),
  telefono: z
    .string()
    .trim()
    .max(25, 'El teléfono es demasiado largo.')
    .optional(),
})

export const onboardingOwnerSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(2, 'Ingresa tu nombre completo.')
    .max(80, 'El nombre no puede superar los 80 caracteres.'),
  correo: z
    .string()
    .trim()
    .min(1, 'Ingresa tu correo electrónico.')
    .email('Ingresa un correo electrónico válido.'),
  contrasena: z
    .string()
    .min(8, 'La contraseña debe tener al menos 8 caracteres.')
    .max(128, 'La contraseña es demasiado larga.'),
})

export const loginSchema = z.object({
  correo: z
    .string()
    .trim()
    .min(1, 'Ingresa tu correo electrónico.')
    .email('Ingresa un correo electrónico válido.'),
  contrasena: z.string().min(1, 'Ingresa tu contraseña.'),
})

export const recoverPasswordSchema = z
  .object({
    correo: z
      .string()
      .trim()
      .min(1, 'Ingresa tu correo electrónico.')
      .email('Ingresa un correo electrónico válido.'),
    recoveryCode: z
      .string()
      .trim()
      .min(1, 'Ingresa el código de recuperación.'),
    nuevaContrasena: z
      .string()
      .min(8, 'La nueva contraseña debe tener al menos 8 caracteres.')
      .max(128, 'La contraseña es demasiado larga.'),
    confirmarContrasena: z.string().min(1, 'Confirma tu nueva contraseña.'),
  })
  .refine((data) => data.nuevaContrasena === data.confirmarContrasena, {
    message: 'Las contraseñas no coinciden.',
    path: ['confirmarContrasena'],
  })

export type OnboardingBusinessValues = z.infer<typeof onboardingBusinessSchema>
export type OnboardingOwnerValues = z.infer<typeof onboardingOwnerSchema>
export type LoginFormValues = z.infer<typeof loginSchema>
export type RecoverPasswordFormValues = z.infer<typeof recoverPasswordSchema>
