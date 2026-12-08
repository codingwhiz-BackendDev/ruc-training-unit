import { START_STEPS } from '@/lib/portal/landing-content'

export function StartSteps() {
  return (
    <section aria-labelledby="start-heading" className="mx-auto w-full max-w-6xl px-4 py-24">
      <div className="grid gap-12 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-20">
        <div className="space-y-4 md:sticky md:top-24 md:self-start">
          <h2 id="start-heading" className="text-4xl font-semibold md:text-5xl">
            How to start
          </h2>
          <p className="text-lg text-pretty text-muted-foreground">
            Four steps take you from registration to your first Sunday.
          </p>
        </div>
        <ol className="space-y-12">
          {START_STEPS.map((step, index) => (
            <li key={step.title} className="scroll-rise grid grid-cols-[3rem_minmax(0,1fr)] gap-4">
              <span aria-hidden="true" className="font-serif text-4xl leading-none text-primary tabular-nums">
                {index + 1}
              </span>
              <div className="space-y-2">
                <h3 className="text-xl font-semibold">{step.title}</h3>
                <p className="text-pretty text-muted-foreground">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
