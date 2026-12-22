import type { Service } from '@/types/database'

const HEAT = /\b(furnace|boiler|heater|heating|radiator|radiant|heat(?!\s*pump))/i
const COOL = /\b(air[\s-]?condition|cooling|cooler|chiller|a\/?c\b)/i

export type SystemSide = 'heating' | 'cooling' | 'either'

/** Which half of the page a visit belongs to, read from its name. A heat pump does both, so it counts as either. */
export function systemSide(service: Pick<Service, 'name'>): SystemSide {
  const heat = HEAT.test(service.name)
  const cool = COOL.test(service.name)
  return heat === cool ? 'either' : heat ? 'heating' : 'cooling'
}
