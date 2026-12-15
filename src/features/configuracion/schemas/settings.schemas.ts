import { z } from 'zod'
import { BUSINESS_TYPES } from '@/features/auth/schemas/auth.schemas'

const RIF_REGEX = /^[JGVEP]-\d{8}-\d$/i

export const updateProfileSchema = z.object({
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
})

export const verifyPasswordStepSchema = z.object({
  contrasenaActual: z.string().min(1, 'Ingresa tu contraseña actual.'),
})

export const newPasswordStepSchema = z
  .object({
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

export const changePasswordSchema = verifyPasswordStepSchema.and(newPasswordStepSchema)

export const updateBusinessSchema = z.object({
  nombreNegocio: z
    .string()
    .trim()
    .min(2, 'El nombre del comercio debe tener al menos 2 caracteres.')
    .max(80, 'El nombre del comercio no puede superar los 80 caracteres.'),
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
  telefono: z.string().trim().max(25, 'El teléfono es demasiado largo.').optional(),
  direccion: z.string().trim().max(160, 'La dirección es demasiado larga.').optional(),
})

export type UpdateProfileFormValues = z.infer<typeof updateProfileSchema>
export type VerifyPasswordStepValues = z.infer<typeof verifyPasswordStepSchema>
export type NewPasswordStepValues = z.infer<typeof newPasswordStepSchema>
export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>
export type UpdateBusinessFormValues = z.infer<typeof updateBusinessSchema>
