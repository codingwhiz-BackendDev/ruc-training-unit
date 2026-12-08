import { START_STEPS } from '@/lib/portal/landing-content'

export function StartSteps() {
  return (
    <section aria-labelledby="start-heading" className="bg-secondary">
      <div className="mx-auto w-full max-w-6xl px-4 py-24">
        <div className="scroll-rise max-w-2xl space-y-4">
          <p className="text-sm font-medium tracking-[0.16em] text-primary uppercase">Getting started</p>
          <h2 id="start-heading" className="text-4xl font-semibold md:text-5xl">
            From registration to your first Sunday
          </h2>
        </div>

        <ol className="mt-16 grid gap-12 md:grid-cols-4 md:gap-6">
          {START_STEPS.map((step, index) => (
            <li key={step.title} className="scroll-rise flex flex-col gap-4 border-t-2 border-primary pt-6">
              <span className="font-serif text-3xl text-primary tabular-nums">{String(index + 1).padStart(2, '0')}</span>
              <h3 className="text-2xl font-semibold">{step.title}</h3>
              <p className="text-pretty text-muted-foreground">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
