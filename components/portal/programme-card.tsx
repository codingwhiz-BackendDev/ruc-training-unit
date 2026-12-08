import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'
import type { ProgrammeStory } from '@/lib/portal/landing-content'
import type { Programme } from '@/lib/portal/types'

type ProgrammeCardProps = {
  programme: Programme
  story: ProgrammeStory
}

export function ProgrammeCard({ programme, story }: ProgrammeCardProps) {
  return (
    <article className="scroll-rise grid gap-8 border-t border-border py-12 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:gap-16">
      <div className="space-y-4">
        <h3 className="text-3xl font-semibold md:text-4xl">{programme.name}</h3>
        <p className="text-lg text-pretty">{programme.description}</p>
        <p className="text-pretty text-muted-foreground">{story.audience}</p>
      </div>
      <div className="flex flex-col gap-6">
        <div>
          <h4 className="text-sm font-medium tracking-[0.14em] text-muted-foreground uppercase">What you will cover</h4>
          <ul className="mt-3 divide-y divide-border">
            {story.learns.map((item) => (
              <li key={item} className="flex gap-3 py-3">
                <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-primary" />
                <span className="text-pretty">{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-sm text-muted-foreground">{story.rhythm}</p>
        <div>
          <Link href={`/auth/sign-up?programme=${programme.id}`} className={buttonVariants({ variant: 'outline' })}>
            Begin with this programme
          </Link>
        </div>
      </div>
    </article>
  )
}
