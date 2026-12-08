import Image from 'next/image'
import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'
import type { ProgrammeStory } from '@/lib/portal/landing-content'
import type { Programme } from '@/lib/portal/types'

type ProgrammeCardProps = {
  programme: Programme
  story: ProgrammeStory
  reverse?: boolean
}

export function ProgrammeCard({ programme, story, reverse = false }: ProgrammeCardProps) {
  return (
    <article
      className={`scroll-rise flex flex-col gap-8 py-16 md:items-center md:gap-16 ${reverse ? 'md:flex-row-reverse' : 'md:flex-row'}`}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-muted md:w-1/2">
        <Image
          src={story.image}
          alt={story.imageAlt}
          fill
          sizes="(min-width: 768px) 50vw, 100vw"
          className="object-cover transition-transform duration-700 motion-safe:hover:scale-105"
        />
      </div>

      <div className="flex w-full flex-col gap-6 md:w-1/2">
        <h3 className="text-4xl font-semibold md:text-5xl">{programme.name}</h3>
        <p className="text-lg text-pretty">{programme.description}</p>
        <p className="text-pretty text-muted-foreground">{story.audience}</p>

        <div>
          <h4 className="text-sm font-medium tracking-[0.16em] text-primary uppercase">What you will cover</h4>
          <ul className="mt-3 divide-y divide-border border-y border-border">
            {story.learns.map((item) => (
              <li key={item} className="flex gap-4 py-4">
                <span aria-hidden="true" className="mt-3 h-px w-4 shrink-0 bg-primary" />
                <span className="text-pretty">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-sm text-muted-foreground">{story.rhythm}</p>

        <div>
          <Link href={`/auth/sign-up?programme=${programme.id}`} className={buttonVariants({ size: 'lg' })}>
            Register for {programme.name}
          </Link>
        </div>
      </div>
    </article>
  )
}
