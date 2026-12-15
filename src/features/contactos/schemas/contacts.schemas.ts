import { z } from 'zod'

export const contactSchema = z
  .object({
    nombre: z
      .string()
      .trim()
      .min(2, 'Ingresa el nombre o razón social (mínimo 2 caracteres).')
      .max(100, 'El nombre no puede superar los 100 caracteres.'),
    documento: z
      .string()
      .trim()
      .max(30, 'El RIF o cédula es demasiado largo.')
      .optional(),
    telefono: z
      .string()
      .trim()
      .max(30, 'El teléfono es demasiado largo.')
      .optional(),
    correo: z
      .string()
      .trim()
      .optional()
      .refine((value) => !value || z.string().email().safeParse(value).success, {
        message: 'Ingresa un correo electrónico válido.',
      }),
    direccion: z
      .string()
      .trim()
      .max(180, 'La dirección es demasiado larga.')
      .optional(),
    notas: z
      .string()
      .trim()
      .max(300, 'Las notas no pueden superar los 300 caracteres.')
      .optional(),
    esCliente: z.boolean(),
    esProveedor: z.boolean(),
  })
  .refine((data) => data.esCliente || data.esProveedor, {
    message: 'Selecciona al menos si es Cliente, Proveedor o ambos.',
    path: ['esCliente'],
  })

export type ContactFormValues = z.infer<typeof contactSchema>
