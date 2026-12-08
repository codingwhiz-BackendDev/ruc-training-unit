import Link from 'next/link'
import { ProgrammeCard } from '@/components/portal/programme-card'
import { Hero } from '@/components/portal/landing/hero'
import { Questions } from '@/components/portal/landing/questions'
import { StartSteps } from '@/components/portal/landing/start-steps'
import { SiteHeader } from '@/components/portal/site-header'
import { buttonVariants } from '@/components/ui/button'
import { PROGRAMME_STORIES } from '@/lib/portal/landing-content'
import type { ProgrammeId } from '@/lib/portal/constants'
import type { Programme } from '@/lib/portal/types'
import { createClient } from '@/lib/supabase/server'

export default async function HomePage() {
  const supabase = await createClient()
  const { data } = await supabase.from('programmes').select('*').order('sort_order')
  const programmes = (data ?? []) as Programme[]

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="flex-1">
        <Hero programmeNames={programmes.map((programme) => programme.name)} />

        <section id="programmes" aria-labelledby="programmes-heading" className="mx-auto w-full max-w-6xl px-4 py-24">
          <div className="scroll-rise max-w-2xl space-y-4">
            <p className="text-sm font-medium tracking-[0.16em] text-primary uppercase">Programmes</p>
            <h2 id="programmes-heading" className="text-4xl font-semibold md:text-5xl">
              Three programmes, one journey
            </h2>
            <p className="text-lg text-pretty text-muted-foreground">
              Each programme has its own focus. Read through them and register for the one that fits where you are.
            </p>
          </div>

          <div className="divide-y divide-border">
            {programmes.map((programme, index) => {
              const story = PROGRAMME_STORIES[programme.id as ProgrammeId]
              return story ? (
                <ProgrammeCard key={programme.id} programme={programme} story={story} reverse={index % 2 === 1} />
              ) : null
            })}
          </div>
        </section>

        <StartSteps />
        <Questions />

        <section aria-labelledby="cta-heading" className="relative isolate overflow-hidden bg-deep text-deep-foreground">
          <div className="scroll-rise mx-auto flex w-full max-w-6xl flex-col items-start gap-10 px-4 py-24 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl space-y-4">
              <p className="text-sm font-medium tracking-[0.16em] text-brass uppercase">Your next step</p>
              <h2 id="cta-heading" className="text-4xl font-semibold text-balance md:text-5xl">
                Your class is waiting for you.
              </h2>
              <p className="text-lg text-pretty text-deep-foreground/80">
                Registration takes a few minutes. Your place is confirmed once you verify your email.
              </p>
            </div>
            <Link href="/auth/sign-up" className={buttonVariants({ variant: 'secondary', size: 'lg' })}>
              Start your registration
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-border px-4 py-10">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between">
          <p className="font-serif text-lg text-foreground">Training Portal</p>
          <p>Sunday classes for Believers, Baptismal and Workers in Training.</p>
        </div>
      </footer>
    </div>
  )
}
