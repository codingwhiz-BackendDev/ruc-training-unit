import { LANDING_QUESTIONS } from '@/lib/portal/landing-content'

export function Questions() {
  return (
    <section aria-labelledby="questions-heading" className="border-t border-border bg-card/60">
      <div className="mx-auto grid w-full max-w-6xl gap-12 px-4 py-24 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-20">
        <h2 id="questions-heading" className="text-4xl font-semibold md:text-5xl">
          Questions people ask
        </h2>
        <div className="divide-y divide-border border-y border-border">
          {LANDING_QUESTIONS.map((item) => (
            <details key={item.question} className="group py-6">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 rounded-sm text-lg font-medium focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none [&::-webkit-details-marker]:hidden">
                {item.question}
                <span
                  aria-hidden="true"
                  className="text-2xl leading-none text-muted-foreground transition-transform duration-300 group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="mt-4 max-w-2xl text-pretty text-muted-foreground">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
