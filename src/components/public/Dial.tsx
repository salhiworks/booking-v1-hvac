import { useWorkday } from '@/hooks/useWorkday'
import { useBusiness } from '@/hooks/useBusiness'
import { clockParts, fullClock, shortClock } from '@/lib/workday'

/**
 * The dial: a clock of the working day. The rim is one full day read clockwise, 6 AM at the bottom, noon on the
 * left and 6 PM at the top, so working hours sit on the side that is always on screen. Long ticks are the opening
 * hours; while the office is open, the ticks still to come are ember and the long mark is the time now.
 * Everything comes from the opening hours in the dashboard. The drawing is decorative: the center is real text.
 */
const C = 500
const angle = (minutes: number) => ((minutes / 4) * Math.PI) / 180
const at = (minutes: number, r: number) => [C + r * Math.cos(angle(minutes)), C + r * Math.sin(angle(minutes))] as const
const f = (n: number) => n.toFixed(1)
const line = (minutes: number, from: number, to: number) => {
  const [x1, y1] = at(minutes, from)
  const [x2, y2] = at(minutes, to)
  return `M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}`
}

/** Evening hours can run past the edge of the screen. Their labels are left out there: the center says the same in words. */
const onScreen = (minutes: number) => at(minutes, 356)[0] <= 690

const STEP = 7.5
const TICKS = Array.from({ length: 1440 / STEP }, (_, i) => i * STEP)
const OUT = 470

export function Dial({ className = '' }: { className?: string }) {
  const { setup } = useBusiness()
  const day = useWorkday()
  const inDay = (m: number) => day !== null && m >= day.open && m <= day.close
  const ahead = (m: number) => day !== null && day.now !== null && m > day.now
  const mark = day ? day.now ?? day.open : 900
  const path = (keep: (m: number) => boolean) => TICKS.filter(keep).map((m) => line(m, OUT, inDay(m) ? (m % 60 === 0 ? 408 : 428) : 446)).join('')

  // Hour numbers inside the rim, left out where they would touch the opening, closing or "Now" labels.
  const hours: number[] = []
  if (day) {
    for (let m = Math.ceil(day.open / 60) * 60; m <= day.close; m += 60) {
      if (!onScreen(m) || m - day.open < 60 || day.close - m < 60) continue
      if (day.now !== null && Math.abs(m - day.now) < 45) continue
      hours.push(m)
    }
  }
  const showNow = day !== null && day.now !== null && onScreen(day.now) && day.now - day.open >= 45 && day.close - day.now >= 45
  const place = (m: number, r = 356) => {
    const [x, y] = at(m, r)
    return { left: `${f(x / 10)}%`, top: `${f(y / 10)}%` }
  }
  const big = day ? clockParts(day.figure) : null

  return (
    <div className={`dial ${className}`}>
      <svg viewBox="0 0 1000 1000" className="absolute inset-0 h-full w-full" aria-hidden="true" focusable="false">
        <circle cx={C} cy={C} r="497" className="fill-paper stroke-control" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        <path d={path((m) => !inDay(m))} className="stroke-line" strokeWidth="3" strokeLinecap="round" />
        <path d={path((m) => inDay(m) && !ahead(m))} className="stroke-ink" strokeWidth="3.5" strokeLinecap="round" />
        <path d={path((m) => inDay(m) && ahead(m))} className="stroke-primary" strokeWidth="3.5" strokeLinecap="round" />
        <path d={line(mark, 497, 402)} className="stroke-primary" strokeWidth="13" strokeLinecap="round" />
      </svg>

      {day && (
        <div aria-hidden="true">
          {hours.map((m) => (
            <span key={m} className="dial-hour" style={place(m)}>
              {clockParts(m).figure}
            </span>
          ))}
          {[day.open, day.close].filter(onScreen).map((m) => (
            <span key={m} className="dial-hour is-end" style={place(m)}>
              {shortClock(m)}
            </span>
          ))}
          {showNow && (
            <span className="dial-hour is-now" style={place(day.now as number, 338)}>
              Now
            </span>
          )}
        </div>
      )}

      <div className="dial-center">
        {day && big ? (
          <>
            <p>
              <span className="dial-lead">{day.lead} </span>
              <span className="dial-figure tnum" data-length={big.figure.length}>
                {big.figure}
                {big.period && <span className="dial-period"> {big.period}</span>}
              </span>
            </p>
            <p className="dial-foot tnum">
              {day.today ? 'Today' : 'Open'} <span className="whitespace-nowrap">{fullClock(day.open)} – {fullClock(day.close)}</span>
            </p>
          </>
        ) : setup === 'loading' ? null : (
          <p className="dial-foot">Opening hours will be published soon.</p>
        )}
      </div>
    </div>
  )
}
