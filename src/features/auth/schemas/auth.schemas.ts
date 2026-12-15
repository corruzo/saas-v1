import { z } from 'zod'

const RIF_REGEX = /^[JGVEP]-\d{8}-\d$/i

export const loginSchema = z.object({
  correo: z
    .string()
    .trim()
    .min(1, 'Ingresa tu correo electrónico.')
    .email('Ingresa un correo electrónico válido.'),
  contrasena: z.string().min(1, 'Ingresa tu contraseña.'),
})

export const registerBusinessSchema = z.object({
  nombreNegocio: z
    .string()
    .trim()
    .min(2, 'El nombre del negocio debe tener al menos 2 caracteres.')
    .max(80, 'El nombre del negocio no puede superar los 80 caracteres.'),
  rif: z
    .string()
    .trim()
    .optional()
    .refine((value) => !value || RIF_REGEX.test(value), {
      message: 'Usa el formato J-12345678-9 (opcional).',
    }),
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

export const recoverPasswordSchema = z.object({
  correo: z
    .string()
    .trim()
    .min(1, 'Ingresa tu correo electrónico.')
    .email('Ingresa un correo electrónico válido.'),
})

export type LoginFormValues = z.infer<typeof loginSchema>
export type RegisterBusinessFormValues = z.infer<typeof registerBusinessSchema>
export type RecoverPasswordFormValues = z.infer<typeof recoverPasswordSchema>
