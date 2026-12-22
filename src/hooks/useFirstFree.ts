import { useMemo } from 'react'
import { useBusiness } from '@/hooks/useBusiness'
import { SITE } from '@/config'
import { openDays, slotsForDay } from '@/lib/availability'
import { businessNow, businessToday, dateKey } from '@/lib/businessTime'
import { minutesOf } from '@/lib/time'
import type { Service } from '@/types/database'

export interface FirstFree {
  service: Service
  /** YYYY-MM-DD */
  date: string
  startMinutes: number
  label: string
}

/** The first free time for the first visit in the list, from the same rules as the booking calendar. */
export function useFirstFree(): FirstFree | null {
  const { setup, services, hours, blocked, busy, settings, timeZone } = useBusiness()
  return useMemo(() => {
    const service = services[0]
    if (setup !== 'ready' || !timeZone || !service || busy.status !== 'ready') return null
    const now = businessNow(timeZone)
    for (const day of openDays(hours, blocked, businessToday(timeZone), SITE.bookableDays)) {
      const date = dateKey(day)
      if (date > busy.to) break
      const slot = slotsForDay({ day, service, hours, blocked, busy: busy.slots, settings, now })[0]
      if (slot) return { service, date, startMinutes: minutesOf(slot.start), label: slot.label }
    }
    return null
  }, [setup, services, hours, blocked, busy, settings, timeZone])
}
