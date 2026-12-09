import { LANDING_QUESTIONS } from "@/lib/portal/landing-content";

export function Questions() {
  return (
    <section
      aria-labelledby="questions-heading"
      className="questions-section mx-auto grid w-full max-w-7xl gap-12 px-5 py-20 sm:px-8 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:gap-20 md:py-28"
    >
      <div className="reveal-copy space-y-5 md:sticky md:top-28 md:self-start">
        <p className="eyebrow">
          <span className="eyebrow-mark" />
          Questions
        </p>
        <h2 id="questions-heading" className="section-heading">
          Good to know before you register
        </h2>
      </div>

      <div className="faq-list reveal-copy divide-y divide-border border-y border-border">
        {LANDING_QUESTIONS.map((item) => (
          <details key={item.question} className="group py-6">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 rounded-sm text-lg font-medium outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
              {item.question}
              <span
                aria-hidden="true"
                className="relative size-5 shrink-0 text-primary"
              >
                <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-current" />
                <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-current transition-transform duration-300 group-open:rotate-90" />
              </span>
            </summary>
            <p className="mt-4 max-w-prose text-pretty text-muted-foreground">
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
