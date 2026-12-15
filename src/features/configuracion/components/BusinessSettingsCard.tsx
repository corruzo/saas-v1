import { zodResolver } from '@hookform/resolvers/zod'
import { ShieldAlert, Store } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AuthFeedbackBanner } from '@/features/auth/components/AuthFeedbackBanner'
import type { AuthFeedback } from '@/features/auth/hooks/useAuthForms'
import { BUSINESS_TYPES } from '@/features/auth/schemas/auth.schemas'
import type { LocalBusinessProfile } from '@/features/auth/types/auth.types'
import {
  type UpdateBusinessFormValues,
  updateBusinessSchema,
} from '@/features/configuracion/schemas/settings.schemas'
import type { UpdateBusinessInput } from '@/features/configuracion/types/settings.types'
import { cn } from '@/lib/utils'

interface BusinessSettingsCardProps {
  business: LocalBusinessProfile
  isOwner: boolean
  isSubmitting: boolean
  feedback: AuthFeedback | null
  onSave: (values: UpdateBusinessInput) => Promise<unknown>
}

export function BusinessSettingsCard({
  business,
  isOwner,
  isSubmitting,
  feedback,
  onSave,
}: BusinessSettingsCardProps) {
  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = useForm<UpdateBusinessFormValues>({
    resolver: zodResolver(updateBusinessSchema),
    values: {
      nombreNegocio: business.nombreNegocio,
      tipoNegocio: business.tipoNegocio,
      rif: business.rif ?? '',
      telefono: business.telefono ?? '',
      direccion: business.direccion ?? '',
    },
  })

  const selectedType = useWatch({ control, name: 'tipoNegocio' })

  return (
    <Card className="p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eef5ff] text-[#0066ff]">
            <Store className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-lg font-bold text-[#0a1f4d]">
              Información del comercio
            </h2>
            <p className="text-sm text-[#4a5d80]">
              Datos fiscales y de contacto que identifican tu local y recibos.
            </p>
          </div>
        </div>
        <Badge variant="neutral">Solo Propietario</Badge>
      </div>

      {!isOwner && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-sm text-amber-800">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" strokeWidth={1.75} />
          <span>Solo el usuario Propietario puede editar los datos del comercio.</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSave)} noValidate className="space-y-4">
        <AuthFeedbackBanner feedback={feedback} />

        <div className="space-y-1.5">
          <Label htmlFor="biz-nombre">Nombre del comercio</Label>
          <Input
            id="biz-nombre"
            disabled={!isOwner}
            hasError={Boolean(errors.nombreNegocio)}
            aria-describedby={errors.nombreNegocio ? 'biz-nombre-error' : undefined}
            {...register('nombreNegocio')}
          />
          {errors.nombreNegocio && (
            <p id="biz-nombre-error" className="text-xs font-medium text-red-600">
              {errors.nombreNegocio.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label>Tipo de negocio</Label>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {BUSINESS_TYPES.map((type) => {
              const isSelected = selectedType === type
              return (
                <button
                  key={type}
                  type="button"
                  disabled={!isOwner}
                  onClick={() => setValue('tipoNegocio', type, { shouldValidate: true })}
                  className={cn(
                    'rounded-full border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-65 focus-visible:outline-2 focus-visible:outline-[#0066ff]',
                    isSelected
                      ? 'border-[#0066ff] bg-[#eef5ff] text-[#0066ff]'
                      : 'border-[#e3e8f2] bg-white text-[#4a5d80] hover:bg-[#f4f6fa] hover:text-[#0a1f4d]',
                  )}
                  aria-pressed={isSelected}
                >
                  {type}
                </button>
              )
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="biz-rif">
              RIF <span className="font-normal text-[#4a5d80]">(opcional)</span>
            </Label>
            <Input
              id="biz-rif"
              disabled={!isOwner}
              placeholder="J-12345678-9"
              hasError={Boolean(errors.rif)}
              aria-describedby={errors.rif ? 'biz-rif-error' : undefined}
              {...register('rif')}
            />
            {errors.rif && (
              <p id="biz-rif-error" className="text-xs font-medium text-red-600">
                {errors.rif.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="biz-telefono">
              Teléfono <span className="font-normal text-[#4a5d80]">(opcional)</span>
            </Label>
            <Input
              id="biz-telefono"
              type="tel"
              disabled={!isOwner}
              placeholder="0414-0000000"
              hasError={Boolean(errors.telefono)}
              {...register('telefono')}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="biz-direccion">
            Dirección <span className="font-normal text-[#4a5d80]">(opcional)</span>
          </Label>
          <Input
            id="biz-direccion"
            disabled={!isOwner}
            placeholder="Av. Principal, Local 4, Caracas"
            hasError={Boolean(errors.direccion)}
            aria-describedby={errors.direccion ? 'biz-direccion-error' : undefined}
            {...register('direccion')}
          />
          {errors.direccion && (
            <p id="biz-direccion-error" className="text-xs font-medium text-red-600">
              {errors.direccion.message}
            </p>
          )}
        </div>

        {isOwner && (
          <Button type="submit" size="sm" isLoading={isSubmitting}>
            {isSubmitting ? 'Guardando...' : 'Guardar comercio'}
          </Button>
        )}
      </form>
    </Card>
  )
}
