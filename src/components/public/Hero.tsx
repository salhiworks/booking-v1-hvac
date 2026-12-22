import { useBookingIntent } from '@/hooks/useBookingIntent'
import { useFirstFree } from '@/hooks/useFirstFree'
import { scrollThenFocus } from '@/lib/scrollFocus'
import { formatDateKey } from '@/lib/time'
import { Dial } from './Dial'

export function Hero() {
  const { requestBooking } = useBookingIntent()
  const first = useFirstFree()
  return (
    <section id="top" aria-labelledby="hero-title" className="hero scroll-mt-24">
      <div className="wrap hero-in">
        <h1 id="hero-title" className="hero-title">
          <span className="block">Heat or air not working?</span>
          <span className="block">Book a visit.</span>
        </h1>
        <div className="hero-side">
          <p className="hero-lead">
            A technician comes to look, explains what they find and gives you the price before any repair. Tune-ups are booked here too.
          </p>
          <a
            href="#book"
            onClick={(e) => {
              const book = document.getElementById('book')
              if (!book) return
              e.preventDefault()
              scrollThenFocus(book, document.getElementById('book-title'))
            }}
            className="btn-primary mt-7 h-[60px] w-full px-9 text-[18px] min-[480px]:w-auto"
          >
            Book a visit
          </a>
          {/* The space is kept while the calendar loads, so nothing moves. */}
          <div className="mt-3 min-h-[44px]">
            {first && (
              <button
                type="button"
                onClick={() => requestBooking({ serviceId: first.service.id, date: first.date, startMinutes: first.startMinutes })}
                className="group inline-flex min-h-[44px] flex-wrap items-center gap-x-2 text-left text-[16px] text-ink-muted"
              >
                <span>First free time:</span>
                <span className="link tnum whitespace-nowrap group-hover:text-primary">
                  {formatDateKey(first.date, 'short')} at {first.label}
                </span>
                <span className="sr-only"> for {first.service.name}. Request this time</span>
              </button>
            )}
          </div>
        </div>
        <Dial className="hero-dial" />
      </div>
    </section>
  )
}
