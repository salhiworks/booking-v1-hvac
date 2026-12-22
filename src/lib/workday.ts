import type { BlockedDate, BusinessHours } from '@/types/database'
import { SITE } from '@/config'
import { businessNow, businessToday } from './businessTime'
import { hoursFor, isBlocked } from './availability'
import { atMinutes, formatClock, minutesOf, toMinutes, WEEKDAYS } from './time'

/** The working day the dial draws: today while the office is open or still to open, otherwise the next open day. */
export interface Workday {
  /** "Open until", "Opens today at", "Opens tomorrow at", "Opens Monday at". */
  lead: string
  /** The big figure in the center, in minutes past midnight: closing time while open, opening time otherwise. */
  figure: number
  open: number
  close: number
  /** Minutes past midnight on the business’s clock, only while the office is open. */
  now: number | null
  /** The day the hours belong to: "Today", "Tomorrow" or the weekday. */
  day: string
}

/** Read from the weekly hours and the blocked dates, on the business’s clock. Null when no open day is found. */
export function workday(hours: BusinessHours[], blocked: BlockedDate[], timeZone: string | null, at?: Date): Workday | null {
  if (!timeZone || !hours.length) return null
  const today = businessToday(timeZone)
  const now = minutesOf(businessNow(timeZone, at))
  for (let i = 0; i <= 28; i++) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i)
    const h = isBlocked(d, blocked) ? null : hoursFor(d, hours)
    if (!h) continue
    const open = toMinutes(h.start_time)
    const close = toMinutes(h.end_time)
    if (i === 0) {
      if (now >= close) continue
      if (now >= open) return { lead: 'Open until', figure: close, open, close, now, day: 'Today' }
      return { lead: 'Opens today at', figure: open, open, close, now: null, day: 'Today' }
    }
    const name = i < 7 ? WEEKDAYS[d.getDay()] : new Intl.DateTimeFormat(SITE.locale, { weekday: 'short', month: 'short', day: 'numeric' }).format(d)
    return { lead: `Opens ${i === 1 ? 'tomorrow' : name} at`, figure: open, open, close, now: null, day: i === 1 ? 'Tomorrow' : name }
  }
  return null
}

const clock = new Intl.DateTimeFormat(SITE.locale, { hour: 'numeric', minute: '2-digit' })

/** 1020 → { figure: "5", period: "PM" }; 510 → { figure: "8:30", period: "AM" }; "17:00" where the locale has no AM/PM. */
export function clockParts(minutes: number): { figure: string; period: string } {
  const parts = clock.formatToParts(atMinutes(new Date(2000, 0, 1), minutes))
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  const period = get('dayPeriod')
  if (!period) return { figure: clock.format(atMinutes(new Date(2000, 0, 1), minutes)), period: '' }
  return { figure: get('minute') === '00' ? get('hour') : `${get('hour')}:${get('minute')}`, period }
}

/** 1020 → "5 PM"; 510 → "8:30 AM". */
export function shortClock(minutes: number): string {
  const { figure, period } = clockParts(minutes)
  return period ? `${figure} ${period}` : figure
}

/** 1020 → "5:00 PM", as the hours table shows it. */
export function fullClock(minutes: number): string {
  return formatClock(atMinutes(new Date(2000, 0, 1), minutes))
}
