/** The mark: a ring with one short tick, the dial in miniature. Decorative: the business name beside it is the real label. */
export function BrandMark({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" focusable="false" fill="none" strokeLinecap="round">
      <circle cx="20" cy="20" r="16.5" className="stroke-ink" strokeWidth="3" />
      <path d="M9.4 14.6 16 17.9" className="stroke-primary" strokeWidth="4.5" />
    </svg>
  )
}
