import Link from 'next/link'
import { ProgrammeCard } from '@/components/portal/programme-card'
import { SiteHeader } from '@/components/portal/site-header'
import { buttonVariants } from '@/components/ui/button'
import type { ClassRow, Programme } from '@/lib/portal/types'
import { createClient } from '@/lib/supabase/server'

const STEPS = [
  {
    title: 'Register and confirm',
    body: 'Create an account with your details, then confirm your email address.',
  },
  {
    title: 'Get allocated',
    body: 'You are placed in the active class of your programme with the most room, with its teacher, venue and time.',
  },
  {
    title: 'Attend and track',
    body: 'Your teacher marks attendance each Sunday, and your record stays visible on your dashboard.',
  },
]

export default async function HomePage() {
  const supabase = await createClient()
  const [{ data: programmes }, { data: classes }] = await Promise.all([
    supabase.from('programmes').select('*').order('sort_order'),
    supabase.from('classes').select('*').eq('is_active', true).order('name'),
  ])
  const programmeList = (programmes ?? []) as Programme[]
  const classList = (classes ?? []) as ClassRow[]

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="mx-auto w-full max-w-6xl px-4 pt-16 pb-14 md:pt-24">
          <div className="max-w-3xl space-y-6">
            <p className="text-sm font-medium tracking-[0.18em] text-muted-foreground uppercase">Training Portal</p>
            <h1 className="text-4xl leading-tight font-semibold md:text-6xl">
              Find your place in the training journey.
            </h1>
            <span aria-hidden="true" className="block h-1 w-16 rounded-full bg-accent" />
            <p className="max-w-2xl text-lg text-pretty text-muted-foreground">
              Register for a programme, get allocated to a class with its teacher, venue and time, and follow your
              attendance from one dashboard.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/auth/sign-up" className={buttonVariants({ size: 'lg' })}>
                Register now
              </Link>
              <Link href="/auth/login" className={buttonVariants({ variant: 'outline', size: 'lg' })}>
                Sign in
              </Link>
            </div>
          </div>
        </section>

        <section aria-labelledby="programmes-heading" className="mx-auto w-full max-w-6xl px-4 pb-20">
          <h2 id="programmes-heading" className="mb-8 text-3xl font-semibold">
            Choose a programme
          </h2>
          <div className="grid gap-6 md:grid-cols-3">
            {programmeList.map((programme) => (
              <ProgrammeCard
                key={programme.id}
                programme={programme}
                classes={classList.filter((classRow) => classRow.programme_id === programme.id)}
              />
            ))}
          </div>
        </section>

        <section aria-labelledby="how-heading" className="border-t border-border bg-card/60">
          <div className="mx-auto w-full max-w-6xl space-y-10 px-4 py-16">
            <h2 id="how-heading" className="text-3xl font-semibold">
              How it works
            </h2>
            <ol className="grid gap-8 md:grid-cols-3">
              {STEPS.map((step) => (
                <li key={step.title} className="space-y-2">
                  <h3 className="text-xl font-semibold">{step.title}</h3>
                  <p className="text-pretty text-muted-foreground">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>
      <footer className="border-t border-border px-4 py-6 text-center text-sm text-muted-foreground">
        Training Portal
      </footer>
    </div>
  )
}
