import { Phone } from 'lucide-react'
import { useBusiness, useBusinessIdentity } from '@/hooks/useBusiness'
import { useBookingIntent } from '@/hooks/useBookingIntent'
import { formatFee } from '@/lib/serviceFacts'
import { telHref } from '@/lib/links'
import { systemSide } from '@/lib/system'
import { ServiceName } from '@/components/ServiceName'
import type { Service } from '@/types/database'

/**
 * Where to start, then heating on the warm half, cooling on the cool half, and everything else under both.
 * The side is read from each visit’s name (src/lib/system.ts). When one side has no visits there is no split:
 * they all go in the plain list.
 */
export function Services() {
  const { setup, services } = useBusiness()
  const { phone } = useBusinessIdentity()

  const heating = services.filter((s) => systemSide(s) === 'heating')
  const cooling = services.filter((s) => systemSide(s) === 'cooling')
  const split = heating.length > 0 && cooling.length > 0
  const lead = services.length === 1 || (services[0] && systemSide(services[0]) === 'either') ? services[0] : null
  const rest = services.filter((s) => s !== lead && !(split && systemSide(s) !== 'either'))

  return (
    <section id="services" aria-labelledby="services-title" className="scroll-mt-20 bg-paper">
      <div className="wrap grid grid-cols-1 gap-x-16 gap-y-10 py-16 sm:py-20 lg:grid-cols-12 lg:py-28">
        <div className="lg:col-span-5">
          <h2 id="services-title" className="h-section">
            Visits and prices
          </h2>
          <p className="mt-5 max-w-md text-[18px] text-ink-muted">
            The price covers the visit. A repair is quoted while the technician is there, before any work starts.
          </p>
        </div>

        {setup === 'loading' ? (
          <div className="space-y-4 lg:col-span-7" aria-busy="true">
            <span className="sr-only" role="status">
              Loading the visits…
            </span>
            <div className="skeleton h-10 w-2/3 rounded-full" />
            <div className="skeleton h-5 w-full rounded-full" />
            <div className="skeleton h-14 w-1/2 rounded-full" />
          </div>
        ) : services.length === 0 ? (
          <div className="lg:col-span-7">
            <p className="text-[20px]">{setup !== 'ready' ? 'The list of visits will appear here soon.' : 'No visits are open for online booking right now.'}</p>
            {phone && (
              <a href={telHref(phone)} className="btn-secondary mt-5">
                <Phone size={16} aria-hidden="true" /> Call {phone} to book
              </a>
            )}
          </div>
        ) : (
          lead && (
            <div className="lg:col-span-7">
              {services.length > 1 && /diagnos|troubleshoot/i.test(lead.name) && (
                <p className="mb-2 text-[18px] text-ink-muted">Not sure what is wrong? Start here.</p>
              )}
              <h3 className="break-words text-[34px] sm:text-[44px]">
                <ServiceName name={lead.name} />
              </h3>
              {lead.description && <p className="mt-3 max-w-xl text-[18px] text-ink-muted">{lead.description}</p>}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-5 sm:mt-8">
                <Facts service={lead} large />
                <BookButton service={lead} className="btn-primary ml-auto h-[56px] px-10 text-[17px]" />
              </div>
            </div>
          )
        )}
      </div>

      {split && (
        <div className="grid grid-cols-1 md:grid-cols-2">
          <Half title="Heating" services={heating} className="bg-primary-tint lg:pl-[max(3rem,calc((100vw-84rem)/2+3rem))] lg:pr-16" />
          <Half title="Cooling" services={cooling} className="bg-band lg:pl-16 lg:pr-[max(3rem,calc((100vw-84rem)/2+3rem))]" />
        </div>
      )}

      {rest.length > 0 && (
        <div className={`wrap pb-16 sm:pb-20 lg:pb-28 ${split ? 'pt-14 lg:pt-20' : ''}`}>
          {split && <h3 className="text-[30px] sm:text-[36px]">Heating and cooling</h3>}
          <ul className={split ? 'mt-6 lg:mt-8' : ''}>
            {rest.map((s) => (
              <li
                key={s.id}
                className="grid grid-cols-1 gap-x-10 gap-y-5 border-t border-line py-7 md:grid-cols-[minmax(0,1fr)_auto_auto] md:items-center"
              >
                <div className="min-w-0">
                  <h4 className="break-words text-[24px] sm:text-[26px]">
                    <ServiceName name={s.name} />
                  </h4>
                  {s.description && <p className="mt-1.5 max-w-xl text-ink-muted">{s.description}</p>}
                </div>
                <div className="contents max-md:flex max-md:items-center max-md:justify-between max-md:gap-4">
                  <Facts service={s} column />
                  <BookButton service={s} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}

function Half({ title, services, className }: { title: string; services: Service[]; className: string }) {
  return (
    <div className={`flex flex-col px-5 py-12 sm:px-8 sm:py-14 lg:py-20 ${className}`}>
      <h3 className="text-[40px] sm:text-[56px] lg:text-[72px]">{title}</h3>
      <ul className="pt-8 lg:pt-14">
        {services.map((s) => (
          <li key={s.id} className="border-t border-ink/20 py-6 first:border-0 first:pt-0 last:pb-0">
            <h4 className="break-words text-[24px] sm:text-[28px]">
              <ServiceName name={s.name} />
            </h4>
            {s.description && <p className="mt-1.5 max-w-md text-ink-muted">{s.description}</p>}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
              <Facts service={s} />
              <BookButton service={s} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Minutes and price, big and light like the figures on the dial. */
function Facts({ service, large = false, column = false }: { service: Service; large?: boolean; column?: boolean }) {
  const fee = formatFee(service.price) ?? 'Price on request'
  const amount = fee.startsWith('No') || fee.startsWith('Price') ? false : true
  const size = large ? 'text-[44px] sm:text-[56px]' : 'text-[30px] sm:text-[34px]'
  return (
    <p className={`tnum flex items-baseline ${large ? 'gap-x-8 sm:gap-x-12' : 'gap-x-6'} ${column ? 'md:grid md:grid-cols-[7rem_8.5rem] md:gap-x-6' : ''}`}>
      <span className="whitespace-nowrap">
        <span className={`fig ${size}`}>{service.duration_minutes}</span> <span className="text-[16px] text-ink-muted">min</span>
      </span>
      <span className="sr-only">, </span>
      <span className={`whitespace-nowrap ${amount ? `fig ${size}` : 'fig text-[22px] sm:text-[24px]'}`}>{fee}</span>
    </p>
  )
}

function BookButton({ service, className = 'btn-outline ml-auto' }: { service: Service; className?: string }) {
  const { requestBooking } = useBookingIntent()
  return (
    <button type="button" onClick={() => requestBooking({ serviceId: service.id })} className={className} aria-label={`Book ${service.name}`}>
      Book
    </button>
  )
}
