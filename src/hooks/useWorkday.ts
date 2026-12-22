import { useEffect, useMemo, useState } from 'react'
import { useBusiness } from '@/hooks/useBusiness'
import { workday } from '@/lib/workday'

/** The dial’s working day, kept current while the page stays open. */
export function useWorkday() {
  const { hours, blocked, timeZone } = useBusiness()
  const [at, setAt] = useState(() => new Date())
  useEffect(() => {
    const id = window.setInterval(() => setAt(new Date()), 30_000)
    return () => window.clearInterval(id)
  }, [])
  return useMemo(() => workday(hours, blocked, timeZone, at), [hours, blocked, timeZone, at])
}
