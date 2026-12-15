import { Check } from 'lucide-react'
import { BarTabPreviewCard } from '@/features/auth/components/BarTabPreviewCard'

const VALUE_PROPS = [
  'Vende rápido y entrega tu recibo en segundos',
  'Un inventario que cuadra: nada cambia sin un movimiento registrado',
  'Funciona en tu computadora, sin depender de internet',
] as const

export function AuthHero() {
  return (
    <section aria-labelledby="auth-hero-title" className="flex flex-col justify-between gap-8">
      <div className="space-y-6">
        <h1
          id="auth-hero-title"
          className="font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-[#0a1f4d] sm:text-5xl lg:text-[54px]"
        >
          <span className="block">Controla tu barra,</span>
          <span className="block">cada botella</span>
          <span className="block text-[#0066ff]">bien contada.</span>
        </h1>

        <p className="max-w-lg text-lg leading-relaxed text-[#4a5d80] sm:text-[20px]">
          El punto de venta para bares y bodegones: vende, controla tu inventario y sabe en todo
          momento qué pagó cada cliente y qué se le ha servido.
        </p>

        <ul className="space-y-3.5 pt-1">
          {VALUE_PROPS.map((item) => (
            <li key={item} className="flex items-start gap-3">
              <span
                className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#eef5ff] text-[#0066ff]"
                aria-hidden="true"
              >
                <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
              </span>
              <span className="text-[15px] font-medium leading-snug text-[#0a1f4d] sm:text-base">
                {item}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <BarTabPreviewCard />
    </section>
  )
}
