import { Link } from 'react-router-dom'
import { useBusinessIdentity } from '@/hooks/useBusiness'
import { useWeek } from '@/hooks/useWeek'
import { mapsHref, telHref } from '@/lib/links'
import { SITE } from '@/config'
import { BrandMark } from './BrandMark'

export function Footer() {
  const { groups } = useWeek()
  const { name, phone, email, address } = useBusinessIdentity()
  const link = 'inline-flex min-h-[44px] items-center underline-offset-4 hover:underline'
  return (
    <footer>
      <div className="wrap pb-6 pt-16 lg:pt-24">
        <div className="flex items-center gap-4 sm:gap-6">
          <BrandMark className="h-12 w-12 shrink-0 sm:h-16 sm:w-16 lg:h-20 lg:w-20" />
          <p className="min-w-0 text-balance break-words font-display text-[30px] leading-[1.05] tracking-[-0.02em] sm:text-[48px] lg:text-[64px]">{name || SITE.fallbackName}</p>
        </div>
        <div className="mt-10 grid grid-cols-1 gap-x-16 gap-y-4 border-t border-line pt-8 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-5">
            {address && (
              <a href={mapsHref(address)} target="_blank" rel="noreferrer" className={`${link} max-w-xs text-balance break-words`}>
                {address}
                <span className="sr-only"> (opens Google Maps in a new tab)</span>
              </a>
            )}
          </div>
          <div className="flex flex-col items-start lg:col-span-3">
            {phone && (
              <a href={telHref(phone)} className={`${link} tnum`}>
                {phone}
              </a>
            )}
            {email && (
              <a href={`mailto:${email}`} className={`${link} break-all`}>
                {email}
              </a>
            )}
          </div>
          <ul className="lg:col-span-4">
            {groups.map((g) => (
              <li key={g.label} className="flex flex-wrap justify-between gap-x-6 py-2">
                <span>{g.label}</span> <span className="tnum">{g.hours}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-x-6 text-[15px] text-ink-muted">
          <p>
            © {new Date().getFullYear()} {name || SITE.fallbackName}
          </p>
          <Link to="/admin" className={link}>
            Owner sign-in
          </Link>
        </div>
      </div>
    </footer>
  )
}
