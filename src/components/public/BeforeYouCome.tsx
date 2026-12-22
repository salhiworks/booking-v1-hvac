import { images } from '@/data/images'

/** How a visit works, in three steps. Plain, honest, easy for the owner to edit here. */
const STEPS = [
  {
    title: 'Request a time',
    body: 'Choose a visit and a free time. Put the street address for the visit in the message: the form has no separate line for it.',
  },
  {
    title: 'The office confirms',
    body: 'Someone from the office contacts you to confirm the address and the time. Until then your request is pending.',
  },
  {
    title: 'The technician explains',
    body: 'You hear what they find and what it would cost before any repair. You decide what happens next.',
  },
]

export function BeforeYouCome() {
  return (
    <section id="before" aria-labelledby="before-title" className="scroll-mt-20 overflow-hidden">
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="px-5 py-16 sm:px-8 sm:py-20 lg:py-28 lg:pl-[max(3rem,calc((100vw-84rem)/2+3rem))] lg:pr-16">
          <h2 id="before-title" className="h-section">
            How a visit works
          </h2>
          <ol className="scale mt-10 lg:mt-14">
            {STEPS.map((s) => (
              <li key={s.title} className="scale-step">
                <h3 className="text-[25px] sm:text-[30px]">{s.title}</h3>
                <p className="mt-2 max-w-md text-[17px] text-ink-muted">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
        <img
          src={images.outdoorUnit.src}
          srcSet={images.outdoorUnit.srcSet}
          sizes="(min-width: 1024px) 50vw, 100vw"
          alt={images.outdoorUnit.alt}
          width={1100}
          height={1000}
          loading="lazy"
          decoding="async"
          className="h-[300px] w-full object-cover object-[60%_50%] sm:h-[420px] lg:h-full lg:min-h-[640px]"
        />
      </div>
    </section>
  )
}
