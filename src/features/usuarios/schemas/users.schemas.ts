import { z } from 'zod'
import { ALL_USER_ROLES } from '@/features/usuarios/services/permissions'

const userRoleEnum = z.enum(ALL_USER_ROLES as [string, ...string[]])

export const createUserSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(2, 'Ingresa el nombre y apellido.')
    .max(80, 'El nombre no puede superar los 80 caracteres.'),
  correo: z
    .string()
    .trim()
    .min(1, 'Ingresa el correo electrónico.')
    .email('Ingresa un correo electrónico válido.'),
  clave: z
    .string()
    .min(8, 'La clave debe tener al menos 8 caracteres.')
    .max(128, 'La clave es demasiado larga.'),
  rol: userRoleEnum,
})

export const updateUserSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(2, 'Ingresa el nombre y apellido.')
    .max(80, 'El nombre no puede superar los 80 caracteres.'),
  correo: z
    .string()
    .trim()
    .min(1, 'Ingresa el correo electrónico.')
    .email('Ingresa un correo electrónico válido.'),
  rol: userRoleEnum,
})

export const resetUserPasswordSchema = z.object({
  nuevaClave: z
    .string()
    .min(8, 'La nueva clave debe tener al menos 8 caracteres.')
    .max(128, 'La clave es demasiado larga.'),
})

export type CreateUserFormValues = z.infer<typeof createUserSchema>
export type UpdateUserFormValues = z.infer<typeof updateUserSchema>
export type ResetUserPasswordFormValues = z.infer<typeof resetUserPasswordSchema>
