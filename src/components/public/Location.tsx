import { useBusinessIdentity } from '@/hooks/useBusiness'
import { useWeek } from '@/hooks/useWeek'
import { mapsHref, telHref } from '@/lib/links'
import { formatDateKey, toMinutes } from '@/lib/time'
import { shortClock } from '@/lib/workday'
import { images } from '@/data/images'

/** Hours, closures, address, phone and email, all from the dashboard. Each day is the dial’s rim laid flat. */
export function Location() {
  const { loading, known, days, closures } = useWeek()
  const { address, phone, email } = useBusinessIdentity()

  const open = days.filter((d) => d.from && d.to)
  const lo = open.length ? Math.floor(Math.min(...open.map((d) => toMinutes(d.from))) / 60) * 60 : 0
  const hi = open.length ? Math.ceil(Math.max(...open.map((d) => toMinutes(d.to))) / 60) * 60 : 0

  return (
    <section id="location" aria-labelledby="location-title" className="scroll-mt-20 bg-paper">
      <div className="wrap grid grid-cols-1 gap-x-16 gap-y-12 py-16 sm:py-20 lg:grid-cols-12 lg:py-28">
        <div className="lg:col-span-5">
          <h2 id="location-title" className="h-section">
            Hours and location
          </h2>
          {!loading && (
            <div className="mt-8 grid grid-cols-1 gap-x-10 gap-y-4 text-[18px] md:grid-cols-2 lg:grid-cols-1">
              {address && (
                <div>
                  <p className="max-w-xs text-balance break-words">{address}</p>
                  <a href={mapsHref(address)} target="_blank" rel="noreferrer" className="link inline-flex min-h-[44px] items-center">
                    Get directions<span className="sr-only"> (opens Google Maps in a new tab)</span>
                  </a>
                </div>
              )}
              <div>
                {phone && (
                  <p>
                    <a href={telHref(phone)} className="fig tnum inline-flex min-h-[44px] items-center text-[30px] hover:text-link" aria-label={`Call ${phone}`}>
                      {phone}
                    </a>
                  </p>
                )}
                {email && (
                  <p>
                    <a href={`mailto:${email}`} className="inline-flex min-h-[44px] items-center break-all underline decoration-line decoration-2 underline-offset-4 hover:decoration-primary">
                      {email}
                    </a>
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-7">
          {loading ? (
            <div className="space-y-3" aria-hidden="true">
              {Array.from({ length: 7 }, (_, i) => (
                <div key={i} className="skeleton h-12 rounded-full" />
              ))}
            </div>
          ) : !known ? (
            <p className="text-[18px] text-ink-muted">Opening hours will be published soon.</p>
          ) : (
            <ul aria-label="Opening hours, Monday to Sunday, in the business’s local time">
              {days.map((d) => (
                <li
                  key={d.dow}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-2.5 border-t border-line py-4 sm:grid-cols-[9.5rem_minmax(0,1fr)_11.5rem]"
                >
                  <p className={`text-[19px] ${d.isToday ? 'font-semibold' : ''}`}>
                    {d.name}
                    {d.isToday && <span className="ml-2 text-[15px] font-semibold text-link">Today</span>}
                  </p>
                  {hi > lo && (
                    <DayScale lo={lo} hi={hi} from={toMinutes(d.from)} to={toMinutes(d.to)} today={d.isToday} />
                  )}
                  <p className={`tnum text-right text-[18px] ${d.isToday ? 'font-semibold' : ''} ${d.open ? '' : 'text-ink-muted'}`}>
                    {d.open ? `${d.opens} – ${d.closes}` : 'Closed'}
                  </p>
                </li>
              ))}
            </ul>
          )}
          {known && hi > lo && (
            <div className="hidden border-t border-line pt-3 text-[14px] text-ink-muted sm:grid sm:grid-cols-[9.5rem_minmax(0,1fr)_11.5rem] sm:gap-x-6" aria-hidden="true">
              <span />
              <span className="tnum relative h-5">
                <span className="absolute left-0">{shortClock(lo)}</span>
                {lo < 660 && hi > 780 && (
                  <span className="absolute -translate-x-1/2" style={{ left: `${((720 - lo) / (hi - lo)) * 100}%` }}>
                    Noon
                  </span>
                )}
                <span className="absolute right-0">{shortClock(hi)}</span>
              </span>
              <span />
            </div>
          )}
          {!loading && closures.length > 0 && (
            <div className="mt-8">
              <h3 className="text-[20px]">Closed on</h3>
              <ul className="mt-2">
                {closures.map((b) => (
                  <li key={b.id} className="flex flex-wrap gap-x-4 py-1.5">
                    <span className="tnum">{formatDateKey(b.blocked_date, 'short')}</span>
                    {b.reason && <span className="text-ink-muted">{b.reason}</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
      <img
        src={images.room.src}
        srcSet={images.room.srcSet}
        sizes="100vw"
        alt={images.room.alt}
        width={1920}
        height={820}
        loading="lazy"
        decoding="async"
        className="h-[280px] w-full object-cover object-[42%_50%] sm:h-[420px] lg:h-[min(40vw,680px)]"
      />
    </section>
  )
}

/** One day as a straight scale: a tick every 15 minutes, taller while the office is open. The hours stand beside it as text. */
function DayScale({ lo, hi, from, to, today }: { lo: number; hi: number; from: number; to: number; today: boolean }) {
  const ticks = Array.from({ length: (hi - lo) / 15 + 1 }, (_, i) => lo + i * 15)
  const w = hi - lo
  const inside = (m: number) => m >= from && m <= to
  const d = (keep: (m: number) => boolean) =>
    ticks
      .filter(keep)
      .map((m) => `M${m - lo} ${inside(m) ? (m % 60 === 0 ? 0 : 7) : 14}V20`)
      .join('')
  return (
    <svg
      viewBox={`-2 0 ${w + 4} 20`}
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
      className="order-last col-span-2 h-3.5 w-full sm:h-5 sm:order-none sm:col-span-1"
      fill="none"
    >
      <path d={d((m) => !inside(m))} className="stroke-control/60" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      <path d={d(inside)} className={today ? 'stroke-primary' : 'stroke-ink'} strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}
