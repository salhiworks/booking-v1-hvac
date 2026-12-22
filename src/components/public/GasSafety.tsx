/** Shown above the booking form at every step. Keep it: these situations are never a booking. */
export function GasSafety() {
  return (
    <p role="note" className="mb-4 rounded-[24px] bg-ink px-5 py-4 text-[16px] leading-snug text-paper sm:px-8 sm:text-[17px]">
      <strong className="font-semibold">Gas smell or carbon-monoxide alarm?</strong> Leave the building and call 911 or your gas company.
    </p>
  )
}
